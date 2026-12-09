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


def _switching(device):
    """Comme l'amont : sauvegarder ou restaurer un autre étage le sélectionne d'abord."""
    selected = []

    def select(map_id):
        selected.append(map_id)
        device.status.selected_map = SimpleNamespace(map_id=map_id)
        return {"code": 0}

    device.set_selected_map = select
    return selected


async def test_failed_backup_of_other_floor_reselects_previous_floor(hass):
    device, _, restored = _device(["a", "b"])
    device.status.selected_map = SimpleNamespace(map_id=5)
    selected = _switching(device)

    async def backup(_hass, dev, map_id):
        dev.set_selected_map(map_id)
        raise RobotError("backup_failed", "no proof")

    with patch.object(maps_api, "backup_map", backup), pytest.raises(RobotError) as err:
        await maps_api._restore(hass, device, {"index": 1, "map_id": 3, "skip_backup": False})
    # Code inchangé : l'interface propose toujours de continuer sans sauvegarde.
    assert err.value.code == "backup_failed"
    assert not restored
    assert selected == [3, 5]
    assert device.status.selected_map.map_id == 5


async def test_refused_restore_of_other_floor_reselects_previous_floor(hass):
    device, _, _ = _device(["a", "b"], backup=False)
    device.status.selected_map = SimpleNamespace(map_id=5)
    selected = _switching(device)

    def refuse(index, map_id):
        device.set_selected_map(map_id)
        return [{"code": -3}]

    device.restore_map = refuse
    with pytest.raises(RobotError) as err:
        await maps_api._restore(hass, device, {"index": 1, "map_id": 3, "skip_backup": False})
    assert err.value.code == "refused"
    assert selected == [3, 5]


async def test_failed_restore_on_same_floor_does_not_reselect(hass):
    device, _, _ = _device(["a", "b"])
    selected = _switching(device)

    async def backup(_hass, _dev, _map_id):
        raise RobotError("backup_failed", "no proof")

    with patch.object(maps_api, "backup_map", backup), pytest.raises(RobotError):
        await maps_api._restore(hass, device, {"index": 1, "map_id": 3, "skip_backup": False})
    assert selected == []


async def test_restore_end_to_end_by_name(hass, hass_ws_client):
    # Liste relue entre l'affichage et le clic : la version vue (« b ») est visée par son
    # fichier, plus par son numéro ; la réponse du robot (une liste) est vérifiée.
    device, map_data, restored = _device(["a", "b"], backup=False)
    device.device_connected = True
    device.status.started = False
    device.restore_map = lambda index, map_id: restored.append((index, map_id)) or [{"code": 0}]
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(maps_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        map_data.recovery_map_list.insert(0, SimpleNamespace(object_name="new"))
        await client.send_json(
            {"id": 1, "type": "dreame_control/maps/action", "entry_id": "e", "op": "restore", "map_id": 3, "index": 2, "name": "b"}
        )
        msg = await client.receive_json()
        assert msg["success"], msg
        assert restored == [(3, 3)]
        # Version disparue : refus explicite, aucune restauration.
        await client.send_json(
            {"id": 2, "type": "dreame_control/maps/action", "entry_id": "e", "op": "restore", "map_id": 3, "index": 1, "name": "gone"}
        )
        msg = await client.receive_json()
        assert msg["error"]["code"] == "recovery_changed"
        # Robot qui refuse (réponse liste avec code ≠ 0) : erreur « refused ».
        device.restore_map = lambda index, map_id: [{"code": -1}]
        await client.send_json(
            {"id": 3, "type": "dreame_control/maps/action", "entry_id": "e", "op": "restore", "map_id": 3, "index": 1, "name": "new"}
        )
        msg = await client.receive_json()
        assert msg["error"]["code"] == "refused"
    assert restored == [(3, 3)]


def test_maps_list_gives_version_names():
    device, _, _ = _device(["a", "b"])
    device.status.map_data_list[3].map_id = 3
    device.status.map_data_list[3].map_index = 1
    device.status.map_data_list[3].custom_name = None
    for info in device.status.map_data_list[3].recovery_map_list:
        info.date = None
        info.map_type = None
    device.status.multi_map = False
    device.status.map_recovery_status = 0
    device.status.started = False
    described = maps_api._describe_maps(device)
    assert [v["name"] for v in described["maps"][0]["recovery"]] == ["a", "b"]


def test_maps_list_keeps_edited_type():
    # RecoveryMapType.EDITED vaut 0 : il ne doit pas devenir « unknown ».
    from custom_components.dreame_control.dreame.types import RecoveryMapType

    device, _, _ = _device(["a", "b", "c"])
    data = device.status.map_data_list[3]
    data.map_id, data.map_index, data.custom_name = 3, 1, None
    for info, kind in zip(data.recovery_map_list, (RecoveryMapType.EDITED, RecoveryMapType.ORIGINAL, RecoveryMapType.BACKUP), strict=True):
        info.date = None
        info.map_type = kind
    device.status.multi_map = False
    device.status.map_recovery_status = 0
    device.status.started = False
    types = [v["type"] for v in maps_api._describe_maps(device)["maps"][0]["recovery"]]
    assert types == ["edited", "original", "backup"]


async def test_deleted_map_forgets_its_background_and_furniture(hass, hass_ws_client):
    """Carte supprimée sur le robot : son image de fond (retirée de HA) et ses meubles gardés
    par HA disparaissent aussi ; ceux d'une autre carte restent."""
    from custom_components.dreame_control.control import local_map

    class Images:
        data = {"a" * 32: {"name": "dreame_control_plan.png"}}
        deleted: list[str] = []

        async def async_delete_item(self, image_id):
            self.deleted.append(image_id)
            del self.data[image_id]

    hass.data[local_map.IMAGE_UPLOAD] = images = Images()
    local = local_map.get_local_map(hass, "e")
    placement = {"image_id": "a" * 32, "width": 10, "height": 10, "x": 0, "y": 0, "scale": 1, "angle": 0, "opacity": 0.5}
    await local.async_set_background(3, placement)
    await local.async_set_furnitures(4, [{"type": 4, "x": 0, "y": 0, "width": 900, "height": 900, "angle": 0}])
    device, _map_data, _ = _device([], backup=False)
    device.device_connected = True
    device.status.started = False
    device.status.map_data_list[4] = SimpleNamespace(recovery_map_list=[])
    device.delete_map = lambda map_id: {"code": 0}
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(maps_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": "e", "op": "delete", "map_id": 3})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert set(await local.async_floors()) == {"4"}
    assert images.deleted == ["a" * 32]
