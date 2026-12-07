"""Outils communs aux commandes qui modifient le robot."""

import asyncio
import time
from datetime import datetime
from types import SimpleNamespace

import pytest

from custom_components.dreame_control.control import robot_ops
from custom_components.dreame_control.control.robot_ops import RobotError, backup_map, check_response, map_change
from custom_components.dreame_control.dreame.types import DreameVacuumMapBackupStatus, RecoveryMapType

RUNNING = DreameVacuumMapBackupStatus.RUNNING.value
SUCCESS = DreameVacuumMapBackupStatus.SUCCESS.value
FAIL = DreameVacuumMapBackupStatus.FAIL.value


def test_check_response():
    check_response({"code": 0}, "x")
    check_response([{"code": 0}], "x")
    for bad in (None, {"code": -1}, [{"code": 0}, {"code": 2}]):
        with pytest.raises(RobotError) as err:
            check_response(bad, "x")
        assert err.value.code == "refused"


async def test_map_change_offline_and_busy(hass):
    with pytest.raises(RobotError) as err:
        async with map_change(hass, "e", SimpleNamespace(device_connected=False)):
            pass
    assert err.value.code == "offline"

    device = SimpleNamespace(device_connected=True)
    async with map_change(hass, "e", device):
        with pytest.raises(RobotError) as err:
            async with map_change(hass, "e", device):
                pass
        assert err.value.code == "busy"
        # Un autre robot n'est pas bloqué.
        async with map_change(hass, "other", device):
            pass
    async with map_change(hass, "e", device):
        pass


IDLE = DreameVacuumMapBackupStatus.IDLE.value


def _version(name, map_type=RecoveryMapType.BACKUP, age=0.0):
    """Version de récupération comme l'amont : nom, type, date (datetime)."""
    return SimpleNamespace(object_name=name, map_type=map_type, date=datetime.fromtimestamp(time.time() - age))


class _Device:
    """Robot factice, fidèle à l'amont : backup_map pose lui-même « en cours ».

    Chaque pas (une relecture par seconde) donne un état et, éventuellement, une version
    ajoutée à la liste de récupération de la carte 1 (« backup », « edited » ou None).
    `initial` : état avant l'envoi. `loaded=False` : liste pas encore chargée (None).
    """

    def __init__(self, steps, initial=SUCCESS, loaded=True):
        self.recovery = [_version("old", age=3600)] if loaded else None
        self.map_data = SimpleNamespace(recovery_map_list=self.recovery)
        self.status = SimpleNamespace(
            map_backup_status=initial,
            selected_map=SimpleNamespace(map_id=1),
            map_data_list={1: self.map_data},
        )
        self._steps = list(steps)

    def backup_map(self, map_id):
        self.status.map_backup_status = RUNNING

    def step(self):
        if not self._steps:
            return
        status, version = self._steps.pop(0)
        self.status.map_backup_status = status
        if version:
            if self.map_data.recovery_map_list is None:
                self.map_data.recovery_map_list = []
            kind = RecoveryMapType.BACKUP if version == "backup" else RecoveryMapType.EDITED
            self.map_data.recovery_map_list.append(_version(f"v{len(self.map_data.recovery_map_list)}", kind))


@pytest.fixture
def fast_sleep(monkeypatch):
    devices = []
    real_sleep = asyncio.sleep

    async def sleep(_):
        for device in devices:
            device.step()
        await real_sleep(0)

    monkeypatch.setattr(robot_ops.asyncio, "sleep", sleep)
    return devices


async def _run(device, fast_sleep):
    fast_sleep.append(device)
    return await backup_map(_HASS, device, 1)


class _Hass:
    async def async_add_executor_job(self, fn, *args):
        return fn(*args)


_HASS = _Hass()


async def test_new_backup_version_is_proof(fast_sleep):
    device = _Device([(RUNNING, None), (RUNNING, "backup")])
    assert await _run(device, fast_sleep) == "version"


async def test_new_backup_version_proof_even_if_list_was_not_loaded(fast_sleep):
    # Étage sans aucune version avant : la première version de type SAUVEGARDE, datée
    # d'après l'envoi, prouve la sauvegarde.
    device = _Device([(RUNNING, "backup")], initial=IDLE, loaded=False)
    assert await _run(device, fast_sleep) == "version"


async def test_robot_edited_version_is_not_proof(fast_sleep, monkeypatch):
    # Version « modifiée » créée par le robot après une fusion : pas une sauvegarde.
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 3)
    device = _Device([(RUNNING, "edited"), (RUNNING, None), (RUNNING, None), (RUNNING, None)])
    with pytest.raises(RobotError) as err:
        await _run(device, fast_sleep)
    assert err.value.code == "backup_failed"


async def test_success_after_running_is_proof_when_status_was_not_success(fast_sleep):
    # Cas courant : repos avant l'envoi, « en cours » puis « réussi ».
    device = _Device([(RUNNING, None), (SUCCESS, None)], initial=IDLE)
    assert await _run(device, fast_sleep) == "status"


async def test_stale_success_needs_a_real_cycle(fast_sleep, monkeypatch):
    # « Réussi » déjà là avant l'envoi : relu tel quel, il ne prouve rien.
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 3)
    device = _Device([(SUCCESS, None), (SUCCESS, None), (SUCCESS, None), (SUCCESS, None)], initial=SUCCESS)
    with pytest.raises(RobotError):
        await _run(device, fast_sleep)


async def test_real_cycle_after_stale_success_is_proof(fast_sleep):
    device = _Device([(SUCCESS, None), (RUNNING, None), (SUCCESS, None)], initial=SUCCESS)
    assert await _run(device, fast_sleep) == "status"


async def test_unknown_initial_status_needs_a_real_cycle(fast_sleep, monkeypatch):
    # État jamais lu avant l'envoi : un « réussi » relu peut dater d'une sauvegarde précédente.
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 3)
    device = _Device([(SUCCESS, None)] * 4, initial=None)
    with pytest.raises(RobotError):
        await _run(device, fast_sleep)


async def test_unknown_initial_stale_failure_is_not_a_failure(fast_sleep):
    # « Échec » ancien relu alors que l'état d'avant était inconnu : attendre un vrai cycle.
    device = _Device([(FAIL, None), (RUNNING, None), (SUCCESS, None)], initial=None)
    assert await _run(device, fast_sleep) == "status"


async def test_unknown_initial_status_version_is_proof(fast_sleep):
    device = _Device([(SUCCESS, None), (SUCCESS, "backup")], initial=None)
    assert await _run(device, fast_sleep) == "version"


async def test_new_failure_reported_immediately(fast_sleep):
    device = _Device([(RUNNING, None), (FAIL, None)], initial=IDLE)
    with pytest.raises(RobotError) as err:
        await _run(device, fast_sleep)
    assert "could not back up" in str(err.value)
    assert not device._steps


async def test_stale_failure_ignored_until_real_cycle(fast_sleep):
    device = _Device([(FAIL, None), (RUNNING, None), (SUCCESS, None)], initial=FAIL)
    assert await _run(device, fast_sleep) == "status"


async def test_unconfirmed_times_out(fast_sleep, monkeypatch):
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", -1)
    device = _Device([(RUNNING, None)], initial=IDLE)
    with pytest.raises(RobotError) as err:
        await _run(device, fast_sleep)
    assert err.value.code == "backup_failed"


async def test_old_backup_version_is_not_proof(fast_sleep, monkeypatch):
    # Version de type SAUVEGARDE, absente avant mais datée d'avant l'envoi (au-delà de la
    # marge d'horloge) : une sauvegarde ancienne, pas celle-ci.
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 2)
    device = _Device([(RUNNING, None)] * 3, initial=IDLE)
    device.map_data.recovery_map_list.append(_version("ancienne", age=robot_ops.CLOCK_MARGIN + 60))
    device.map_data.recovery_map_list = list(device.map_data.recovery_map_list)
    # Ajoutée après la lecture de « avant » : on la fait apparaître au premier pas.
    old = device.map_data.recovery_map_list.pop()
    device._steps[0] = (RUNNING, None)
    real_step = device.step

    def step():
        real_step()
        if old not in device.map_data.recovery_map_list:
            device.map_data.recovery_map_list.append(old)

    device.step = step
    with pytest.raises(RobotError):
        await _run(device, fast_sleep)


async def test_backup_version_already_listed_is_not_proof(fast_sleep, monkeypatch):
    # Sauvegarde récente DÉJÀ dans la liste avant l'envoi (sauvegarde précédente) : pas une preuve.
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 2)
    device = _Device([(RUNNING, None)] * 3, initial=IDLE)
    device.map_data.recovery_map_list.append(_version("precedente", age=10))
    with pytest.raises(RobotError):
        await _run(device, fast_sleep)


async def test_status_proof_waits_for_list_refresh(fast_sleep, monkeypatch):
    # Preuve par l'état : la sauvegarde attend que la liste soit relue, pour que l'appel
    # suivant (restauration, autre sauvegarde) la voie déjà.
    device = _Device([(RUNNING, None), (SUCCESS, None), (SUCCESS, None), (SUCCESS, "backup")], initial=IDLE)
    assert await _run(device, fast_sleep) == "status"
    assert not device._steps
    assert len(device.map_data.recovery_map_list) == 2


async def test_status_proof_list_never_refreshed(fast_sleep, monkeypatch):
    monkeypatch.setattr(robot_ops, "RECOVERY_REFRESH_TIMEOUT", 3)
    device = _Device([(RUNNING, None), (SUCCESS, None)], initial=IDLE)
    assert await _run(device, fast_sleep) == "status"


async def test_backup_command_error():
    device = _Device([])

    def fail(map_id):
        raise RuntimeError("unavailable")

    device.backup_map = fail
    with pytest.raises(RobotError) as err:
        await backup_map(_HASS, device, 1)
    assert err.value.code == "backup_failed"
    assert "unavailable" in str(err.value)


async def test_lock_forgotten_after_unload(hass):
    # Une tâche de l'ancien appareil tient encore le verrou : après rechargement (oubli du
    # verrou à l'unload), le nouvel appareil n'est plus bloqué par « busy ».
    device = SimpleNamespace(device_connected=True)
    async with map_change(hass, "e", device):
        robot_ops.forget_edit_lock(hass, "e")
        async with map_change(hass, "e", device):
            pass
