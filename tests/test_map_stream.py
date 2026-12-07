"""Flux de carte partagé : un seul calcul pour plusieurs clients."""

from types import SimpleNamespace
from unittest.mock import patch

from custom_components.dreame_control.control.const import DATA_MAP_STREAMS
from custom_components.dreame_control.control.map_stream import MapStream, async_subscribe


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
    with patch.object(websocket_api, "get_coordinator", return_value=SimpleNamespace(device=device)), patch.object(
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
