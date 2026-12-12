"""Flux de carte partagé : un seul calcul pour plusieurs clients."""

from types import SimpleNamespace
from unittest.mock import patch

from custom_components.dreame_control.control.const import DATA_MAP_STREAMS
from custom_components.dreame_control.control.map_stream import MapStream, async_subscribe
from tests.helpers import serving


def _coordinator():
    listeners = []
    map_data = SimpleNamespace(map_id=1, frame_id=1, last_updated=1, robot_position=None)
    device = SimpleNamespace(
        get_map=lambda _i: map_data,
        update_map=lambda: None,
        status=SimpleNamespace(robot_status=0, station_status=0),
    )
    coordinator = SimpleNamespace(
        device=device,
        async_add_listener=lambda cb: listeners.append(cb) or (lambda: listeners.remove(cb)),
    )
    return coordinator, map_data, listeners


async def test_one_render_for_all_clients(hass):
    coordinator, map_data, listeners = _coordinator()
    calls = []

    def build(self, device, data):
        calls.append(data.frame_id)
        return f"frame{len(calls)}"

    a, b = [], []
    with patch.object(MapStream, "_build", build):
        stop_a = async_subscribe(hass, "e", coordinator, 1, 0, a.append)
        await hass.async_block_till_done()
        stop_b = async_subscribe(hass, "e", coordinator, 1, 0, b.append)
        await hass.async_block_till_done()
        assert len(hass.data[DATA_MAP_STREAMS]) == 1
        # Nouvelle image : un seul calcul, envoyé aux deux clients.
        map_data.frame_id = 2
        listeners[0]()
        await hass.async_block_till_done()
        assert calls[-1] == 2
        assert a[-1] == b[-1]
        renders = len(calls)
        stop_a()
        stop_b()
    assert renders == 3
    assert not listeners
    assert not hass.data[DATA_MAP_STREAMS]


async def test_two_subscribers_same_tick_single_render(hass):
    # Panneau et carte Lovelace qui s'abonnent ensemble : un seul rendu à la fois.
    coordinator, _map_data, _listeners = _coordinator()
    running = 0
    peak = 0

    def build(self, device, data):
        nonlocal running, peak
        running += 1
        peak = max(peak, running)
        import time

        time.sleep(0.05)
        running -= 1
        return "frame"

    with patch.object(MapStream, "_build", build):
        stop_a = async_subscribe(hass, "e", coordinator, 1, 0, lambda _p: None)
        stop_b = async_subscribe(hass, "e", coordinator, 1, 0, lambda _p: None)
        await hass.async_block_till_done()
        stop_a()
        stop_b()
    assert peak == 1


def test_history_index_by_timestamp():
    from datetime import datetime
    from types import SimpleNamespace

    from custom_components.dreame_control.control.websocket_api import history_index

    item = lambda ts: SimpleNamespace(date=datetime.fromtimestamp(ts))
    base = 1_700_000_000
    device = SimpleNamespace(status=SimpleNamespace(_cleaning_history=[item(base + 300), item(base + 200), item(base + 100)]))
    assert history_index(device, 1, base + 100) == 3
    assert history_index(device, 2, None) == 2
    # Date inconnue : aucun repli sur la position (ce serait la carte d'un autre nettoyage).
    assert history_index(device, 2, base + 999) is None


async def test_failed_subscription_leaves_nothing_behind(hass):
    coordinator, _map_data, listeners = _coordinator()

    def broken(_index):
        raise RuntimeError("map unreadable")

    coordinator.device.get_map = broken
    import pytest

    with pytest.raises(RuntimeError):
        async_subscribe(hass, "e", coordinator, 1, 0, lambda _p: None)
    assert not listeners
    assert not hass.data.get(DATA_MAP_STREAMS)


async def test_subscribe_unknown_map_index_refused(hass, hass_ws_client):
    from unittest.mock import patch

    from custom_components.dreame_control.control import websocket_api as ws

    coordinator, _map_data, listeners = _coordinator()
    coordinator.device.get_map = lambda index: None if index == 9 else _map_data
    ws.async_setup_websocket(hass)
    client = await hass_ws_client(hass)
    with patch.object(ws, "get_coordinator", return_value=coordinator):
        await client.send_json({"id": 1, "type": "dreame_control/map/subscribe", "entry_id": "e", "map_index": 9})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"
    assert not listeners


async def test_history_map_rechecks_date_of_map_read(hass, hass_ws_client):
    # La liste a pu se décaler entre la résolution de la position et la lecture : la carte
    # lue doit porter la date demandée, sinon refus (pas la carte d'un autre nettoyage).
    from datetime import datetime
    from types import SimpleNamespace
    from unittest.mock import patch

    from custom_components.dreame_control.control import websocket_api

    base = 1_765_000_000.0
    shown = {"date": base + 100}
    history = [SimpleNamespace(date=datetime.fromtimestamp(base + 100))]
    device = SimpleNamespace(
        status=SimpleNamespace(_cleaning_history=history),
        history_map=lambda index: SimpleNamespace(last_updated=shown["date"]),
        get_map_for_render=lambda m: m,
    )
    from homeassistant.components.websocket_api import async_register_command

    async_register_command(hass, websocket_api.ws_history_map)
    client = await hass_ws_client(hass)
    with serving(websocket_api, device), patch.object(
        websocket_api, "build_payload", lambda *a, **k: '{"map":{},"names":{}}'
    ):
        await client.send_json({"id": 1, "type": "dreame_control/map/history", "entry_id": "e", "index": 1, "ts": base + 100})
        assert (await client.receive_json())["success"]
        shown["date"] = base + 500  # carte d'un autre nettoyage lue à cette position
        await client.send_json({"id": 2, "type": "dreame_control/map/history", "entry_id": "e", "index": 1, "ts": base + 100})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"


async def test_render_failure_is_retried_on_next_identical_update(hass):
    # Robot à la base : carte figée, mises à jour identiques. Un échec passager de rendu
    # (copie de la carte modifiée pendant la lecture) ne doit pas laisser le client sans carte.
    from types import SimpleNamespace
    from unittest.mock import patch

    from custom_components.dreame_control.control.map_stream import MapStream, async_subscribe

    listeners = []
    map_data = SimpleNamespace(map_id=1, frame_id=1, last_updated=1, robot_position=None)
    device = SimpleNamespace(
        get_map=lambda _i: map_data, update_map=lambda: None, status=SimpleNamespace(robot_status=0, station_status=0)
    )
    coordinator = SimpleNamespace(
        device=device, async_add_listener=lambda cb: listeners.append(cb) or (lambda: listeners.remove(cb))
    )
    attempts = []

    def build(self, device, data):
        attempts.append(1)
        if len(attempts) == 1:
            raise RuntimeError("dictionary changed size during iteration")
        return "frame"

    got = []
    with patch.object(MapStream, "_build", build):
        stop = async_subscribe(hass, "e", coordinator, 1, 0, got.append)
        await hass.async_block_till_done()
        listeners[0]()
        await hass.async_block_till_done()
        stop()
    assert got == ["frame"]


async def test_repeated_render_failure_logs_one_traceback(hass, caplog):
    # Échec durable sur la même carte : réessayé à chaque mise à jour, mais une seule trace
    # complète dans le journal (pas une par mise à jour).
    import logging
    from types import SimpleNamespace
    from unittest.mock import patch

    from custom_components.dreame_control.control.map_stream import MapStream, async_subscribe

    listeners = []
    map_data = SimpleNamespace(map_id=1, frame_id=1, last_updated=1, robot_position=None)
    device = SimpleNamespace(
        get_map=lambda _i: map_data, update_map=lambda: None, status=SimpleNamespace(robot_status=0, station_status=0)
    )
    coordinator = SimpleNamespace(
        device=device, async_add_listener=lambda cb: listeners.append(cb) or (lambda: listeners.remove(cb))
    )
    attempts = []

    def build(self, device, data):
        attempts.append(1)
        raise RuntimeError("rendu impossible")

    caplog.set_level(logging.DEBUG)
    with patch.object(MapStream, "_build", build):
        stop = async_subscribe(hass, "e", coordinator, 1, 0, lambda _p: None)
        await hass.async_block_till_done()
        for _ in range(3):
            listeners[0]()
            await hass.async_block_till_done()
        stop()
    assert len(attempts) == 4
    errors = [r for r in caplog.records if r.levelno >= logging.ERROR and "génération de la carte" in r.getMessage()]
    assert len(errors) == 1


# --- Abonnement WebSocket à la carte en direct --------------------------------------


async def _subscribed_client(hass, hass_ws_client, coordinator):
    """Client abonné à la carte en direct (n° 0) de l'appareil « e »."""
    from custom_components.dreame_control.control import websocket_api as ws

    ws.async_setup_websocket(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/map/subscribe", "entry_id": "e"})
    return client


async def _result_and_first_map(client):
    """Réponse à l'abonnement et première carte (le rendu, lancé aussitôt, peut arriver
    avant la réponse : le client les distingue par leur type)."""
    messages = [await client.receive_json(), await client.receive_json()]
    result = next(m for m in messages if m["type"] == "result")
    event = next(m for m in messages if m["type"] == "event")
    assert result["success"], result
    return event


async def test_ws_subscription_failure_returns_failed(hass, hass_ws_client):
    """Carte illisible à l'abonnement : erreur « failed » avec le message, rien d'inscrit."""
    from custom_components.dreame_control.control import websocket_api as ws
    from custom_components.dreame_control.control.const import DATA_STREAMS

    coordinator, _map_data, listeners = _coordinator()

    def broken(_index):
        raise RuntimeError("carte illisible")

    coordinator.device.get_map = broken
    with patch.object(ws, "get_coordinator", return_value=coordinator), patch.object(MapStream, "keepalive", False):
        client = await _subscribed_client(hass, hass_ws_client, coordinator)
        msg = await client.receive_json()
    assert msg["error"] == {"code": "failed", "message": "carte illisible"}
    assert not listeners
    assert not hass.data.get(DATA_STREAMS, {}).get("e")
    assert not hass.data.get(DATA_MAP_STREAMS)


async def test_ws_unsubscribe_forgets_stream(hass, hass_ws_client):
    """Désabonnement : retiré des flux de l'appareil, flux partagé fermé, écoute retirée."""
    from custom_components.dreame_control.control import websocket_api as ws
    from custom_components.dreame_control.control.const import DATA_STREAMS

    coordinator, _map_data, listeners = _coordinator()
    with patch.object(ws, "get_coordinator", return_value=coordinator), patch.object(
        MapStream, "_build", lambda self, d, m: '{"map":{"frame":1},"names":{}}'
    ):
        client = await _subscribed_client(hass, hass_ws_client, coordinator)
        event = await _result_and_first_map(client)
        assert event == {"id": 1, "type": "event", "event": {"map": {"frame": 1}, "names": {}}}
        assert len(hass.data[DATA_STREAMS]["e"]) == 1
        await client.send_json({"id": 2, "type": "unsubscribe_events", "subscription": 1})
        assert (await client.receive_json())["success"]
    assert not hass.data[DATA_STREAMS]["e"]
    assert not hass.data[DATA_MAP_STREAMS]
    assert not listeners


async def test_ws_reload_asks_client_to_resubscribe(hass, hass_ws_client):
    """Appareil rechargé (déchargement) : événement {"reload": true}, flux fermé."""
    from pytest_homeassistant_custom_component.common import MockConfigEntry

    from custom_components.dreame_control import control
    from custom_components.dreame_control.const import DOMAIN
    from custom_components.dreame_control.control import websocket_api as ws
    from custom_components.dreame_control.control.const import DATA_STREAMS

    entry = MockConfigEntry(domain=DOMAIN, entry_id="e")
    entry.add_to_hass(hass)
    coordinator, _map_data, listeners = _coordinator()
    with patch.object(ws, "get_coordinator", return_value=coordinator), patch.object(
        MapStream, "_build", lambda self, d, m: '{"map":{},"names":{}}'
    ):
        client = await _subscribed_client(hass, hass_ws_client, coordinator)
        await _result_and_first_map(client)
        control.async_unload_entry_control(hass, entry)
        msg = await client.receive_json()
    assert msg == {"id": 1, "type": "event", "event": {"reload": True}}
    assert "e" not in hass.data[DATA_STREAMS]
    assert not hass.data[DATA_MAP_STREAMS]
    assert not listeners


async def test_stream_of_old_coordinator_sends_reload(hass):
    """Nouveau coordinateur (appareil rechargé) : les clients de l'ancien flux reçoivent
    RELOAD, l'ancien flux cesse d'écouter l'ancien coordinateur."""
    from custom_components.dreame_control.control.map_stream import RELOAD

    old, _m1, old_listeners = _coordinator()
    new, _m2, new_listeners = _coordinator()
    got = []
    with patch.object(MapStream, "_build", lambda self, d, m: "frame"):
        async_subscribe(hass, "e", old, 1, 0, got.append)
        await hass.async_block_till_done()
        stop = async_subscribe(hass, "e", new, 1, 0, lambda _p: None)
        await hass.async_block_till_done()
        assert got == ["frame", RELOAD]
        assert not old_listeners and len(new_listeners) == 1
        stop()


async def test_keepalive_timer_cancelled_on_stop(hass):
    """Carte en direct : redemandée au robot à intervalle ; plus aucune demande une fois le
    dernier client parti."""
    from datetime import timedelta

    from pytest_homeassistant_custom_component.common import async_fire_time_changed

    from homeassistant.util import dt as dt_util

    from custom_components.dreame_control.control.const import MAP_KEEPALIVE

    coordinator, _map_data, _listeners = _coordinator()
    asked = []
    coordinator.device.update_map = lambda: asked.append(1)
    with patch.object(MapStream, "_build", lambda self, d, m: "frame"):
        stop = async_subscribe(hass, "e", coordinator, 0, 0, lambda _p: None)
        await hass.async_block_till_done()
        assert len(asked) == 1  # demande immédiate à l'ouverture
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=MAP_KEEPALIVE + 1))
        await hass.async_block_till_done()
        assert len(asked) == 2
        stop()
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=3 * MAP_KEEPALIVE + 1))
        await hass.async_block_till_done()
    assert len(asked) == 2


async def test_room_names_with_accents_serialized(hass, hass_ws_client):
    """Noms de pièces accentués ou avec guillemets : JSON valide, texte intact côté client."""
    import json

    from custom_components.dreame_control.control import map_stream, websocket_api as ws
    from custom_components.dreame_control.control.map_stream import build_payload

    names = {1: "Séjour", 2: 'Chambre « Léo » "bis"', 3: "浴室"}
    map_data = SimpleNamespace(segments={k: SimpleNamespace(name=v) for k, v in names.items()})
    device = SimpleNamespace(capability=None)
    with patch.object(map_stream.DreameVacuumMapRenderer, "get_data", return_value='{"a":1}'):
        payload = build_payload(device, map_data, 0)
        assert "Séjour" in payload  # pas d'échappement \u00e9 (taille et lisibilité)
        assert json.loads(payload) == {"map": {"a": 1}, "names": {str(k): v for k, v in names.items()}}
        # Bout à bout : la carte en direct arrive au client avec les mêmes noms.
        coordinator, live, _listeners = _coordinator()
        live.segments = map_data.segments
        coordinator.device.capability = None
        coordinator.device.get_map_for_render = lambda m: m
        with patch.object(ws, "get_coordinator", return_value=coordinator), patch.object(MapStream, "keepalive", False):
            client = await _subscribed_client(hass, hass_ws_client, coordinator)
            event = await _result_and_first_map(client)
    assert event["event"]["names"] == {"1": "Séjour", "2": 'Chambre « Léo » "bis"', "3": "浴室"}


# --- Carte d'un nettoyage passé ----------------------------------------------------


def _history_device(base, maps):
    """Historique d'un seul nettoyage (daté `base`) ; `maps[index]` = carte lue (ou None)."""
    from datetime import datetime

    read = []

    def history_map(index):
        read.append(index)
        return maps.get(index)

    device = SimpleNamespace(
        status=SimpleNamespace(_cleaning_history=[SimpleNamespace(date=datetime.fromtimestamp(base))]),
        history_map=history_map,
        get_map_for_render=lambda m: m,
    )
    return device, read


async def test_history_map_unknown_date_never_shows_another_cleaning(hass, hass_ws_client):
    """Nettoyage daté sorti de l'historique : erreur explicite, aucune carte lue (pas de
    repli sur la position, qui désignerait un autre nettoyage)."""
    from homeassistant.components.websocket_api import async_register_command

    from custom_components.dreame_control.control import websocket_api

    base = 1_765_000_000.0
    device, read = _history_device(base, {1: SimpleNamespace(last_updated=base)})
    async_register_command(hass, websocket_api.ws_history_map)
    client = await hass_ws_client(hass)
    with serving(websocket_api, device), patch.object(websocket_api, "build_payload", lambda *a, **k: '{"map":{},"names":{}}'):
        await client.send_json({"id": 1, "type": "dreame_control/map/history", "entry_id": "e", "index": 1, "ts": base - 3600})
        msg = await client.receive_json()
    assert msg["error"] == {"code": "not_found", "message": "This cleaning is no longer in the history"}
    assert read == []


async def test_history_map_without_map_is_not_found(hass, hass_ws_client):
    """Nettoyage connu mais sans carte gardée par le robot : not_found « No map »."""
    from homeassistant.components.websocket_api import async_register_command

    from custom_components.dreame_control.control import websocket_api

    base = 1_765_000_000.0
    device, read = _history_device(base, {})
    async_register_command(hass, websocket_api.ws_history_map)
    client = await hass_ws_client(hass)
    with serving(websocket_api, device), patch.object(websocket_api, "build_payload", lambda *a, **k: '{"map":{},"names":{}}'):
        await client.send_json({"id": 1, "type": "dreame_control/map/history", "entry_id": "e", "index": 1, "ts": base})
        msg = await client.receive_json()
        assert msg["error"] == {"code": "not_found", "message": "No map for this cleaning"}
        # Sans date : position prise telle quelle, même réponse.
        await client.send_json({"id": 2, "type": "dreame_control/map/history", "entry_id": "e", "index": 2})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"
    assert read == [1, 2]


# --- Rafraîchissement, carte absente, rendu inutile ---------------------------------


async def test_failed_map_refresh_is_quiet(hass, caplog):
    """Rafraîchissement de la carte raté (robot injoignable) : rien ne remonte, une ligne de débogage."""
    import logging

    coordinator, _map_data, _listeners = _coordinator()

    def update_map():
        raise TimeoutError("robot injoignable")

    stream = MapStream(hass, coordinator, 0, 0, lambda _s: None)
    with caplog.at_level(logging.DEBUG, logger="custom_components.dreame_control"):
        await stream._update_map(SimpleNamespace(update_map=update_map))
    assert "carte non rafraîchie : robot injoignable" in caplog.text


async def test_no_render_without_clients_or_map_or_change(hass):
    """Sans abonné : la carte n'est pas lue. Carte pas encore reçue : rien. Même carte :
    pas de second rendu. Carte disparue pendant le rendu : la suivante, même identique, est rendue."""
    coordinator, map_data, listeners = _coordinator()
    answers = []
    reads = []

    def get_map(index):
        reads.append(index)
        return answers.pop(0) if answers else map_data

    coordinator.device.get_map = get_map
    MapStream(hass, coordinator, 1, 0, lambda _s: None)._on_update()
    assert reads == []

    calls = []

    def build(self, device, data):
        calls.append(data.frame_id)
        return "frame"

    got = []
    with patch.object(MapStream, "_build", build), patch.object(MapStream, "keepalive", False):
        answers.append(None)
        stop = async_subscribe(hass, "e", coordinator, 1, 0, got.append)
        await hass.async_block_till_done()
        assert calls == []
        listeners[0]()
        await hass.async_block_till_done()
        assert calls == [1]
        # Rien de changé : pas de nouveau rendu.
        listeners[0]()
        await hass.async_block_till_done()
        assert calls == [1]
        # Nouvelle image, mais la carte n'est plus lisible au moment du rendu.
        map_data.frame_id = 2
        answers.extend([map_data, None])
        listeners[0]()
        await hass.async_block_till_done()
        assert calls == [1]
        # Même carte ensuite : rendue (la signature a été oubliée).
        listeners[0]()
        await hass.async_block_till_done()
        stop()
    assert calls == [1, 2]
    assert got == ["frame", "frame"]
