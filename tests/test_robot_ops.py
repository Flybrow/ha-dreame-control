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


async def test_late_version_of_a_status_proven_backup_is_not_proof_of_the_next(fast_sleep, monkeypatch):
    """Sauvegarde 1 prouvée par l'état, liste pas encore relue ; sauvegarde 2 lancée tout de
    suite, qui échoue : la version de la 1 apparaît pendant l'attente de la 2 (absente de la
    liste « avant », datée de moins de 2 min) et ne doit pas faire croire la 2 réussie."""
    monkeypatch.setattr(robot_ops, "RECOVERY_REFRESH_TIMEOUT", 2)
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 3)
    device = _Device([(RUNNING, None), (SUCCESS, None)], initial=IDLE)
    assert await _run(device, fast_sleep) == "status"
    device._steps = [(RUNNING, "backup"), (RUNNING, None), (RUNNING, None), (RUNNING, None)]
    with pytest.raises(RobotError) as err:
        await backup_map(_HASS, device, 1)
    assert err.value.code == "backup_failed"


async def test_next_backup_proven_by_its_own_version_after_a_late_one(fast_sleep, monkeypatch):
    # Même enchaînement, mais la 2 réussit : sa propre version (la deuxième nouvelle) prouve.
    monkeypatch.setattr(robot_ops, "RECOVERY_REFRESH_TIMEOUT", 2)
    device = _Device([(RUNNING, None), (SUCCESS, None)], initial=IDLE)
    assert await _run(device, fast_sleep) == "status"
    device._steps = [(RUNNING, "backup"), (RUNNING, "backup")]
    assert await backup_map(_HASS, device, 1) == "version"


async def test_previous_version_listed_before_the_next_backup(fast_sleep, monkeypatch):
    # La version de la 1 est apparue avant le lancement de la 2 (dans « avant ») : une seule
    # nouvelle version suffit alors à prouver la 2.
    monkeypatch.setattr(robot_ops, "RECOVERY_REFRESH_TIMEOUT", 2)
    device = _Device([(RUNNING, None), (SUCCESS, None)], initial=IDLE)
    assert await _run(device, fast_sleep) == "status"
    device.map_data.recovery_map_list.append(_version("v1"))
    device._steps = [(RUNNING, "backup")]
    assert await backup_map(_HASS, device, 1) == "version"


async def test_owed_version_kept_after_a_failed_backup(fast_sleep, monkeypatch):
    # La 2 échoue sans que la version de la 1 soit apparue ; elle apparaît pendant la 3, qui
    # échoue aussi : toujours pas une preuve.
    monkeypatch.setattr(robot_ops, "RECOVERY_REFRESH_TIMEOUT", 2)
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 2)
    device = _Device([(RUNNING, None), (SUCCESS, None)], initial=IDLE)
    assert await _run(device, fast_sleep) == "status"
    device._steps = [(RUNNING, None)] * 3
    with pytest.raises(RobotError):
        await backup_map(_HASS, device, 1)
    device._steps = [(RUNNING, "backup"), (RUNNING, None), (RUNNING, None)]
    with pytest.raises(RobotError):
        await backup_map(_HASS, device, 1)


async def test_device_unloaded_during_the_wait_sends_nothing(fast_sleep):
    """Intégration rechargée pendant l'attente de la sauvegarde : l'ancien appareil (déconnecté)
    n'envoie pas la modification ; refus « reloaded », même si la sauvegarde aboutit ensuite."""
    device = _Device([(RUNNING, None), (SUCCESS, "backup")], initial=IDLE)
    real_step = device.step

    def step():
        real_step()
        device.disconnected = True

    device.step = step
    with pytest.raises(RobotError) as err:
        await _run(device, fast_sleep)
    assert err.value.code == "reloaded"


async def test_two_late_versions_are_not_proof_of_a_third_backup(fast_sleep, monkeypatch):
    """Sauvegardes 1 et 2 prouvées par l'état, liste jamais relue ; la 3 échoue, mais les
    versions de la 1 et de la 2 apparaissent pendant son attente : pas une preuve."""
    monkeypatch.setattr(robot_ops, "RECOVERY_REFRESH_TIMEOUT", 2)
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 3)
    device = _Device([(RUNNING, None), (SUCCESS, None)], initial=IDLE)
    assert await _run(device, fast_sleep) == "status"
    # Déjà « réussi » avant l'envoi : il faut un vrai cycle (autre état, en cours, réussi).
    device._steps = [(IDLE, None), (RUNNING, None), (SUCCESS, None)]
    assert await backup_map(_HASS, device, 1) == "status"
    device._steps = [(RUNNING, "backup"), (RUNNING, "backup"), (RUNNING, None), (RUNNING, None)]
    with pytest.raises(RobotError) as err:
        await backup_map(_HASS, device, 1)
    assert err.value.code == "backup_failed"


async def test_old_pending_backup_does_not_block_the_proof(fast_sleep):
    """Sauvegarde précédente trop ancienne pour que sa version compte encore : oubliée, une
    seule nouvelle version prouve la nouvelle sauvegarde."""
    device = _Device([(RUNNING, "backup")], initial=SUCCESS)
    robot_ops._UNSEEN[device] = {1: [({"old"}, time.time() - robot_ops.PENDING_WINDOW - 10)]}
    assert await _run(device, fast_sleep) == "version"


async def test_late_version_dated_after_the_margin_is_not_proof(fast_sleep, monkeypatch):
    """Version de la sauvegarde précédente datée bien après son envoi (horloge du robot en
    avance, sauvegarde longue) : elle n'est toujours pas une preuve de la nouvelle."""
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 2)
    device = _Device([(RUNNING, None), (RUNNING, None), (RUNNING, None)], initial=SUCCESS)
    # Précédente envoyée il y a 80 s ; sa version apparaît pendant l'attente, datée de +50 s.
    robot_ops._UNSEEN[device] = {1: [({"old"}, time.time() - 80)]}
    real_step = device.step

    def step():
        real_step()
        if not any(v.object_name == "v1" for v in device.map_data.recovery_map_list):
            device.map_data.recovery_map_list.append(_version("v1", age=-50))

    device.step = step
    with pytest.raises(RobotError, match="in time"):
        await _run(device, fast_sleep)


async def test_own_version_proves_even_with_an_older_pending_one(fast_sleep, monkeypatch):
    """Précédente prouvée par l'état il y a 200 s ; pendant la nouvelle, la liste montre enfin
    sa version (trop ancienne pour prouver celle-ci) et celle de la nouvelle : preuve."""
    device = _Device([(RUNNING, None)], initial=SUCCESS)
    robot_ops._UNSEEN[device] = {1: [({"old"}, time.time() - 200)]}
    real_step = device.step

    def step():
        real_step()
        if len(device.map_data.recovery_map_list) == 1:
            device.map_data.recovery_map_list += [_version("vA", age=195), _version("vC")]

    device.step = step
    assert await _run(device, fast_sleep) == "version"


async def test_timed_out_backup_listed_late_is_not_proof_of_the_next(fast_sleep, monkeypatch):
    """Sauvegarde non confirmée à temps (l'utilisateur continue sans), mais faite : sa version,
    listée pendant la suivante qui échoue, n'est pas une preuve de celle-ci."""
    monkeypatch.setattr(robot_ops, "BACKUP_TIMEOUT", 2)
    device = _Device([(RUNNING, None)] * 3, initial=IDLE)
    with pytest.raises(RobotError):
        await _run(device, fast_sleep)
    device._steps = [(RUNNING, "backup"), (RUNNING, None), (RUNNING, None)]
    with pytest.raises(RobotError):
        await backup_map(_HASS, device, 1)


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


async def test_backup_without_map_id_targets_the_selected_floor(fast_sleep):
    """Sans identifiant de carte : sauvegarde de l'étage sélectionné (et preuve cherchée sur lui)."""
    device = _Device([(SUCCESS, "backup")])
    sent = []
    real = device.backup_map
    device.backup_map = lambda map_id: sent.append(map_id) or real(map_id)
    fast_sleep.append(device)
    assert await backup_map(_HASS, device, None) == "version"
    assert sent == [1]
