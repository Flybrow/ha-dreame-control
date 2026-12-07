"""Restauration d'une version de récupération après sauvegarde de la carte."""

from types import SimpleNamespace
from unittest.mock import patch

import pytest

from custom_components.dreame_control.control import maps_api
from custom_components.dreame_control.control.robot_ops import RobotError


def _device(versions, backup=True):
    map_data = SimpleNamespace(recovery_map_list=[SimpleNamespace(object_name=v) for v in versions])
    restored = []
    device = SimpleNamespace(
        capability=SimpleNamespace(backup_map=backup),
        status=SimpleNamespace(map_data_list={3: map_data}, selected_map=SimpleNamespace(map_id=3)),
        restore_map=lambda index, map_id: restored.append((index, map_id)) or {"code": 0},
    )
    return device, map_data, restored


async def test_restore_follows_renumbering(hass):
    device, map_data, restored = _device(["a", "b", "c"])

    async def backup(_hass, _device, _map_id):
        # Le robot ajoute la sauvegarde et oublie la plus ancienne version.
        map_data.recovery_map_list = [SimpleNamespace(object_name=v) for v in ("b", "c", "new")]

    with patch.object(maps_api, "backup_map", backup):
        await maps_api._restore(hass, device, {"index": 3, "skip_backup": False})
    assert restored == [(2, 3)]


async def test_restore_refused_when_version_replaced(hass):
    device, map_data, restored = _device(["a", "b", "c"])

    async def backup(_hass, _device, _map_id):
        map_data.recovery_map_list = [SimpleNamespace(object_name=v) for v in ("b", "c", "new")]

    with patch.object(maps_api, "backup_map", backup), pytest.raises(RobotError) as err:
        await maps_api._restore(hass, device, {"index": 1, "skip_backup": False})
    assert err.value.code == "recovery_gone"
    assert not restored


async def test_restore_without_backup_capability(hass):
    device, _, restored = _device(["a", "b"], backup=False)
    await maps_api._restore(hass, device, {"index": 1, "map_id": 3, "skip_backup": False})
    assert restored == [(1, 3)]


async def test_restore_other_floor_backs_up_first(hass):
    # L'amont bascule de toute façon sur la carte restaurée : la sauvegarde est faite
    # même si la carte visée n'est pas l'étage sélectionné.
    device, map_data, restored = _device(["a", "b"])
    device.status.selected_map = SimpleNamespace(map_id=5)
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)
        return "version"

    with patch.object(maps_api, "backup_map", backup):
        await maps_api._restore(hass, device, {"index": 1, "map_id": 3, "skip_backup": False})
    assert backups == [3]
    assert restored == [(1, 3)]
