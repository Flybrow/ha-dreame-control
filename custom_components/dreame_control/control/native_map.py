"""Carte native sans robot ni trajet, pour l'animation du robot par l'interface.

L'image de la caméra de carte contient le robot et son trajet : ils n'y bougent qu'à
chaque nouvelle image (toutes les ~2,5 s), par sauts. Ce flux rend la même image (mêmes
réglages que la caméra : couleurs, icônes, objets masqués, noms traduits) mais sans
robot ni trajet ; l'interface les dessine par-dessus et anime le robot. Cette image ne
change presque plus pendant un nettoyage : elle n'est envoyée que si elle a changé.
"""

from __future__ import annotations

import base64
import json
import math
import time
from collections.abc import Callable
from types import SimpleNamespace
from typing import Any

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_call_later

from ..const import (
    CONF_COLOR_SCHEME,
    CONF_HIDDEN_MAP_OBJECTS,
    CONF_ICON_SET,
    CONF_LOW_RESOLUTION,
    CONF_SQUARE,
    DOMAIN,
    LOGGER,
)
from ..dreame.map import DreameVacuumMapRenderer
from .map_stream import MapStream, Send, _Client, async_join_stream

# Dessinés par l'interface (robot animé, trajet qui le suit).
HIDDEN_BY_INTERFACE = ("robot", "path")


def _monotonic() -> float:
    """Horloge de l'espacement des rendus (remplaçable dans les tests sans toucher à celle de HA)."""
    return time.monotonic()


class NoMapCamera(Exception):
    """Pas de caméra de carte pour cet appareil (désactivée ou carte non prise en charge)."""


class RenderFailed(Exception):
    """Le moteur de rendu a échoué (il l'a journalisé et renvoyé son image précédente)."""


def map_camera(hass: HomeAssistant, device) -> Any:
    """Entité caméra de la carte en direct (celle des notifications), sinon NoMapCamera."""
    entity_id = er.async_get(hass).async_get_entity_id("camera", DOMAIN, f"{device.mac}_map_map")
    component = hass.data.get("camera")
    camera = component.get_entity(entity_id) if entity_id and component else None
    if camera is None:
        raise NoMapCamera
    return camera


def hidden_by_user(options: dict) -> list[str]:
    """Robot ou trajet masqués dans les options : l'interface ne les dessine pas non plus."""
    hidden = options.get(CONF_HIDDEN_MAP_OBJECTS) or []
    return [key for key in HIDDEN_BY_INTERFACE if key in hidden]


def native_renderer(options: dict, device, camera) -> DreameVacuumMapRenderer:
    """Moteur de rendu réglé comme celui de la caméra, robot et trajet en moins."""
    hidden = list(options.get(CONF_HIDDEN_MAP_OBJECTS) or [])
    hidden += [key for key in HIDDEN_BY_INTERFACE if key not in hidden]
    return DreameVacuumMapRenderer(
        options.get(CONF_COLOR_SCHEME),
        options.get(CONF_ICON_SET),
        hidden,
        device.capability.robot_type,
        options.get(CONF_LOW_RESOLUTION, False),
        options.get(CONF_SQUARE, False),
        segment_names=camera._segment_names,
        locale=camera._locale,
        imperial=camera._imperial,
    )


@callback
def async_subscribe_native(
    hass: HomeAssistant, entry_id: str, coordinator, options: dict, send: Send
) -> CALLBACK_TYPE:
    """Abonne un client à la carte native ; NoMapCamera si l'appareil n'en a pas."""
    camera = map_camera(hass, coordinator.device)

    def factory(on_empty: Callable) -> NativeStream:
        # Noms traduits lus ici (boucle d'événements) ; moteur créé au premier rendu, dans
        # l'exécuteur (il décode ses icônes).
        labels = SimpleNamespace(
            _segment_names=camera._segment_names, _locale=camera._locale, _imperial=camera._imperial
        )
        device = coordinator.device
        return NativeStream(
            hass, coordinator, lambda: native_renderer(options, device, labels), hidden_by_user(options), on_empty
        )

    return async_join_stream(hass, (entry_id, "native"), coordinator, factory, send)


class NativeStream(MapStream):
    """Image native de la carte en direct, envoyée seulement quand elle change.

    Pendant un nettoyage, la carte change toutes les ~2,5 s (surtout le robot et le trajet,
    absents de cette image) : elle n'est recalculée qu'au plus toutes les MIN_INTERVAL
    secondes, sauf changement de carte ou d'état du robot / de la base (immédiat). Après un
    rendu raté, le délai double à chaque échec (jusqu'à MAX_INTERVAL).
    """

    # Le flux de la carte (ouvert en même temps par l'interface) fait déjà rafraîchir la carte.
    keepalive = False
    MIN_INTERVAL = 5.0
    MAX_INTERVAL = 300.0

    def __init__(
        self,
        hass: HomeAssistant,
        coordinator,
        make_renderer: Callable[[], DreameVacuumMapRenderer],
        hidden: list[str],
        on_empty: Callable,
    ) -> None:
        super().__init__(hass, coordinator, 0, 0, on_empty)
        self._make_renderer = make_renderer
        self._renderer: DreameVacuumMapRenderer | None = None
        self._hidden = hidden
        self._sent: str | None = None
        # Carte et états du dernier rendu demandé ; date (monotone) du dernier rendu.
        self._key: tuple | None = None
        self._rendered_at = -math.inf
        self._interval = self.MIN_INTERVAL
        self._force = False
        self._failed = False
        # Trace complète journalisée une seule fois par série d'échecs inattendus.
        self._traced = False
        self._timer: CALLBACK_TYPE | None = None

    @callback
    def _greet(self, client: _Client) -> None:
        # Image déjà connue : envoyée au nouveau venu seul, sans nouveau rendu, après la
        # réponse à son abonnement (et seulement si aucune plus récente n'est partie entre-temps).
        sent = self._sent
        if sent is not None:
            self._hass.loop.call_soon(
                lambda: client.send(sent) if self._sent is sent and client in self._clients else None
            )
        else:
            self._force = True
            super()._greet(client)

    @callback
    def _on_update(self) -> None:
        if not self._clients:
            return
        map_data = self._map_data()
        if map_data is None:
            return
        status = self._device.status
        key = (map_data.map_id, status.robot_status, status.station_status)
        wait = self._rendered_at + self._interval - _monotonic()
        if key == self._key and wait > 0 and not self._force:
            # Rendu récent : le prochain attend la fin du délai (mise à jour gardée pour lui).
            if self._timer is None:
                self._timer = async_call_later(self._hass, wait, self._on_timer)
            return
        self._force = False
        self._key = key
        super()._on_update()

    @callback
    def _on_timer(self, _now: Any) -> None:
        self._timer = None
        self._on_update()

    @callback
    def stop(self, reload: bool = False) -> None:
        if self._timer is not None:
            self._timer()
            self._timer = None
        super().stop(reload)

    def _signature_of(self, map_data) -> tuple:
        # Position du robot exclue : elle n'est pas sur cette image.
        status = self._device.status
        return (map_data.map_id, map_data.frame_id, map_data.last_updated, status.robot_status, status.station_status)

    @callback
    def _deliver(self, payload: str | None) -> None:
        if self._failed:
            # Rendu raté (le moteur l'a journalisé) : nouvel essai plus tard, même sans
            # nouvelle mise à jour (robot à la base, carte figée).
            self._failed = False
            self._signature = None
            self._interval = min(self._interval * 2, self.MAX_INTERVAL)
            if self._timer is None and self._clients:
                self._timer = async_call_later(self._hass, self._interval, self._on_timer)
            return
        self._interval = self.MIN_INTERVAL
        self._traced = False
        # Rien de nouveau (même image) ou rien à montrer : l'interface garde ce qu'elle a.
        if payload is None or payload == self._sent:
            return
        self._sent = payload
        super()._deliver(payload)

    def _build(self, device, map_data) -> str | None:
        self._rendered_at = _monotonic()
        try:
            if self._renderer is None:
                self._renderer = self._make_renderer()
            return build_native(self._renderer, device, map_data, self._hidden)
        except RenderFailed:
            # Déjà journalisé par le moteur de rendu.
            LOGGER.debug("Dreame Control : image native non rendue, nouvel essai plus tard")
        except Exception:  # noqa: BLE001 - carte modifiée pendant la lecture… : nouvel essai
            if not self._traced:
                self._traced = True
                LOGGER.exception("Dreame Control : échec de l'image native, nouvel essai plus tard")
            else:
                LOGGER.debug("Dreame Control : échec de l'image native (répété)", exc_info=True)
        self._failed = True
        return None


def _skips_render(renderer: DreameVacuumMapRenderer, map_data, robot_status, station_status) -> bool:
    """Le moteur renverra son image en cache sans redessiner (même test que render_map)."""
    cached = renderer._map_data
    if map_data.saved_map:
        robot_status = station_status = 0
    return bool(
        renderer._cache
        and cached is not None
        and renderer._image is not None
        and cached.dimensions == map_data.dimensions
        and cached.map_id == map_data.map_id
        and cached.saved_map_status == map_data.saved_map_status
        and cached == map_data
        and renderer._robot_status == robot_status
        and renderer._station_status == station_status
        and cached.segments == map_data.segments
        and cached.frame_id == map_data.frame_id
    )


def build_native(renderer: DreameVacuumMapRenderer, device, map_data, hidden: list[str] = ()) -> str | None:
    """Image PNG (base64) + calage + carte d'origine + objets que l'interface ne dessine pas
    non plus, sérialisés (exécuteur).

    None si la carte est vide ou si le moteur renvoie son image en cache (déjà envoyée).
    RenderFailed si le rendu a échoué : le moteur renvoie alors son image précédente, avec un
    calage qui peut ne plus lui correspondre.
    """
    if map_data is None or map_data.empty_map:
        return None
    render_data = device.get_map_for_render(map_data)
    # Carte vide ou de moins de 2 cases : le moteur renverrait son image par défaut.
    if (
        render_data is None
        or render_data.empty_map
        or render_data.dimensions.width * render_data.dimensions.height < 2
    ):
        return None
    robot_status, station_status = device.status.robot_status, device.status.station_status
    if _skips_render(renderer, render_data, robot_status, station_status):
        return None
    image = renderer.render_map(render_data, robot_status, station_status)
    # Rendu réussi : le moteur garde en cache la carte rendue, celle demandée.
    calibration = renderer.calibration_points
    if renderer._map_data is not render_data or not image or not calibration:
        raise RenderFailed
    return json.dumps(
        {
            "image": base64.b64encode(image).decode("ascii"),
            "calibration": calibration,
            "map_id": render_data.map_id,
            "hidden": list(hidden),
        }
    )
