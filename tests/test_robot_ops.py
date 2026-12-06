"""Outils communs aux commandes qui modifient le robot."""

import asyncio
from types import SimpleNamespace

import pytest

from custom_components.dreame_control.control import robot_ops
from custom_components.dreame_control.control.robot_ops import RobotError, backup_map, check_response, map_change
from custom_components.dreame_control.dreame.types import DreameVacuumMapBackupStatus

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


class _Device:
    """Robot factice : la sauvegarde parcourt les états donnés, un par seconde."""

    def __init__(self, states, initial=SUCCESS):
        self.status = SimpleNamespace(map_backup_status=initial)
        self._states = list(states)

    def backup_map(self, map_id):
        self.status.map_backup_status = RUNNING

    def step(self):
        if self._states:
            self.status.map_backup_status = self._states.pop(0)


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


async def test_backup_waits_for_real_success(hass, fast_sleep):
    device = _Device([RUNNING, RUNNING, SUCCESS])
    fast_sleep.append(device)
    await backup_map(hass, device, 1)
    assert device.status.map_backup_status == SUCCESS


async def test_backup_ignores_stale_success(hass, fast_sleep):
    # Ancien « succès » relu avant que le robot annonce la sauvegarde en cours.
    device = _Device([SUCCESS, RUNNING, FAIL])
    device.backup_map = lambda map_id: None
    fast_sleep.append(device)
    with pytest.raises(RobotError) as err:
        await backup_map(hass, device, 1)
    assert err.value.code == "backup_failed"


async def test_backup_command_error(hass):
    device = _Device([])

    def fail(map_id):
        raise RuntimeError("unavailable")

    device.backup_map = fail
    with pytest.raises(RobotError) as err:
        await backup_map(hass, device, 1)
    assert err.value.code == "backup_failed"
    assert "unavailable" in str(err.value)
