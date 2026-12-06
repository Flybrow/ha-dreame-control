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

    def build(self, device, data, include_resources):
        calls.append(include_resources)
        return f"frame{len(calls)}"

    a, b = [], []
    with patch.object(MapStream, "_build", build):
        stop_a = async_subscribe(hass, "e", coordinator, 1, 0, a.append)
        await hass.async_block_till_done()
        stop_b = async_subscribe(hass, "e", coordinator, 1, 0, b.append)
        await hass.async_block_till_done()
        assert len(hass.data[DATA_MAP_STREAMS]) == 1
        # Nouvelle image : un seul calcul, envoyé aux deux clients, sans les icônes.
        map_data.frame_id = 2
        listeners[0]()
        await hass.async_block_till_done()
        assert calls[-1] is False
        assert a[-1] == b[-1]
        renders = len(calls)
        stop_a()
        stop_b()
    assert renders == 3
    assert not listeners
    assert not hass.data[DATA_MAP_STREAMS]


def test_history_index_by_timestamp():
    from datetime import datetime
    from types import SimpleNamespace

    from custom_components.dreame_control.control.websocket_api import history_index

    item = lambda ts: SimpleNamespace(date=datetime.fromtimestamp(ts))
    device = SimpleNamespace(status=SimpleNamespace(_cleaning_history=[item(300), item(200), item(100)]))
    assert history_index(device, 1, 100) == 3
    assert history_index(device, 2, None) == 2
    # Date inconnue : position demandée.
    assert history_index(device, 2, 999) == 2
