"""Carte native : image du moteur de rendu amont sans robot ni trajet, envoyée si elle change."""

import json
from types import SimpleNamespace
from unittest.mock import patch

import numpy as np
import pytest

from custom_components.dreame_control.control.const import DATA_MAP_STREAMS
from custom_components.dreame_control.control.native_map import (
    NativeStream,
    NoMapCamera,
    RenderFailed,
    async_subscribe_native,
    build_native,
    native_renderer,
)
from custom_components.dreame_control.dreame.map import DreameVacuumMapRenderer
from custom_components.dreame_control.dreame.types import MapData, MapImageDimensions, Path, PathType, Point, Segment

CAMERA = SimpleNamespace(_segment_names=None, _locale=None, _imperial=False)
DEVICE = SimpleNamespace(
    capability=SimpleNamespace(robot_type=0),
    status=SimpleNamespace(robot_status=0, station_status=0),
    get_map_for_render=lambda m: m,
)


def _map(robot: tuple[int, int], frame_id: int = 1) -> MapData:
    """Carte de deux pièces, base, robot et trajet (rendue par le vrai moteur amont)."""
    m = MapData()
    m.map_id, m.frame_id, m.last_updated = 2, frame_id, frame_id
    m.dimensions = MapImageDimensions(-2000, -2000, 60, 80, 50)
    pixels = np.zeros((80, 60), dtype=np.uint8)  # indexé [x, y]
    pixels[5:40, 5:55] = 1
    pixels[40:75, 5:55] = 2
    m.pixel_type = pixels
    m.data = pixels.tobytes()
    m.segments = {
        1: Segment(1, -1750, -1750, 0, 750, -900, -500, name="A"),
        2: Segment(2, 0, -1750, 1750, 750, 900, -500, name="B"),
    }
    m.segments[1].color_index, m.segments[2].color_index = 0, 1
    m.robot_position = Point(robot[0], robot[1], 90)
    m.charger_position = Point(1000, 500, 0)
    m.path = [Path(-1500, -1500, PathType.LINE), Path(robot[0], robot[1], PathType.LINE)]
    m.empty_map, m.saved_map_status, m.rotation = False, 0, 0
    return m


def test_robot_moving_does_not_change_the_native_image():
    # Image de la caméra : le robot y bouge (d'où les sauts). Image native : identique,
    # même calage, et carte d'origine indiquée pour l'interface.
    camera = DreameVacuumMapRenderer(None, None, [], 0, False, False)
    assert camera.render_map(_map((-500, -500)), 0, 0) != camera.render_map(_map((800, 200), 2), 0, 0)

    renderer = native_renderer({}, DEVICE, CAMERA)
    first = json.loads(build_native(renderer, DEVICE, _map((-500, -500))))
    moved = json.loads(build_native(renderer, DEVICE, _map((800, 200), 2)))
    assert first["image"] == moved["image"]
    assert first["calibration"] == moved["calibration"] == camera.calibration_points
    assert first["map_id"] == 2
    assert first["hidden"] == []


def test_native_renderer_keeps_the_camera_options():
    renderer = native_renderer(
        {"hidden_map_objects": ["obstacle"], "icon_set": 2, "square": True}, DEVICE, CAMERA
    )
    assert not renderer.config.robot and not renderer.config.path
    assert not renderer.config.obstacle
    assert renderer.config.charger and renderer.config.name
    assert renderer.icon_set == 2 and renderer._square


def test_robot_or_path_hidden_by_user_are_reported():
    # Masqués dans les options : l'interface ne doit pas les redessiner par-dessus.
    renderer = native_renderer({"hidden_map_objects": ["path", "obstacle"]}, DEVICE, CAMERA)
    payload = json.loads(build_native(renderer, DEVICE, _map((0, 0)), ["path"]))
    assert payload["hidden"] == ["path"]
    from custom_components.dreame_control.control.native_map import hidden_by_user

    assert hidden_by_user({"hidden_map_objects": ["path", "obstacle"]}) == ["path"]
    assert hidden_by_user({}) == []


def test_empty_unchanged_or_failed_render():
    renderer = native_renderer({}, DEVICE, CAMERA)
    assert build_native(renderer, DEVICE, None) is None
    empty = _map((0, 0))
    empty.empty_map = True
    assert build_native(renderer, DEVICE, empty) is None
    assert build_native(renderer, DEVICE, _map((0, 0))) is not None
    # Copie identique de la carte (même image de carte) : pas de rendu, rien de nouveau.
    with patch.object(DreameVacuumMapRenderer, "render_map", wraps=renderer.render_map) as render:
        assert build_native(renderer, DEVICE, _map((0, 0))) is None
        assert render.call_count == 0
        # Nouvelle image de carte au même contenu : redessinée (et envoyée si elle diffère).
        assert build_native(renderer, DEVICE, _map((0, 0), 2)) is not None
        assert render.call_count == 1
    # Rendu raté : le moteur renvoie son image précédente, peut-être avec un autre calage.
    with patch.object(DreameVacuumMapRenderer, "render_objects", side_effect=RuntimeError("boom")):
        with pytest.raises(RenderFailed):
            build_native(renderer, DEVICE, _map((100, 100), 3))


def _coordinator():
    listeners = []
    map_data = SimpleNamespace(map_id=2, frame_id=1, last_updated=1, robot_position=None)
    device = SimpleNamespace(
        mac="aa:bb",
        get_map=lambda _i: map_data,
        update_map=lambda: None,
        status=SimpleNamespace(robot_status=0, station_status=0),
        capability=SimpleNamespace(robot_type=0),
    )
    coordinator = SimpleNamespace(
        device=device,
        async_add_listener=lambda cb: listeners.append(cb) or (lambda: listeners.remove(cb)),
    )
    return coordinator, map_data, listeners


async def test_same_image_sent_once_and_newcomer_gets_it_without_render(hass):
    coordinator, map_data, listeners = _coordinator()
    images = iter(["one", "one", "two"])
    renders = []

    def build(self, device, data):
        renders.append(data.frame_id)
        return '{"image":"%s"}' % next(images)

    a, b = [], []
    with patch.object(NativeStream, "_build", build), patch.object(NativeStream, "MIN_INTERVAL", 0), patch(
        "custom_components.dreame_control.control.native_map.map_camera", return_value=CAMERA
    ):
        stop_a = async_subscribe_native(hass, "e", coordinator, {}, a.append)
        await hass.async_block_till_done()
        # Le robot avance (nouvelle image de carte) : même image native, rien n'est envoyé.
        map_data.frame_id = 2
        listeners[0]()
        await hass.async_block_till_done()
        # Nouveau venu : l'image connue tout de suite, sans nouveau rendu, mais après la
        # réponse à son abonnement.
        stop_b = async_subscribe_native(hass, "e", coordinator, {}, b.append)
        assert b == []
        await hass.async_block_till_done()
        assert renders == [1, 2]
        map_data.frame_id = 3
        listeners[0]()
        await hass.async_block_till_done()
        stop_a()
        stop_b()
    assert a == ['{"image":"one"}', '{"image":"two"}']
    assert b == ['{"image":"one"}', '{"image":"two"}']
    assert not listeners
    assert not hass.data[DATA_MAP_STREAMS]


async def test_native_stream_does_not_poll_the_robot(hass):
    # Le flux de la carte (ouvert en même temps) fait déjà rafraîchir la carte.
    coordinator, _map_data, _listeners = _coordinator()
    polls = []
    coordinator.device.update_map = lambda: polls.append(1)
    with patch.object(NativeStream, "_build", lambda *_: None), patch(
        "custom_components.dreame_control.control.native_map.map_camera", return_value=CAMERA
    ):
        stop = async_subscribe_native(hass, "e", coordinator, {}, lambda _p: None)
        await hass.async_block_till_done(wait_background_tasks=True)
        stop()
    assert not polls


async def test_without_map_camera_subscription_is_refused(hass, hass_ws_client):
    from custom_components.dreame_control.control import websocket_api as ws

    coordinator, _map_data, listeners = _coordinator()
    ws.async_setup_websocket(hass)
    client = await hass_ws_client(hass)
    with patch.object(ws, "get_coordinator", return_value=coordinator):
        await client.send_json({"id": 1, "type": "dreame_control/map/native/subscribe", "entry_id": "e"})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"
    assert not listeners
    with pytest.raises(NoMapCamera):
        async_subscribe_native(hass, "e", coordinator, {}, lambda _p: None)


async def test_failed_render_is_retried_later_without_any_update(hass):
    # Robot à la base, carte figée (plus aucune mise à jour) : un rendu raté est réessayé
    # après un délai qui double à chaque échec, sans laisser l'interface sans image.
    from datetime import timedelta

    from homeassistant.util import dt as dt_util
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

    coordinator, _map_data, _listeners = _coordinator()
    attempts = []
    clock = [1000.0]
    start = dt_util.utcnow()

    def build(self, device, data):
        self._rendered_at = clock[0]
        attempts.append(clock[0])
        if len(attempts) <= 2:
            self._failed = True
            return None
        return '{"image":"ok"}'

    async def at(seconds: float) -> None:
        clock[0] = 1000.0 + seconds
        async_fire_time_changed(hass, start + timedelta(seconds=seconds))
        await hass.async_block_till_done()

    module = "custom_components.dreame_control.control.native_map"
    step = NativeStream.MIN_INTERVAL
    got = []
    with patch.object(NativeStream, "_build", build), patch(f"{module}.map_camera", return_value=CAMERA), patch(
        f"{module}._monotonic", side_effect=lambda: clock[0]
    ):
        stop = async_subscribe_native(hass, "e", coordinator, {}, got.append)
        await hass.async_block_till_done()
        await at(step + 1)
        assert len(attempts) == 1  # délai doublé : pas encore
        await at(2 * step + 1)
        assert len(attempts) == 2  # deuxième échec : prochain essai 4 × plus tard
        await at(2 * step + 1 + 3 * step)
        assert len(attempts) == 2
        await at(2 * step + 1 + 4 * step + 1)
        stop()
    assert len(attempts) == 3
    assert got == ['{"image":"ok"}']


def test_render_failure_is_flagged_for_retry():
    stream = NativeStream.__new__(NativeStream)
    stream._renderer = None
    stream._make_renderer = lambda: native_renderer({}, DEVICE, CAMERA)
    stream._hidden = []
    stream._failed = False
    stream._traced = False
    with patch.object(DreameVacuumMapRenderer, "render_objects", side_effect=RuntimeError("boom")):
        assert stream._build(DEVICE, _map((0, 0))) is None
    assert stream._failed
    # Autre erreur (carte modifiée pendant la copie) : même chemin de nouvel essai.
    stream._failed = False
    broken = SimpleNamespace(**{**vars(DEVICE), "get_map_for_render": lambda m: 1 / 0})
    assert stream._build(broken, _map((0, 0), 2)) is None
    assert stream._failed and stream._traced


def test_too_small_map_is_not_a_failure():
    renderer = native_renderer({}, DEVICE, CAMERA)
    tiny = _map((0, 0))
    tiny.dimensions = MapImageDimensions(0, 0, 1, 1, 50)
    assert build_native(renderer, DEVICE, tiny) is None


async def test_renders_at_most_every_few_seconds_unless_status_changes(hass):
    # Nettoyage : nouvelle image de carte toutes les ~2,5 s ; l'image native n'est recalculée
    # qu'au plus toutes les MIN_INTERVAL s (la dernière mise à jour n'est pas perdue), mais
    # tout de suite si l'état du robot change.
    from datetime import timedelta

    from homeassistant.util import dt as dt_util
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

    coordinator, map_data, listeners = _coordinator()
    renders = []
    clock = [1000.0]

    def build(self, device, data):
        self._rendered_at = clock[0]
        renders.append((data.frame_id, device.status.robot_status))
        return '{"image":"%d"}' % len(renders)

    module = "custom_components.dreame_control.control.native_map"
    with patch.object(NativeStream, "_build", build), patch(f"{module}.map_camera", return_value=CAMERA), patch(
        f"{module}._monotonic", side_effect=lambda: clock[0]
    ):
        stop = async_subscribe_native(hass, "e", coordinator, {}, lambda _p: None)
        await hass.async_block_till_done()
        for frame in (2, 3):
            clock[0] += 2
            map_data.frame_id = frame
            listeners[0]()
            await hass.async_block_till_done()
        assert renders == [(1, 0)]
        clock[0] += 2
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=NativeStream.MIN_INTERVAL + 1))
        await hass.async_block_till_done()
        assert renders == [(1, 0), (3, 0)]
        # Robot qui part ou rentre : rendu immédiat.
        coordinator.device.status.robot_status = 1
        map_data.frame_id = 4
        listeners[0]()
        await hass.async_block_till_done()
        assert renders[-1] == (4, 1)
        stop()


async def test_newcomer_never_gets_an_older_image_after_a_newer_one(hass):
    coordinator, _map_data, _listeners = _coordinator()
    a, b = [], []
    with patch.object(NativeStream, "_build", lambda *_: '{"image":"old"}'), patch(
        "custom_components.dreame_control.control.native_map.map_camera", return_value=CAMERA
    ):
        stop_a = async_subscribe_native(hass, "e", coordinator, {}, a.append)
        await hass.async_block_till_done()
        stop_b = async_subscribe_native(hass, "e", coordinator, {}, b.append)
        # Image plus récente livrée avant l'envoi différé au nouveau venu.
        hass.data[DATA_MAP_STREAMS][("e", "native")]._deliver('{"image":"new"}')
        await hass.async_block_till_done()
        stop_a()
        stop_b()
    assert b == ['{"image":"new"}']


# --- Caméra de carte, flux sans image, minuterie ---------------------------------------


async def test_map_camera_found_by_its_unique_id(hass):
    """Caméra de la carte en direct retrouvée par son identifiant unique ; composant caméra
    absent ou entité inconnue : NoMapCamera."""
    from homeassistant.helpers import entity_registry as er

    from custom_components.dreame_control.const import DOMAIN
    from custom_components.dreame_control.control.native_map import map_camera

    device = SimpleNamespace(mac="aa:bb")
    with pytest.raises(NoMapCamera):
        map_camera(hass, device)
    er.async_get(hass).async_get_or_create("camera", DOMAIN, "aa:bb_map_map", suggested_object_id="robot_map")
    with pytest.raises(NoMapCamera):
        map_camera(hass, device)
    camera = object()
    hass.data["camera"] = SimpleNamespace(get_entity=lambda entity_id: camera if entity_id == "camera.robot_map" else None)
    assert map_camera(hass, device) is camera
    with pytest.raises(NoMapCamera):
        map_camera(hass, SimpleNamespace(mac="cc:dd"))


async def test_newcomer_forces_a_render_while_nothing_was_sent(hass):
    """Rien encore envoyé (premier rendu vide) : un nouveau venu provoque un rendu tout de
    suite, sans attendre le délai minimal."""
    coordinator, _map_data, _listeners = _coordinator()
    renders = []

    def build(self, device, data):
        renders.append(data.frame_id)
        return None if len(renders) == 1 else '{"image":"ok"}'

    a, b = [], []
    with patch.object(NativeStream, "_build", build), patch(
        "custom_components.dreame_control.control.native_map.map_camera", return_value=CAMERA
    ):
        stop_a = async_subscribe_native(hass, "e", coordinator, {}, a.append)
        await hass.async_block_till_done()
        assert renders == [1] and a == []
        stop_b = async_subscribe_native(hass, "e", coordinator, {}, b.append)
        await hass.async_block_till_done()
        stop_a()
        stop_b()
    assert renders == [1, 1]
    assert a == b == ['{"image":"ok"}']


async def test_no_render_without_clients_or_map(hass):
    """Pas d'abonné ou carte pas encore reçue : aucun rendu ; la carte arrivée, rendu."""
    coordinator, map_data, listeners = _coordinator()
    reads = []
    current = {"map": None}

    def get_map(index):
        reads.append(index)
        return current["map"]

    coordinator.device.get_map = get_map
    renders = []

    def build(self, device, data):
        renders.append(data.frame_id)
        return '{"image":"ok"}'

    stream = NativeStream(hass, coordinator, lambda: None, [], lambda _s: None)
    stream._on_update()
    assert reads == []
    got = []
    with patch.object(NativeStream, "_build", build), patch(
        "custom_components.dreame_control.control.native_map.map_camera", return_value=CAMERA
    ):
        stop = async_subscribe_native(hass, "e", coordinator, {}, got.append)
        await hass.async_block_till_done()
        assert renders == [] and reads
        current["map"] = map_data
        listeners[0]()
        await hass.async_block_till_done()
        stop()
    assert renders == [1]
    assert got == ['{"image":"ok"}']


async def test_pending_timer_cancelled_on_stop(hass):
    """Rendu différé en attente puis désabonnement : la minuterie est annulée (aucun rendu
    pour un flux fermé)."""
    from datetime import timedelta

    from homeassistant.util import dt as dt_util
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

    coordinator, map_data, listeners = _coordinator()
    renders = []
    clock = [1000.0]

    def build(self, device, data):
        self._rendered_at = clock[0]
        renders.append(data.frame_id)
        return '{"image":"%d"}' % len(renders)

    module = "custom_components.dreame_control.control.native_map"
    with patch.object(NativeStream, "_build", build), patch(f"{module}.map_camera", return_value=CAMERA), patch(
        f"{module}._monotonic", side_effect=lambda: clock[0]
    ):
        stop = async_subscribe_native(hass, "e", coordinator, {}, lambda _p: None)
        await hass.async_block_till_done()
        stream = hass.data[DATA_MAP_STREAMS][("e", "native")]
        clock[0] += 1
        map_data.frame_id = 2
        listeners[0]()
        assert stream._timer is not None
        stop()
        assert stream._timer is None
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=NativeStream.MIN_INTERVAL + 1))
        await hass.async_block_till_done()
    assert renders == [1]


def test_repeated_render_errors_logged_with_traceback_once(caplog):
    """Échecs inattendus répétés : une seule trace complète par série d'échecs."""
    stream = NativeStream.__new__(NativeStream)
    stream._renderer = None
    stream._make_renderer = lambda: native_renderer({}, DEVICE, CAMERA)
    stream._hidden = []
    stream._failed = False
    stream._traced = False
    broken = SimpleNamespace(**{**vars(DEVICE), "get_map_for_render": lambda m: 1 / 0})
    for frame in (1, 2, 3):
        assert stream._build(broken, _map((0, 0), frame)) is None
    errors = [r for r in caplog.records if r.levelname == "ERROR"]
    assert len(errors) == 1
    assert "échec de l'image native" in errors[0].getMessage()


def test_saved_map_ignores_robot_and_station_status():
    """Carte enregistrée : le moteur la dessine sans robot ni base (états remis à 0) ; une
    copie identique n'est donc pas redessinée même si le robot a changé d'état."""
    device = SimpleNamespace(**{**vars(DEVICE), "status": SimpleNamespace(robot_status=5, station_status=3)})
    renderer = native_renderer({}, device, CAMERA)
    saved = _map((0, 0))
    saved.saved_map = True
    assert build_native(renderer, device, saved) is not None
    copy = _map((0, 0))
    copy.saved_map = True
    with patch.object(DreameVacuumMapRenderer, "render_map", wraps=renderer.render_map) as render:
        assert build_native(renderer, device, copy) is None
    assert render.call_count == 0
