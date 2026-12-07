"""Commandes d'édition : étage vérifié, identifiant de carte enregistrée, droits admin."""

from types import SimpleNamespace
from unittest.mock import patch

import pytest

from custom_components.dreame_control.control import editor_api, maps_api, settings as settings_api
from custom_components.dreame_control.control.devices import floor_id, same_floor

ENTRY = "entry"


def _device(**caps):
    # Carte en direct n° 17, carte enregistrée (l'étage) n° 3 : comme sur un vrai D10 Plus.
    live = SimpleNamespace(map_id=17, saved_map_id=3, virtual_walls=[], no_go_areas=[], no_mopping_areas=[])
    calls = []
    device = SimpleNamespace(
        device_connected=True,
        capability=SimpleNamespace(backup_map=caps.get("backup_map", False)),
        status=SimpleNamespace(
            current_map=live,
            selected_map=SimpleNamespace(map_id=3),
            map_data_list={3: SimpleNamespace(recovery_map_list=[]), 5: SimpleNamespace(recovery_map_list=[])},
            multi_map=False,
            started=caps.get("started", False),
        ),
        merge_segments=lambda map_id, segments: calls.append(("merge", map_id, segments)) or {"code": 0},
        delete_map=lambda map_id: calls.append(("delete", map_id)) or {"code": 0},
    )
    return device, calls


def test_floor_helpers():
    live = SimpleNamespace(map_id=17, saved_map_id=3)
    assert floor_id(live) == 3
    assert floor_id(SimpleNamespace(map_id=5, saved_map_id=None)) == 5
    assert same_floor(live, 3) and same_floor(live, 17) and same_floor(live, None)
    assert not same_floor(live, 4)


@pytest.fixture
async def client(hass, hass_ws_client):
    editor_api.register(hass)
    maps_api.register(hass)
    return await hass_ws_client(hass)


async def test_rooms_edit_uses_saved_map_and_refuses_other_floor(hass, client):
    device, calls = _device()
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json(
            {"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "merge", "segments": [1, 2], "map_id": 4}
        )
        msg = await client.receive_json()
        assert msg["error"]["code"] == "other_map"
        assert not calls
        await client.send_json(
            {"id": 2, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "merge", "segments": [1, 2], "map_id": 3}
        )
        msg = await client.receive_json()
    assert msg["success"], msg
    # L'amont attend l'identifiant de la carte enregistrée (3), pas celui de la carte en direct.
    assert calls == [("merge", 3, [1, 2])]


async def test_history_restore_other_floor_has_its_own_code(hass, client):
    from custom_components.dreame_control.control.history import get_history

    device, _ = _device()
    await get_history(hass, ENTRY).async_add(5, {"walls": [], "zones": [], "no_mops": []}, "edit")
    snapshot = (await get_history(hass, ENTRY).async_list())[0]
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json({"id": 1, "type": "dreame_control/history/restore", "entry_id": ENTRY, "snapshot_id": snapshot["id"]})
        msg = await client.receive_json()
    # « other_map » reste réservé à « la carte a changé pendant l'édition ».
    assert msg["error"]["code"] == "other_floor"


async def test_restrictions_save_refuses_other_floor(hass, client):
    device, _ = _device()
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json(
            {"id": 1, "type": "dreame_control/restrictions/save", "entry_id": ENTRY, "map_id": 9, "walls": [], "zones": [], "no_mops": []}
        )
        msg = await client.receive_json()
    assert msg["error"]["code"] == "other_map"


@pytest.mark.parametrize("op", ["delete", "fast_mapping"])
async def test_delete_and_fast_mapping_without_backup(hass, client, op):
    # Les versions de récupération sont rattachées à la carte supprimée ou remplacée :
    # une sauvegarde juste avant serait perdue avec elle (et coûterait jusqu'à 90 s).
    device, calls = _device(backup_map=True)
    device.start_fast_mapping = lambda: calls.append(("fast_mapping",)) or {"code": 0}
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)

    with patch.object(maps_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        maps_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": op, "map_id": 3})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert backups == []
    assert calls == ([("delete", 3)] if op == "delete" else [("fast_mapping",)])


async def test_delete_other_floor_without_backup(hass, client):
    # Suppression d'un autre étage : pas de sauvegarde non plus (ni de bascule du robot).
    device, calls = _device(backup_map=True)
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)

    with patch.object(maps_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        maps_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": "delete", "map_id": 5})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert backups == [] and calls == [("delete", 5)]


@pytest.mark.parametrize("op", ["delete", "fast_mapping", "restore"])
async def test_map_actions_refused_while_cleaning(hass, client, op):
    device, calls = _device(backup_map=True, started=True)
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)

    with patch.object(maps_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        maps_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": op, "map_id": 3, "index": 1})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "running"
    # Aucun appel au robot, aucune sauvegarde.
    assert backups == [] and calls == []


@pytest.mark.parametrize(
    "command",
    [
        {"type": "dreame_control/restrictions/save", "walls": [], "zones": [], "no_mops": []},
        {"type": "dreame_control/history/restore", "snapshot_id": "abc"},
        {"type": "dreame_control/history/import", "snapshots": []},
        {"type": "dreame_control/rooms/edit", "op": "rename", "segment": 1, "name": "x"},
        {"type": "dreame_control/maps/action", "op": "select", "map_id": 3},
        {"type": "dreame_control/settings/set", "settings": {}},
    ],
)
async def test_edit_commands_admin_only(hass, hass_ws_client, hass_read_only_access_token, command):
    editor_api.register(hass)
    maps_api.register(hass)
    settings_api.register(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json({"id": 1, "entry_id": ENTRY, **command})
    msg = await client.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "unauthorized"


async def test_history_import_rejects_invalid_dates(hass, client):
    data = {"walls": [], "zones": [], "no_mops": []}
    for ts in ("nan", "inf", 9e12):
        await client.send_json(
            {
                "id": 1 if ts == "nan" else (2 if ts == "inf" else 3),
                "type": "dreame_control/history/import",
                "entry_id": ENTRY,
                "snapshots": [{"id": "abc", "ts": ts, "map_id": 3, "reason": "edit", "data": data}],
            }
        )
        msg = await client.receive_json()
        assert msg["error"]["code"] == "invalid_format", (ts, msg)
