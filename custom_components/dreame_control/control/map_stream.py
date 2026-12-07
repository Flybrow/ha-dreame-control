"""Diffusion de la carte en temps réel vers les clients WebSocket.

Un flux par (appareil, carte, jeu d'icônes), partagé par tous les clients qui
regardent la même carte : elle n'est calculée qu'une fois par changement, puis
envoyée à chacun. Tant qu'un client regarde la carte en direct, elle est
redemandée régulièrement au robot pour rester « live ».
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
from .const import DATA_MAP_STREAMS, MAP_KEEPALIVE

Send = Callable[[str], None]
# Événement demandant au client de se réabonner (même format que dans websocket_api).
RELOAD = '{"reload":true}'


class _Client:
    """Un abonné : sa fonction d'envoi."""

    __slots__ = ("send",)

    def __init__(self, send: Send) -> None:
        self.send = send


@callback
def async_subscribe(
    hass: HomeAssistant, entry_id: str, coordinator, map_index: int, icon_set: int, send: Send
) -> CALLBACK_TYPE:
    """Abonne un client à la carte ; renvoie la fonction de désabonnement."""
    return async_join_stream(
        hass,
        (entry_id, map_index, icon_set),
        coordinator,
        lambda on_empty: MapStream(hass, coordinator, map_index, icon_set, on_empty),
        send,
    )


@callback
def async_join_stream(
    hass: HomeAssistant, key: tuple, coordinator, factory: Callable[[Callable], MapStream], send: Send
) -> CALLBACK_TYPE:
    """Abonne un client au flux partagé `key` (créé par `factory` au premier client)."""
    streams: dict[tuple, MapStream] = hass.data.setdefault(DATA_MAP_STREAMS, {})
    stream = streams.get(key)
    if stream is None or stream.coordinator is not coordinator:
        if stream is not None:
            # Flux d'un ancien coordinateur (appareil rechargé) : ses clients se réabonnent.
            stream.stop(reload=True)
        stream = factory(lambda s: streams.pop(key) if streams.get(key) is s else None)
        streams[key] = stream
    return stream.add(send)


class MapStream:
    # Tant qu'un client regarde la carte en direct, elle est redemandée au robot.
    keepalive = True

    def __init__(self, hass: HomeAssistant, coordinator, map_index: int, icon_set: int, on_empty: Callable[[MapStream], Any]) -> None:
        self._hass = hass
        self.coordinator = coordinator
        self._map_index = map_index
        self._icon_set = icon_set
        self._on_empty = on_empty
        self._clients: list[_Client] = []
        self._signature: tuple | None = None
        # Signature du dernier rendu raté : trace complète une seule fois par carte.
        self._failed_signature: tuple | None = None
        self._rendering = False
        self._pending = False
        self._unsubs: list[CALLBACK_TYPE] = []

    @property
    def _device(self):
        return self.coordinator.device

    @callback
    def add(self, send: Send) -> CALLBACK_TYPE:
        client = _Client(send)
        self._clients.append(client)
        try:
            if len(self._clients) == 1:
                self._start()
            else:
                self._greet(client)
        except Exception:
            # Abonnement raté : pas de client fantôme ni d'écouteur oublié.
            self._clients.remove(client)
            if not self._clients:
                self.stop()
            raise

        @callback
        def remove() -> None:
            if client in self._clients:
                self._clients.remove(client)
                if not self._clients:
                    self.stop()

        return remove

    @callback
    def _greet(self, client: _Client) -> None:
        """Nouveau venu sur un flux déjà ouvert : il doit recevoir la carte tout de suite."""
        self._signature = None
        self._on_update()

    @callback
    def _start(self) -> None:
        self._unsubs.append(self.coordinator.async_add_listener(self._on_update))
        if self._map_index == 0 and self.keepalive:
            self._unsubs.append(
                async_track_time_interval(self._hass, self._keepalive, timedelta(seconds=MAP_KEEPALIVE))
            )
            self._keepalive()
        self._on_update()

    @callback
    def stop(self, reload: bool = False) -> None:
        clients, self._clients = self._clients, []
        if reload:
            for client in clients:
                client.send(RELOAD)
        while self._unsubs:
            self._unsubs.pop()()
        self._on_empty(self)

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
        if not self._clients:
            return
        map_data = self._map_data()
        if map_data is None:
            return
        signature = self._signature_of(map_data)
        if signature == self._signature:
            return
        self._signature = signature
        if self._rendering:
            self._pending = True
            return
        self._hass.async_create_task(self._render())

    def _signature_of(self, map_data) -> tuple:
        """Ce qui, en changeant, demande un nouveau rendu."""
        robot = map_data.robot_position
        return (
            map_data.map_id,
            map_data.frame_id,
            map_data.last_updated,
            (robot.x, robot.y, robot.a) if robot else None,
            self._device.status.robot_status,
        )

    @callback
    def _deliver(self, payload: str | None) -> None:
        """Envoie le rendu à tous les clients."""
        for client in list(self._clients):
            client.send(payload)

    async def _render(self) -> None:
        # hass.async_create_task démarre la tâche immédiatement : ce drapeau est posé avant
        # qu'un second abonné du même tour de boucle n'appelle _on_update (vérifié par test).
        self._rendering = True
        try:
            while self._clients:
                self._pending = False
                device = self._device
                map_data = self._map_data()
                if device is None or map_data is None:
                    # Rien de rendu : la prochaine mise à jour, même identique, doit l'être.
                    self._signature = None
                    return
                payload = await self._hass.async_add_executor_job(self._build, device, map_data)
                self._deliver(payload)
                self._failed_signature = None
                if not self._pending:
                    return
        except Exception:  # noqa: BLE001 - un échec de rendu ne doit pas couper l'abonnement
            # Trace complète au premier échec seulement (un échec durable se répéterait à
            # chaque mise à jour, la signature étant oubliée pour réessayer).
            if self._failed_signature != self._signature:
                LOGGER.exception("Dreame Control : échec de génération de la carte")
            else:
                LOGGER.debug("Dreame Control : échec de génération de la carte (répété)", exc_info=True)
            self._failed_signature = self._signature
            # Échec passager (carte modifiée pendant la lecture) : sans cela, la carte figée
            # du robot à la base ne serait plus jamais envoyée (mises à jour identiques).
            self._signature = None
        finally:
            self._rendering = False

    def _build(self, device, map_data) -> str:
        # Sans les icônes de la carte (resources) : l'interface ne s'en sert pas, et elles
        # pèsent lourd à chaque nouvel abonné.
        return build_payload(
            device,
            device.get_map_for_render(map_data),
            self._icon_set,
            False,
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
