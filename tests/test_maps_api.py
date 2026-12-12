"""Restauration d'une version de récupération après sauvegarde de la carte."""

from types import SimpleNamespace
from unittest.mock import patch

import pytest

from custom_components.dreame_control.control import maps_api
from custom_components.dreame_control.control.robot_ops import RobotError
from tests.helpers import serving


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
    with serving(maps_api, device):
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


async def test_deleted_map_forgets_its_background_and_zones(hass, hass_ws_client):
    """Carte supprimée sur le robot : son image de fond (retirée de HA) et ses zones de
    nettoyage disparaissent aussi ; celles d'une autre carte restent."""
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
    await local.async_set_zones(4, [{"id": "a1b2c3", "name": "Canapé", "x": 0, "y": 0, "width": 900, "height": 900, "angle": 0, "show_name": False}])
    device, _map_data, _ = _device([], backup=False)
    device.device_connected = True
    device.status.started = False
    device.status.map_data_list[4] = SimpleNamespace(recovery_map_list=[])
    device.delete_map = lambda map_id: {"code": 0}
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with serving(maps_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": "e", "op": "delete", "map_id": 3})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert set(await local.async_floors()) == {"4"}
    assert images.deleted == ["a" * 32]


# --- Aperçu d'une version de récupération ------------------------------------------


def _preview_device(versions):
    """Appareil dont recovery_map note la version lue ; aucune carte pour le n° 99."""
    device, map_data, _ = _device(versions, backup=False)
    read = []

    def recovery_map(map_id, index):
        read.append((map_id, index))
        return None if index == 99 else SimpleNamespace(index=index)

    device.recovery_map = recovery_map
    device.get_map_for_render = lambda m: m
    return device, map_data, read


def _fake_payload(_device, map_data, _icon_set, *_args):
    return '{"map":{"version":%d},"names":{"1":"Séjour"}}' % map_data.index


async def test_recovery_preview_resolved_by_name(hass, hass_ws_client):
    """Liste relue entre l'affichage et le clic : l'aperçu montre la version vue (« b »),
    retrouvée par son fichier, pas celle qui a pris son numéro."""
    device, map_data, read = _preview_device(["a", "b"])
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with serving(maps_api, device), patch.object(maps_api, "build_payload", _fake_payload):
        map_data.recovery_map_list.insert(0, SimpleNamespace(object_name="new"))
        await client.send_json(
            {"id": 1, "type": "dreame_control/map/recovery", "entry_id": "e", "map_id": 3, "index": 2, "name": "b"}
        )
        msg = await client.receive_json()
    assert msg["success"], msg
    assert read == [(3, 3)]
    assert msg["result"] == {"map": {"version": 3}, "names": {"1": "Séjour"}}


async def test_recovery_preview_errors(hass, hass_ws_client):
    """Version disparue : code de la RobotError, rien lu ; pas de carte : not_found."""
    device, _map_data, read = _preview_device(["a", "b"])
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with serving(maps_api, device), patch.object(maps_api, "build_payload", _fake_payload):
        await client.send_json(
            {"id": 1, "type": "dreame_control/map/recovery", "entry_id": "e", "map_id": 3, "index": 1, "name": "gone"}
        )
        msg = await client.receive_json()
        assert msg["error"]["code"] == "recovery_changed"
        assert not read
        # Sans nom : le numéro est pris tel quel ; le robot n'a rien pour lui.
        await client.send_json({"id": 2, "type": "dreame_control/map/recovery", "entry_id": "e", "map_id": 3, "index": 99})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"
    assert read == [(3, 99)]


async def test_recovery_preview_unknown_device(hass, hass_ws_client):
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/map/recovery", "entry_id": "absent", "map_id": 3, "index": 1})
    msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"


# --- Erreurs inattendues : réponse « failed » et verrou libéré ------------------------


def _connected_device():
    device, _map_data, _ = _device(["a"], backup=False)
    device.device_connected = True
    device.status.started = False
    device.status.has_temporary_map = True
    return device


async def test_unexpected_error_in_map_action_releases_lock(hass, hass_ws_client, caplog):
    """Exception quelconque pendant une action de carte : « failed » avec le message,
    journalisée avec sa pile ; le verrou est rendu (l'action suivante passe, pas « busy »)."""
    device = _connected_device()
    calls = []

    def select(map_id):
        calls.append(map_id)
        if len(calls) == 1:
            raise KeyError("segments")
        return {"code": 0}

    device.set_selected_map = select
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with serving(maps_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": "e", "op": "select", "map_id": 3})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "failed"
        assert "segments" in msg["error"]["message"]
        await client.send_json({"id": 2, "type": "dreame_control/maps/action", "entry_id": "e", "op": "select", "map_id": 3})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert calls == [3, 3]
    assert "dreame_control/maps/action a échoué" in caplog.text
    assert "Traceback" in caplog.text


async def test_unexpected_error_in_temporary_map_releases_lock(hass, hass_ws_client):
    """Même chose pour garder / abandonner la nouvelle carte."""
    device = _connected_device()
    calls = []

    def keep():
        calls.append("keep")
        if len(calls) == 1:
            raise TypeError()
        return {"code": 0}

    device.save_temporary_map = keep
    device.discard_temporary_map = lambda: {"code": 0}
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with serving(maps_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/map/temporary", "entry_id": "e", "op": "keep"})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "failed"
        # Exception sans message : son type est rendu, pas une chaîne vide.
        assert msg["error"]["message"] == "TypeError"
        await client.send_json({"id": 2, "type": "dreame_control/map/temporary", "entry_id": "e", "op": "keep"})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert calls == ["keep", "keep"]


async def test_delete_succeeds_even_if_local_cleanup_fails(hass, hass_ws_client, caplog):
    """Carte supprimée sur le robot : un échec du ménage local (image de fond, zones) est
    journalisé mais ne transforme pas la suppression réussie en erreur."""
    device = _connected_device()
    deleted = []
    device.delete_map = lambda map_id: deleted.append(map_id) or {"code": 0}

    class Broken:
        async def async_clear_floor(self, _map_id):
            raise OSError("stockage illisible")

    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with serving(maps_api, device), patch.object(maps_api, "get_local_map", return_value=Broken()):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": "e", "op": "delete", "map_id": 3})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert deleted == [3]
    assert "stockage illisible" in caplog.text


# --- Liste des cartes, carte Wi-Fi, échecs de la restauration -----------------------


async def test_maps_list_over_websocket(hass, hass_ws_client):
    """Liste des cartes (triées par numéro), version, type et fichier de chaque version ;
    robot inconnu : not_found."""
    from datetime import datetime

    from custom_components.dreame_control.dreame.types import RecoveryMapType

    date = datetime.fromtimestamp(1_765_000_000)
    ground = SimpleNamespace(
        map_id=3,
        map_index=2,
        custom_name="Rez-de-chaussée",
        recovery_map_list=[
            SimpleNamespace(date=date, map_type=RecoveryMapType.EDITED, object_name="v1"),
            SimpleNamespace(date=None, map_type=None, object_name="v2"),
        ],
    )
    upstairs = SimpleNamespace(map_id=5, map_index=1, custom_name=None, recovery_map_list=None)
    device = SimpleNamespace(
        status=SimpleNamespace(
            selected_map=SimpleNamespace(map_id=3),
            map_data_list={3: ground, 5: upstairs},
            multi_map=1,
            map_recovery_status=None,
            started=True,
        )
    )
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with serving(maps_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/maps/list", "entry_id": "e"})
        msg = await client.receive_json()
    assert msg["result"] == {
        "maps": [
            {"map_id": 5, "map_index": 1, "custom_name": None, "selected": False, "recovery": []},
            {
                "map_id": 3,
                "map_index": 2,
                "custom_name": "Rez-de-chaussée",
                "selected": True,
                "recovery": [
                    {"index": 1, "ts": 1_765_000_000.0, "type": "edited", "name": "v1"},
                    {"index": 2, "ts": None, "type": "unknown", "name": "v2"},
                ],
            },
        ],
        "multi_map": True,
        "can_recover": False,
        "running": True,
    }
    await client.send_json({"id": 2, "type": "dreame_control/maps/list", "entry_id": "absent"})
    msg = await client.receive_json()
    assert msg["error"] == {"code": "not_found", "message": "Unknown device"}


async def test_wifi_map_over_websocket(hass, hass_ws_client):
    """Carte Wi-Fi de l'étage sélectionné, au format compact ; sans mesure : not_found."""
    wifi = SimpleNamespace(index=7)
    device = SimpleNamespace(status=SimpleNamespace(selected_map=SimpleNamespace(wifi_map_data=wifi)), get_map_for_render=lambda m: m)
    maps_api.register(hass)
    client = await hass_ws_client(hass)
    with serving(maps_api, device), patch.object(maps_api, "build_payload", _fake_payload):
        await client.send_json({"id": 1, "type": "dreame_control/map/wifi", "entry_id": "e"})
        msg = await client.receive_json()
        assert msg["success"], msg
        assert msg["result"] == {"map": {"version": 7}, "names": {"1": "Séjour"}}
        device.status.selected_map.wifi_map_data = None
        await client.send_json({"id": 2, "type": "dreame_control/map/wifi", "entry_id": "e"})
        msg = await client.receive_json()
        assert msg["error"] == {"code": "not_found", "message": "No Wi-Fi map"}
        device.status.selected_map = None
        await client.send_json({"id": 3, "type": "dreame_control/map/wifi", "entry_id": "e"})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"


async def test_restore_unknown_version_number_refused_before_backup(hass):
    """Numéro au-delà de la liste (sans nom de fichier) : refus not_found, ni sauvegarde ni
    restauration envoyées."""
    device, _, restored = _device(["a", "b"])
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)

    with patch.object(maps_api, "backup_map", backup), pytest.raises(RobotError) as err:
        await maps_api._restore(hass, device, {"index": 5, "map_id": 3, "skip_backup": False})
    assert err.value.code == "not_found"
    assert not backups and not restored


async def test_failed_reselect_keeps_the_original_error(hass, caplog):
    """Restauration refusée sur un autre étage, puis retour à l'étage d'avant impossible :
    l'erreur d'origine est rendue, l'échec du retour journalisé."""
    device, _, _ = _device(["a", "b"], backup=False)
    device.status.selected_map = SimpleNamespace(map_id=5)
    selected = []

    def select(map_id):
        selected.append(map_id)
        if len(selected) > 1:
            raise RuntimeError("robot injoignable")
        device.status.selected_map = SimpleNamespace(map_id=map_id)
        return {"code": 0}

    def refuse(index, map_id):
        device.set_selected_map(map_id)
        return {"code": -3}

    device.set_selected_map = select
    device.restore_map = refuse
    with pytest.raises(RobotError) as err:
        await maps_api._restore(hass, device, {"index": 1, "map_id": 3, "skip_backup": False})
    assert err.value.code == "refused"
    assert selected == [3, 5]
    assert "retour à l'étage 5 impossible : robot injoignable" in caplog.text
