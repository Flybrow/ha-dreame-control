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
    device = SimpleNamespace(status=SimpleNamespace(selected_map=SimpleNamespace(map_id=3)))
    assert floor_id(live) == 3
    # Sans saved_map_id : la carte sélectionnée du robot, jamais l'identifiant en direct.
    assert floor_id(SimpleNamespace(map_id=17, saved_map_id=None), device) == 3
    assert floor_id(SimpleNamespace(map_id=5, saved_map_id=None)) == 5
    assert same_floor(live, 3) and same_floor(live, None)
    # L'identifiant en direct n'est accepté que pour les anciens instantanés et fichiers.
    assert not same_floor(live, 17)
    assert same_floor(live, 17, legacy=True)
    assert not same_floor(live, 4) and not same_floor(live, 4, legacy=True)
    # Carte temporaire (pas encore enregistrée) : l'interface envoie son identifiant en direct.
    temp = SimpleNamespace(map_id=17, saved_map_id=None)
    assert same_floor(temp, 17, device)
    # …et seulement par lui : pas par l'étage sélectionné avant la cartographie.
    assert not same_floor(temp, 3, device)
    assert not same_floor(temp, 4, device)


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
        {"type": "dreame_control/map_objects/save", "curtains": []},
        {"type": "dreame_control/migration/plan"},
        {"type": "dreame_control/migration/run"},
    ],
)
async def test_edit_commands_admin_only(hass, hass_ws_client, hass_read_only_access_token, command):
    from custom_components.dreame_control.control import migration

    editor_api.register(hass)
    maps_api.register(hass)
    settings_api.register(hass)
    migration.register(hass)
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


def _zones_device(accept: bool):
    """Appareil dont l'envoi des zones appelle (ou non) le rappel d'accusé de réception."""
    device, _ = _device()
    sent = []

    def set_restricted_zone(walls, zones, no_mops, cb=None):
        # L'éditeur amont applique les zones localement avant l'envoi (état « déjà là »).
        device.status.current_map.no_go_areas = [SimpleNamespace(x0=z[0], y0=z[1], x1=z[2], y1=z[1], x2=z[2], y2=z[3], x3=z[0], y3=z[3]) for z in zones]
        sent.append((walls, zones, no_mops))
        if accept and cb:
            cb()

    device.set_restricted_zone = set_restricted_zone
    return device, sent


async def test_restrictions_save_confirmed_only_on_robot_acknowledgement(hass, client, monkeypatch):
    from custom_components.dreame_control.control.history import get_history

    monkeypatch.setattr(editor_api, "ZONES_CONFIRM_TIMEOUT", 0.05)
    zones = {"walls": [[0, 0, 10, 10]], "zones": [[1, 2, 3, 4]], "no_mops": []}
    for i, accept in enumerate((True, False), 1):
        device, sent = _zones_device(accept)
        with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
            await client.send_json({"id": i, "type": "dreame_control/restrictions/save", "entry_id": ENTRY, "map_id": 3, **zones})
            msg = await client.receive_json()
        assert msg["success"], msg
        # Accusé de réception reçu → confirmé ; sinon envoyé mais non confirmé (pas d'erreur).
        assert msg["result"] == {"confirmed": accept}
        assert sent == [([[0, 0, 10, 10]], [[1, 2, 3, 4]], [])]
    # Instantané pris AVANT l'envoi (état sans zones), noté avec l'étage (3), pas 17.
    snapshot = (await get_history(hass, ENTRY).async_list())[-1]
    assert snapshot["map_id"] == 3
    assert snapshot["data"]["zones"] == []


def _objects_device(fail_on=None, **caps):
    device, calls = _device(**caps)

    def recorder(name):
        def call(*args):
            if name == fail_on:
                raise RuntimeError("refused")
            calls.append((name, *args))

        return call

    for name in ("set_carpet_area", "set_virtual_threshold", "set_furniture", "set_curtain"):
        setattr(device, name, recorder(name))
    return device, calls


async def test_map_objects_save_order_and_result(hass, client):
    device, calls = _objects_device()
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json(
            {
                "id": 1,
                "type": "dreame_control/map_objects/save",
                "entry_id": ENTRY,
                "map_id": 3,
                "curtains": [[0, 0, 5, 5]],
                "carpets": [[0, 0, 10, 10, None]],
                "furnitures": [[1, 2, 3, 4, 5, 6, 7, 8, 1.5, 9, 10]],
            }
        )
        msg = await client.receive_json()
    assert msg["success"], msg
    assert msg["result"] == {"applied": ["carpets", "furniture", "curtains"]}
    assert [c[0] for c in calls] == ["set_carpet_area", "set_furniture", "set_curtain"]
    assert calls[0][1:] == ([[0, 0, 10, 10, None]], [])
    assert calls[1][1] == [[1, 2, 3, 4, 5, 6, 7, 8, 1.5, 9, 10]]


async def test_map_objects_save_partial_failure_reported(hass, client):
    device, calls = _objects_device(fail_on="set_curtain")
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json(
            {"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "carpets": [[0, 0, 1, 1]], "curtains": [[0, 0, 5, 5]]}
        )
        msg = await client.receive_json()
    assert msg["error"]["code"] == "partial"
    assert "Applied: carpets" in msg["error"]["message"] and "curtains" in msg["error"]["message"]
    # Premier élément en échec : erreur simple (rien n'a été écrit).
    device, calls = _objects_device(fail_on="set_carpet_area")
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json({"id": 2, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "carpets": [[0, 0, 1, 1]]})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "failed" and not calls


async def test_map_objects_save_other_floor_and_backup(hass, client):
    device, calls = _objects_device(backup_map=True)
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)
        return "version"

    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        editor_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "map_id": 17, "curtains": []})
        msg = await client.receive_json()
        # Identifiant de la carte en direct : refusé pour une nouvelle requête.
        assert msg["error"]["code"] == "other_map" and not calls and not backups
        await client.send_json({"id": 2, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "map_id": 3, "curtains": []})
        msg = await client.receive_json()
    assert msg["success"], msg
    # Sauvegarde du robot d'abord, sur l'étage (3), puis l'écriture.
    assert backups == [3] and calls == [("set_curtain", [])]


@pytest.mark.parametrize("op", [{"op": "merge", "segments": [1, 2]}, {"op": "rename", "segment": 1, "name": "x"}])
async def test_rooms_edit_refused_while_cleaning(hass, client, op):
    device, calls = _device(backup_map=True, started=True)
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json({"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, **op})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "running" and not calls


async def test_select_refused_while_cleaning(hass, client):
    device, calls = _device(started=True)
    device.set_selected_map = lambda map_id: calls.append(("select", map_id)) or {"code": 0}
    with patch.object(maps_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": "select", "map_id": 5})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "running" and not calls


async def test_map_objects_carpets_refused_while_cleaning(hass, client):
    # L'amont refuse les tapis pendant un nettoyage : pas de sauvegarde inutile avant.
    device, calls = _objects_device(backup_map=True, started=True)
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)
        return "version"

    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        editor_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "carpets": [[0, 0, 1, 1]]})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "running" and not calls and not backups
        # Rideaux seuls (l'amont les accepte pendant un nettoyage) : autorisés.
        await client.send_json({"id": 2, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "curtains": [[0, 0, 5, 5]]})
        msg = await client.receive_json()
    assert msg["success"], msg


@pytest.mark.parametrize(
    "payload",
    [
        {"carpets": [[0, 0, None, 1]]},  # coordonnée nulle
        {"carpets": [[0, 0, 1, 1], [0, 0, 1, 1, 2]]},  # longueurs différentes
        {"carpets": [[0, 0, 1]]},  # trop court
        {"deleted_carpets": [[0, 0, 1, 1, None]]},  # supprimé : entiers seulement
        {"deleted_carpets": [[0, 0, 1, 1, 2, 3]]},  # supprimé : 4 ou 5 valeurs
    ],
)
async def test_map_objects_carpet_schema_matches_upstream(hass, client, payload):
    await client.send_json({"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, **payload})
    msg = await client.receive_json()
    assert msg["error"]["code"] == "invalid_format", msg


async def test_map_objects_temporary_map_accepts_live_id(hass, client):
    device, calls = _objects_device()
    device.status.current_map.saved_map_id = None
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json({"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "map_id": 17, "curtains": []})
        msg = await client.receive_json()
    assert msg["success"], msg


def _with_split(device, calls):
    device.split_segments = lambda map_id, segment, line: calls.append(("split", map_id, segment, line)) or {"code": 0}
    return device


@pytest.mark.parametrize(
    ("op", "expected"),
    [
        ({"op": "merge", "segments": [1, 2]}, ("merge", 3, [1, 2])),
        ({"op": "split", "segment": 1, "line": [0, 0, 10, 10]}, ("split", 3, 1, [0, 0, 10, 10])),
    ],
)
async def test_rooms_edit_backs_up_before_structural_change(hass, client, op, expected):
    # Règle centrale du projet : sauvegarde du robot AVANT toute fusion ou division.
    device, calls = _device(backup_map=True)
    _with_split(device, calls)
    order = []

    async def backup(_hass, _device, map_id):
        order.append(("backup", map_id))
        return "version"

    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        editor_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "map_id": 3, **op})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert order == [("backup", 3)] and calls == [expected]


async def test_rooms_edit_skip_backup_on_user_choice(hass, client):
    device, calls = _device(backup_map=True)
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)

    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        editor_api, "backup_map", backup
    ):
        await client.send_json(
            {"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "merge", "segments": [1, 2], "skip_backup": True}
        )
        msg = await client.receive_json()
    assert msg["success"], msg
    assert backups == [] and calls == [("merge", 3, [1, 2])]


@pytest.mark.parametrize("change", ["cleaning_started", "floor_changed"])
async def test_rooms_edit_rechecks_after_backup(hass, client, change):
    # La sauvegarde peut durer jusqu'à ~110 s : un nettoyage peut démarrer ou l'étage
    # changer pendant ce temps. Rien ne doit être écrit alors.
    device, calls = _device(backup_map=True)

    async def backup(_hass, _device, map_id):
        if change == "cleaning_started":
            device.status.started = True
        else:
            device.status.current_map = SimpleNamespace(map_id=21, saved_map_id=5)
        return "version"

    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        editor_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "merge", "segments": [1, 2]})
        msg = await client.receive_json()
    assert msg["error"]["code"] == ("running" if change == "cleaning_started" else "other_map")
    assert not calls


@pytest.mark.parametrize("change", ["cleaning_started", "floor_changed"])
async def test_map_objects_rechecks_after_backup(hass, client, change):
    device, calls = _objects_device(backup_map=True)

    async def backup(_hass, _device, map_id):
        if change == "cleaning_started":
            device.status.started = True
        else:
            device.status.current_map = SimpleNamespace(map_id=21, saved_map_id=5)
        return "version"

    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        editor_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "carpets": [[0, 0, 1, 1]]})
        msg = await client.receive_json()
    assert msg["error"]["code"] == ("running" if change == "cleaning_started" else "other_map")
    assert not calls


async def test_map_objects_without_carpets_allowed_if_cleaning_starts_during_backup(hass, client):
    # Seuils, meubles et rideaux sont acceptés par l'amont pendant un nettoyage.
    device, calls = _objects_device(backup_map=True)

    async def backup(_hass, _device, map_id):
        device.status.started = True
        return "version"

    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
        editor_api, "backup_map", backup
    ):
        await client.send_json({"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "curtains": []})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert calls == [("set_curtain", [])]


@pytest.mark.parametrize("selected", [None, SimpleNamespace(map_id=3)])
async def test_snapshot_of_unsaved_map_restores_on_same_map(hass, client, selected):
    # Carte sans saved_map_id (temporaire : l'amont n'a alors PAS de carte sélectionnée).
    # L'instantané doit noter la clé que la restauration accepte, sinon il serait refusé
    # (« other_floor ») sur la carte même où il a été pris.
    from custom_components.dreame_control.control.history import get_history

    device, sent = _zones_device(True)
    device.status.current_map.map_id = 21
    device.status.current_map.saved_map_id = None
    device.status.selected_map = selected
    zones = {"walls": [], "zones": [[1, 2, 3, 4]], "no_mops": []}
    with patch.object(editor_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json({"id": 1, "type": "dreame_control/restrictions/save", "entry_id": ENTRY, "map_id": 21, **zones})
        msg = await client.receive_json()
        assert msg["success"], msg
        snapshot = (await get_history(hass, ENTRY).async_list())[0]
        assert snapshot["map_id"] == 21
        await client.send_json({"id": 2, "type": "dreame_control/history/restore", "entry_id": ENTRY, "snapshot_id": snapshot["id"]})
        msg = await client.receive_json()
    assert msg["success"], msg


async def test_rename_map_requires_a_name(hass, client):
    # Sans nom, l'amont effacerait le nom personnalisé de la carte.
    device, calls = _device()
    device.rename_map = lambda map_id, name: calls.append(("rename", map_id, name))
    with patch.object(maps_api, "get_coordinator", return_value=SimpleNamespace(device=device)):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": "rename", "map_id": 3})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "invalid_format" and not calls
        await client.send_json({"id": 2, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": "rename", "map_id": 3, "name": "Étage"})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert calls == [("rename", 3, "Étage")]


def test_robot_id_is_stable_and_salted():
    from custom_components.dreame_control.control.devices import robot_id

    rid = robot_id("AA:BB:CC:DD:EE:01", "instance-1")
    assert rid == robot_id("aa:bb:cc:dd:ee:01", "instance-1")  # indépendant de la casse
    assert len(rid) == 16 and all(c in "0123456789abcdef" for c in rid)
    assert "aabbccddee01" not in rid  # pas l'adresse elle-même
    assert robot_id("AA:BB:CC:DD:EE:02", "instance-1") != rid
    # Salé : sans le sel de l'instance, l'empreinte ne se retrouve pas en essayant les MAC.
    assert robot_id("AA:BB:CC:DD:EE:01", "instance-2") != rid
    assert robot_id("AA:BB:CC:DD:EE:01") != rid
    assert robot_id(None, "instance-1") is None


async def test_describe_devices_exposes_robot_id(hass):
    from custom_components.dreame_control.control import devices

    device = SimpleNamespace(mac="AA:BB:CC:DD:EE:01", name="Robot", info=None, capability=SimpleNamespace())
    with patch.object(devices, "loaded_coordinators", return_value={"e1": SimpleNamespace(device=device)}), patch.object(
        devices, "entities_of", return_value={}
    ), patch.object(devices, "_robot_device_ids", return_value=[]):
        hass.data[devices.DATA_ROBOT_SALT] = "instance-1"
        described = devices.describe_devices(hass)
    assert described[0]["robot_id"] == devices.robot_id("aa:bb:cc:dd:ee:01", "instance-1")


async def test_setup_control_reads_the_instance_salt(hass):
    # Le sel est l'identifiant de l'instance de HA (stable tant que HA n'est pas réinstallé).
    from homeassistant.helpers import instance_id

    from custom_components.dreame_control import control
    from custom_components.dreame_control.control.devices import DATA_ROBOT_SALT

    with patch.object(control, "async_setup_websocket"), patch.object(control.settings_api, "register"), patch.object(
        control, "async_setup_panel"
    ):
        await control.async_setup_control(hass)
    assert hass.data[DATA_ROBOT_SALT] == await instance_id.async_get(hass)
