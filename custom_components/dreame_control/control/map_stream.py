"""Diffusion de la carte en temps réel vers un client WebSocket.

Chaque abonnement écoute le coordinateur et envoie les données de carte
(format compact du backend) dès qu'elles changent. Tant qu'un client est
abonné, la carte est redemandée régulièrement pour rester « live ».
"""

from __future__ import annotations

import json
from collections.abc import Callable
from datetime import timedelta
from typing import Any

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_interval

from ..const import LOGGER
from ..dreame.map import DreameVacuumMapRenderer
from .const import MAP_KEEPALIVE


class MapStream:
    def __init__(
        self,
        hass: HomeAssistant,
        coordinator,
        map_index: int,
        icon_set: int,
        send: Callable[[str], None],
    ) -> None:
        self._hass = hass
        self._coordinator = coordinator
        self._map_index = map_index
        self._icon_set = icon_set
        self._send = send
        self._signature: tuple | None = None
        self._rendering = False
        self._pending = False
        self._resources_sent = False
        self._stopped = False
        self._unsubs: list[CALLBACK_TYPE] = []

    @property
    def _device(self):
        return self._coordinator.device

    @callback
    def start(self) -> None:
        self._unsubs.append(self._coordinator.async_add_listener(self._on_update))
        if self._map_index == 0:
            self._unsubs.append(
                async_track_time_interval(self._hass, self._keepalive, timedelta(seconds=MAP_KEEPALIVE))
            )
            self._keepalive()
        self._on_update()

    @callback
    def stop(self) -> None:
        self._stopped = True
        while self._unsubs:
            self._unsubs.pop()()

    @callback
    def _keepalive(self, *_: Any) -> None:
        device = self._device
        if device is not None:
            self._hass.async_create_background_task(self._update_map(device), "dreame_control_map_keepalive")

    async def _update_map(self, device) -> None:
        try:
            await self._hass.async_add_executor_job(device.update_map)
        except Exception as err:  # noqa: BLE001 - le robot répondra au prochain essai
            LOGGER.debug("Dreame Control : carte non rafraîchie : %s", err)

    def _map_data(self):
        device = self._device
        return device.get_map(self._map_index) if device else None

    @callback
    def _on_update(self) -> None:
        if self._stopped:
            return
        map_data = self._map_data()
        if map_data is None:
            return
        robot = map_data.robot_position
        signature = (
            map_data.map_id,
            map_data.frame_id,
            map_data.last_updated,
            (robot.x, robot.y, robot.a) if robot else None,
            self._device.status.robot_status,
        )
        if signature == self._signature:
            return
        self._signature = signature
        if self._rendering:
            self._pending = True
            return
        self._hass.async_create_task(self._render())

    async def _render(self) -> None:
        self._rendering = True
        try:
            while True:
                self._pending = False
                device = self._device
                map_data = self._map_data()
                if self._stopped or device is None or map_data is None:
                    return
                include_resources = not self._resources_sent
                payload = await self._hass.async_add_executor_job(
                    self._build, device, map_data, include_resources
                )
                if self._stopped:
                    return
                self._resources_sent = True
                self._send(payload)
                if not self._pending:
                    return
        except Exception:  # noqa: BLE001 - un échec de rendu ne doit pas couper l'abonnement
            LOGGER.exception("Dreame Control : échec de génération de la carte")
        finally:
            self._rendering = False

    def _build(self, device, map_data, include_resources: bool) -> str:
        return build_payload(
            device,
            device.get_map_for_render(map_data),
            self._icon_set,
            include_resources,
            device.status.robot_status,
            device.status.station_status,
        )


def build_payload(device, map_data, icon_set: int, include_resources=False, robot_status=0, station_status=0) -> str:
    """Carte au format compact + noms des pièces, déjà sérialisés (exécuteur)."""
    data = DreameVacuumMapRenderer.get_data(
        map_data, device.capability, icon_set, include_resources, robot_status, station_status
    )
    names = {str(k): v.name for k, v in (map_data.segments or {}).items()} if map_data else {}
    return '{"map":%s,"names":%s}' % (data, json.dumps(names, ensure_ascii=False))
