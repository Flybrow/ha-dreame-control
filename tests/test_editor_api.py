"""Commandes d'édition : étage vérifié, identifiant de carte enregistrée, droits admin."""

import asyncio
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from custom_components.dreame_control.control import editor_api, maps_api, settings as settings_api
from custom_components.dreame_control.control.devices import floor_id, same_floor
from tests.helpers import serving

ENTRY = "entry"


def _device(**caps):
    # Carte en direct n° 17, carte enregistrée (l'étage) n° 3 : comme sur un vrai D10 Plus.
    live = SimpleNamespace(
        map_id=17,
        saved_map_id=3,
        virtual_walls=[],
        no_go_areas=[],
        no_mopping_areas=[],
        segments={n: SimpleNamespace(type=0, custom_name=None) for n in (1, 2, 4)},
    )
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
    with serving(editor_api, device):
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
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/history/restore", "entry_id": ENTRY, "snapshot_id": snapshot["id"]})
        msg = await client.receive_json()
    # « other_map » reste réservé à « la carte a changé pendant l'édition ».
    assert msg["error"]["code"] == "other_floor"


@pytest.mark.parametrize(
    ("marked", "map_id", "ok"),
    [
        # Ancien instantané (sans marqueur) : l'identifiant en direct (17) est accepté.
        (False, 17, True),
        # Nouvel instantané : 17 est une clé d'étage, celle d'un AUTRE étage (refus).
        (True, 17, False),
        (True, 3, True),
        # Sans étage noté : refus (l'étage ne peut pas être vérifié).
        (False, None, False),
    ],
)
async def test_history_restore_strict_for_new_snapshots(hass, client, marked, map_id, ok):
    from custom_components.dreame_control.control.history import get_history

    device, sent = _zones_device(True)
    snapshot = {"id": "abc", "ts": 1.0, "map_id": map_id, "reason": "edit", "data": {"walls": [], "zones": [], "no_mops": []}}
    if marked:
        snapshot["floor_key"] = True
    history = get_history(hass, ENTRY)
    (await history._load()).append(snapshot)
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/history/restore", "entry_id": ENTRY, "snapshot_id": "abc"})
        msg = await client.receive_json()
    if ok:
        assert msg["success"], msg
    else:
        assert msg["error"]["code"] == "other_floor"
        assert not sent


async def test_new_snapshots_are_marked_and_marker_survives_import(hass, client):
    from custom_components.dreame_control.control.history import get_history

    device, _ = _zones_device(True)
    with serving(editor_api, device):
        await client.send_json(
            {"id": 1, "type": "dreame_control/restrictions/save", "entry_id": ENTRY, "map_id": 3, "walls": [], "zones": [[1, 2, 3, 4]], "no_mops": []}
        )
        assert (await client.receive_json())["success"]
        snapshot = (await get_history(hass, ENTRY).async_list())[0]
        assert snapshot["floor_key"] is True and snapshot["map_id"] == 3
        data = {"walls": [], "zones": [], "no_mops": []}
        await client.send_json(
            {
                "id": 2,
                "type": "dreame_control/history/import",
                "entry_id": ENTRY,
                "snapshots": [
                    {"id": "a1", "ts": 5.0, "map_id": 3, "floor_key": True, "reason": "edit", "data": data},
                    # Étage inconnu : ignoré.
                    {"id": "a2", "ts": 6.0, "map_id": None, "reason": "edit", "data": data},
                ],
            }
        )
        msg = await client.receive_json()
    assert msg["result"] == {"added": 1}
    imported = {s["id"]: s for s in await get_history(hass, ENTRY).async_list()}
    assert imported["a1"]["floor_key"] is True
    assert "a2" not in imported


async def test_restrictions_save_refuses_other_floor(hass, client):
    device, _ = _device()
    with serving(editor_api, device):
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

    with serving(maps_api, device), patch.object(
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

    with serving(maps_api, device), patch.object(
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

    with serving(maps_api, device), patch.object(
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
        {"type": "dreame_control/rooms/settings", "setting": "hidden_segments", "segments": []},
        {"type": "dreame_control/map/temporary", "op": "keep"},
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


async def test_zones_reload_while_saving_the_snapshot_sends_nothing(hass, client):
    """Intégration rechargée pendant l'enregistrement de l'instantané : l'ancien appareil
    (déconnecté) n'envoie pas les zones."""
    from custom_components.dreame_control.control.history import get_history

    device, sent = _zones_device(True)
    history = get_history(hass, ENTRY)
    real_add = history.async_add

    async def add(*args):
        await real_add(*args)
        device.disconnected = True

    with serving(editor_api, device), patch.object(history, "async_add", add):
        await client.send_json(
            {"id": 1, "type": "dreame_control/restrictions/save", "entry_id": ENTRY, "map_id": 3, "walls": [], "zones": [[1, 2, 3, 4]], "no_mops": []}
        )
        msg = await client.receive_json()
    assert msg["error"]["code"] == "reloaded"
    assert sent == []


async def test_restrictions_save_confirmed_only_on_robot_acknowledgement(hass, client, monkeypatch):
    from custom_components.dreame_control.control.history import get_history

    monkeypatch.setattr(editor_api, "CONFIRM_TIMEOUT", 0.05)
    zones = {"walls": [[0, 0, 10, 10]], "zones": [[1, 2, 3, 4]], "no_mops": []}
    for i, accept in enumerate((True, False), 1):
        device, sent = _zones_device(accept)
        with serving(editor_api, device):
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
    with serving(editor_api, device):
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
    # Identifiant nul → -1 (nouveau tapis) : l'éditeur amont lèverait TypeError sur None.
    assert calls[0][1:] == ([[0, 0, 10, 10, -1]], [])
    assert calls[1][1] == [[1, 2, 3, 4, 5, 6, 7, 8, 1.5, 9, 10]]


async def test_map_objects_save_partial_failure_reported(hass, client):
    device, calls = _objects_device(fail_on="set_curtain")
    with serving(editor_api, device):
        await client.send_json(
            {"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "carpets": [[0, 0, 1, 1]], "curtains": [[0, 0, 5, 5]]}
        )
        msg = await client.receive_json()
    assert msg["error"]["code"] == "partial"
    assert "Applied: carpets" in msg["error"]["message"] and "curtains" in msg["error"]["message"]
    # Premier élément en échec : erreur simple (rien n'a été écrit).
    device, calls = _objects_device(fail_on="set_carpet_area")
    with serving(editor_api, device):
        await client.send_json({"id": 2, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "carpets": [[0, 0, 1, 1]]})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "failed" and not calls


async def test_map_objects_reload_between_steps_sends_no_more(hass, client):
    """Intégration rechargée (ancien appareil déconnecté) après la première étape : la suite
    n'est pas envoyée par l'ancien appareil, l'écriture partielle est signalée."""
    device, calls = _objects_device()
    real = device.set_carpet_area

    def carpets(*args):
        real(*args)
        device.disconnected = True

    device.set_carpet_area = carpets
    with serving(editor_api, device):
        await client.send_json(
            {"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "carpets": [[0, 0, 1, 1]], "curtains": [[0, 0, 5, 5]]}
        )
        msg = await client.receive_json()
    assert msg["error"]["code"] == "partial"
    assert [c[0] for c in calls] == ["set_carpet_area"]


async def test_map_objects_save_other_floor_and_backup(hass, client):
    device, calls = _objects_device(backup_map=True)
    backups = []

    async def backup(_hass, _device, map_id):
        backups.append(map_id)
        return "version"

    with serving(editor_api, device), patch.object(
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
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, **op})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "running" and not calls


async def test_select_refused_while_cleaning(hass, client):
    device, calls = _device(started=True)
    device.set_selected_map = lambda map_id: calls.append(("select", map_id)) or {"code": 0}
    with serving(maps_api, device):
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

    with serving(editor_api, device), patch.object(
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
    with serving(editor_api, device):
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

    with serving(editor_api, device), patch.object(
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

    with serving(editor_api, device), patch.object(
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

    with serving(editor_api, device), patch.object(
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

    with serving(editor_api, device), patch.object(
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

    with serving(editor_api, device), patch.object(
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
    with serving(editor_api, device):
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

    def rename_map(map_id, name, cb=None):
        calls.append(("rename", map_id, name))
        cb()

    device.rename_map = rename_map
    with serving(maps_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": "rename", "map_id": 3})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "invalid_format" and not calls
        await client.send_json({"id": 2, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": "rename", "map_id": 3, "name": "Étage"})
        msg = await client.receive_json()
    assert msg["success"], msg
    # Envoi asynchrone : confirmé par l'accusé de réception du robot.
    assert msg["result"] == {"confirmed": True}
    assert calls == [("rename", 3, "Étage")]


@pytest.mark.parametrize("name", ["", "   "])
async def test_empty_names_are_refused(hass, client, name):
    """Nom vide (ou fait d'espaces) : l'amont effacerait le nom personnalisé (carte) ou
    donnerait une pièce sans nom ; refusé avant tout envoi au robot."""
    device, calls = _device()
    device.rename_map = lambda *a, **k: calls.append(("rename", *a))
    device.set_segment_name = lambda *a, **k: calls.append(("segment", *a))
    with (
        serving(maps_api, device),
        serving(editor_api, device),
    ):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": "rename", "map_id": 3, "name": name})
        first = await client.receive_json()
        await client.send_json({"id": 2, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "rename", "segment": 1, "name": name})
        second = await client.receive_json()
    assert first["error"]["code"] == "invalid_format"
    assert second["error"]["code"] == "invalid_format"
    assert calls == []


async def test_map_name_trimmed(hass, client):
    device, calls = _device()

    def rename_map(map_id, name, cb=None):
        calls.append(("rename", map_id, name))
        cb()

    device.rename_map = rename_map
    with serving(maps_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": "rename", "map_id": 3, "name": "  Étage  "})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert calls == [("rename", 3, "Étage")]


async def test_room_rename_confirmed_only_on_acknowledgement(hass, client, monkeypatch):
    monkeypatch.setattr(editor_api, "CONFIRM_TIMEOUT", 0.05)
    for i, accept in enumerate((True, False), 1):
        device, calls = _device()

        def set_segment_name(segment, segment_type, name, cb=None, accept=accept, calls=calls):
            calls.append(("name", segment, segment_type, name))
            if accept:
                cb()

        device.set_segment_name = set_segment_name
        with serving(editor_api, device):
            await client.send_json(
                {"id": i, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "rename", "segment": 4, "name": "Bureau", "map_id": 3}
            )
            msg = await client.receive_json()
        assert msg["success"], msg
        assert msg["result"] == {"confirmed": accept}
        assert calls == [("name", 4, 0, "Bureau")]


async def test_room_rename_unchanged_name_answers_at_once(hass, client, monkeypatch):
    # Nom identique : l'amont n'envoie rien et n'appelle jamais le rappel ; sans ce cas,
    # le verrou restait pris pendant tout le délai et la réponse était « non confirmé ».
    monkeypatch.setattr(editor_api, "CONFIRM_TIMEOUT", 5)
    device, calls = _device()
    device.status.current_map.segments = {4: SimpleNamespace(type=0, custom_name="Bureau")}
    device.set_segment_name = lambda *a, **k: calls.append(("name", *a))
    with serving(editor_api, device):
        await client.send_json(
            {"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "rename", "segment": 4, "name": "Bureau", "map_id": 3}
        )
        msg = await asyncio.wait_for(client.receive_json(), 1)
    assert msg["result"] == {"confirmed": True}
    assert calls == []


async def test_room_rename_unknown_room_refused(hass, client):
    # Pièce absente de la carte : l'amont n'enverrait rien ; erreur claire tout de suite.
    device, calls = _device()
    device.set_segment_name = lambda *a, **k: calls.append(("name", *a))
    with serving(editor_api, device):
        await client.send_json(
            {"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "rename", "segment": 9, "name": "Bureau", "map_id": 3}
        )
        msg = await asyncio.wait_for(client.receive_json(), 1)
    assert msg["error"]["code"] == "not_found"
    assert calls == []


async def test_room_type_op_removed(hass, client):
    # L'ancienne opération « type » envoyait un format que l'amont ne comprend pas
    # (succès annoncé sans effet) : le type passe par l'entité « select » de la pièce.
    await client.send_json(
        {"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, "op": "type", "segment": 4, "room_type": 2}
    )
    msg = await client.receive_json()
    assert msg["error"]["code"] == "invalid_format"


async def test_deleted_carpets_alone_refused(hass, client):
    # L'amont remplace toute la liste : sans `carpets`, tous les tapis manuels seraient effacés.
    device, calls = _objects_device()
    with serving(editor_api, device):
        await client.send_json(
            {"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "deleted_carpets": [[0, 0, 1, 1]]}
        )
        msg = await client.receive_json()
    assert msg["error"]["code"] == "invalid_format" and not calls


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
    ), patch.object(devices, "robot_device_ids", return_value=[]):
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


def _settings_device():
    device, calls = _device()

    def recorder(name):
        return lambda *args: calls.append((name, *args))

    for name in ("set_hidden_segments", "set_floor_material", "set_cleaning_sequence", "set_carpet_type", "set_custom_carpet_cleaning"):
        setattr(device, name, recorder(name))
    return device, calls


@pytest.mark.parametrize(
    ("payload", "expected"),
    [
        # L'étage (carte enregistrée n° 3, pas la carte en direct 17) est passé à l'amont :
        # sans lui, ou avec un autre, l'amont ferait changer le robot d'étage.
        ({"setting": "hidden_segments", "segments": [2, 5]}, ("set_hidden_segments", [2, 5], 3)),
        ({"setting": "floor_material", "material": {"2": [1, 0]}}, ("set_floor_material", {"2": [1, 0]}, 3)),
        ({"setting": "cleaning_sequence", "segments": [2, 1, 5]}, ("set_cleaning_sequence", [2, 1, 5])),
        ({"setting": "carpet_type", "carpet_id": 4, "object_type": 1, "value": 6}, ("set_carpet_type", 4, 1, 6)),
        ({"setting": "carpet_cleaning", "carpet_id": 4, "object_type": 0, "value": 2}, ("set_custom_carpet_cleaning", 4, 0, 2)),
    ],
)
async def test_room_settings_go_through_the_guards(hass, client, payload, expected):
    device, calls = _settings_device()
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/rooms/settings", "entry_id": ENTRY, "map_id": 4, **payload})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "other_map" and not calls
        device.device_connected = False
        await client.send_json({"id": 2, "type": "dreame_control/rooms/settings", "entry_id": ENTRY, "map_id": 3, **payload})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "offline" and not calls
        device.device_connected = True
        await client.send_json({"id": 3, "type": "dreame_control/rooms/settings", "entry_id": ENTRY, "map_id": 3, **payload})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert calls == [expected]


async def test_room_settings_refused_while_another_change_runs(hass, client):
    from custom_components.dreame_control.control.robot_ops import edit_lock

    device, calls = _settings_device()
    lock = edit_lock(hass, ENTRY)
    await lock.acquire()
    try:
        with serving(editor_api, device):
            await client.send_json(
                {"id": 1, "type": "dreame_control/rooms/settings", "entry_id": ENTRY, "setting": "hidden_segments", "segments": []}
            )
            msg = await client.receive_json()
    finally:
        lock.release()
    assert msg["error"]["code"] == "busy" and not calls


async def test_room_settings_missing_value(hass, client):
    device, calls = _settings_device()
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/rooms/settings", "entry_id": ENTRY, "setting": "carpet_type", "carpet_id": 4})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "invalid_format" and not calls


@pytest.mark.parametrize("op", ["keep", "discard"])
async def test_temporary_map_decision_checked(hass, client, op):
    device, calls = _device()
    device.status.has_temporary_map = True
    response = {"value": [{"code": 0}]}
    device.save_temporary_map = lambda: calls.append("keep") or response["value"]
    device.discard_temporary_map = lambda: calls.append("discard") or response["value"]
    with serving(maps_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/map/temporary", "entry_id": ENTRY, "op": op})
        msg = await client.receive_json()
        assert msg["success"], msg
        assert calls == [op]
        # Refus du robot : plus annoncé réussi.
        response["value"] = [{"code": -1}]
        await client.send_json({"id": 2, "type": "dreame_control/map/temporary", "entry_id": ENTRY, "op": op})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "refused"
        # Plus de nouvelle carte en attente (décidée ailleurs) : refus explicite, rien envoyé.
        device.status.has_temporary_map = False
        await client.send_json({"id": 3, "type": "dreame_control/map/temporary", "entry_id": ENTRY, "op": op})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"
    assert calls == [op, op]


@pytest.mark.parametrize(
    "command",
    [
        {"type": "dreame_control/restrictions/save", "map_id": 3, "walls": [], "zones": [], "no_mops": []},
        {"type": "dreame_control/restrictions/save", "walls": [], "zones": [], "no_mops": []},
        {"type": "dreame_control/rooms/edit", "op": "merge", "segments": [1, 2], "map_id": 3},
        {"type": "dreame_control/rooms/settings", "setting": "hidden_segments", "segments": [1], "map_id": 3},
        {"type": "dreame_control/map_objects/save", "virtual_thresholds": [], "map_id": 3},
    ],
)
async def test_edits_refused_while_map_not_loaded(hass, client, command):
    # Carte pas encore chargée (démarrage de HA, cloud lent) : l'étage ne peut pas être
    # vérifié, les zones actuelles ne peuvent pas être sauvegardées, et l'amont viserait la
    # carte sélectionnée du robot. Avant : succès, zones écrasées sans version de retour.
    device, calls = _zones_device(True)
    device.status.current_map = None
    for name in ("set_hidden_segments", "set_virtual_threshold"):
        setattr(device, name, lambda *a, name=name: calls.append((name, *a)))
    with serving(editor_api, device):
        await client.send_json({"id": 1, "entry_id": ENTRY, **command})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "map_unavailable", msg
    assert calls == []


async def test_history_restore_refused_while_map_not_loaded(hass, client):
    from custom_components.dreame_control.control.history import get_history

    data = {"walls": [], "zones": [[1, 2, 3, 4]], "no_mops": []}
    await get_history(hass, ENTRY).async_import(
        [{"id": "abc", "ts": 1, "map_id": 3, "floor_key": True, "reason": "edit", "data": data}]
    )
    device, sent = _zones_device(True)
    device.status.current_map = None
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/history/restore", "entry_id": ENTRY, "snapshot_id": "abc"})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "map_unavailable", msg
    assert sent == []


async def test_restrictions_not_sent_if_floor_changes_while_saving_snapshot(hass, client):
    # L'instantané est enregistré (attente du stockage) avant l'envoi : si l'étage change
    # pendant ce temps, les zones ne partent pas sur l'autre étage.
    from custom_components.dreame_control.control import history as history_mod

    device, sent = _zones_device(True)
    real_get = history_mod.get_history

    def get_history(hass_, entry_id):
        store = real_get(hass_, entry_id)
        original = store.async_add

        async def async_add(*args, **kwargs):
            result = await original(*args, **kwargs)
            device.status.current_map = SimpleNamespace(map_id=21, saved_map_id=5, virtual_walls=[], no_go_areas=[], no_mopping_areas=[])
            return result

        store.async_add = async_add
        return store

    with (
        serving(editor_api, device),
        patch.object(editor_api, "get_history", get_history),
    ):
        await client.send_json(
            {"id": 1, "type": "dreame_control/restrictions/save", "entry_id": ENTRY, "map_id": 3, "walls": [], "zones": [[1, 2, 3, 4]], "no_mops": []}
        )
        msg = await client.receive_json()
    assert msg["error"]["code"] == "other_map", msg
    assert sent == []


@pytest.mark.parametrize(("map_id", "code"), [(0, "invalid_format"), (-1, "invalid_format"), (9, "not_found")])
@pytest.mark.parametrize("op", ["delete", "select", "rename"])
async def test_map_actions_refuse_unknown_map(hass, client, op, map_id, code):
    # delete_map(0) de l'amont supprime la carte sélectionnée : jamais d'identifiant
    # absent de la liste des cartes.
    device, calls = _device()
    device.set_selected_map = lambda m: calls.append(("select", m)) or {"code": 0}
    device.rename_map = lambda *a, **k: calls.append(("rename", *a))
    with patch.object(maps_api, "_device", return_value=device):
        extra = {"name": "Étage"} if op == "rename" else {}
        await client.send_json({"id": 1, "type": "dreame_control/maps/action", "entry_id": ENTRY, "op": op, "map_id": map_id, **extra})
        msg = await client.receive_json()
    assert msg["error"]["code"] == code, msg
    assert calls == []


# --- Historique des zones, saisies invalides, cas limites ---------------------------


async def test_history_list_and_unknown_snapshot(hass, client):
    """Liste des versions de zones ; version inconnue : not_found ; robot inconnu : not_found."""
    from custom_components.dreame_control.control.history import get_history

    device, _ = _zones_device(True)
    await get_history(hass, ENTRY).async_add(3, {"walls": [], "zones": [[1, 2, 3, 4]], "no_mops": []}, "edit")
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/history/list", "entry_id": ENTRY})
        msg = await client.receive_json()
        assert [s["data"]["zones"] for s in msg["result"]] == [[[1, 2, 3, 4]]]
        await client.send_json({"id": 2, "type": "dreame_control/history/restore", "entry_id": ENTRY, "snapshot_id": "0123abcd"})
        msg = await client.receive_json()
        assert msg["error"] == {"code": "not_found", "message": "Unknown snapshot"}
    await client.send_json({"id": 3, "type": "dreame_control/history/list", "entry_id": "absent"})
    msg = await client.receive_json()
    assert msg["error"] == {"code": "not_found", "message": "Unknown device"}


def _floor_switch_on_lock(device):
    """map_change qui change d'étage juste après la prise du verrou (sélection dans l'appli)."""
    import contextlib

    real = editor_api.map_change

    @contextlib.asynccontextmanager
    async def switching(hass_, entry_id, dev):
        async with real(hass_, entry_id, dev):
            dev.status.current_map = SimpleNamespace(map_id=21, saved_map_id=5, virtual_walls=[], no_go_areas=[], no_mopping_areas=[])
            yield

    return patch.object(editor_api, "map_change", switching)


async def test_history_restore_floor_changed_before_the_lock(hass, client):
    """Étage changé entre la vérification et la prise du verrou : refus « other_floor »
    (comme un étage différent dès le départ), rien n'est envoyé. Robot hors ligne : son
    propre code, pas « other_floor »."""
    from custom_components.dreame_control.control.history import get_history

    data = {"walls": [], "zones": [[1, 2, 3, 4]], "no_mops": []}
    await get_history(hass, ENTRY).async_import([{"id": "abc", "ts": 1, "map_id": 3, "floor_key": True, "reason": "edit", "data": data}])
    device, sent = _zones_device(True)
    with serving(editor_api, device), _floor_switch_on_lock(device):
        await client.send_json({"id": 1, "type": "dreame_control/history/restore", "entry_id": ENTRY, "snapshot_id": "abc"})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "other_floor", msg
    assert sent == []
    device, sent = _zones_device(True)
    device.device_connected = False
    with serving(editor_api, device):
        await client.send_json({"id": 2, "type": "dreame_control/history/restore", "entry_id": ENTRY, "snapshot_id": "abc"})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "offline", msg
    assert sent == []


async def test_zones_never_written_without_a_snapshot(hass, client):
    """Zones actuelles illisibles sous le verrou : refus map_unavailable, aucune écriture
    (une modification sans version de retour serait irréversible)."""
    device, sent = _zones_device(True)
    with serving(editor_api, device), patch.object(editor_api, "current_restrictions", return_value=None):
        await client.send_json(
            {"id": 1, "type": "dreame_control/restrictions/save", "entry_id": ENTRY, "map_id": 3, "walls": [], "zones": [[1, 2, 3, 4]], "no_mops": []}
        )
        msg = await client.receive_json()
    assert msg["error"]["code"] == "map_unavailable", msg
    assert sent == []


@pytest.mark.parametrize(
    ("payload", "missing"),
    [
        ({"op": "merge", "segments": [1]}, "segments (2 rooms)"),
        ({"op": "merge"}, "segments"),
        ({"op": "split", "segment": 1}, "line"),
        ({"op": "rename", "segment": 1}, "name"),
    ],
)
async def test_rooms_edit_incomplete_request_refused(hass, client, payload, missing):
    """Demande incomplète : invalid_format avec ce qui manque, rien n'est envoyé au robot."""
    device, calls = _device()
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/rooms/edit", "entry_id": ENTRY, **payload})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "invalid_format"
    assert msg["error"]["message"] == f"Missing or invalid: {missing}"
    assert calls == []


async def test_map_objects_save_with_nothing_to_apply(hass, client):
    """Rien à enregistrer : réponse immédiate, aucune sauvegarde ni écriture."""
    device, calls = _device(backup_map=True)
    with serving(editor_api, device):
        await client.send_json({"id": 1, "type": "dreame_control/map_objects/save", "entry_id": ENTRY, "map_id": 3})
        msg = await client.receive_json()
    assert msg["result"] == {"applied": []}
    assert calls == []


def test_numbers_schema_coerces_and_checks_width():
    """Nombres convertis (décimaux aux rangs demandés), largeur exacte, pas de valeur vide."""
    import voluptuous as vol

    schema = editor_api._numbers(3, floats=(1,))
    assert schema([[1, "2.5", "3"], ["4", 5, 6]]) == [[1, 2.5, 3], [4, 5.0, 6]]
    with pytest.raises(vol.Invalid):
        schema([[None, 1, 2]])
    with pytest.raises(vol.Invalid):
        schema([[1, 2]])
