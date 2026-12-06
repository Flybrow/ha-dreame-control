"""Commandes WebSocket utilisées par le panneau et la carte Lovelace."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from ..const import CONF_ICON_SET
from . import editor_api, schedules_api
from .devices import DeviceNotFound, describe_devices, get_coordinator
from .map_stream import MapStream

ERR_NOT_FOUND = "not_found"


@callback
def async_setup_websocket(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_devices)
    websocket_api.async_register_command(hass, ws_subscribe_map)
    editor_api.register(hass)
    schedules_api.register(hass)


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/devices"})
@callback
def ws_devices(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_result(msg["id"], describe_devices(hass))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/map/subscribe",
        vol.Required("entry_id"): str,
        vol.Optional("map_index", default=0): vol.All(int, vol.Range(min=0)),
    }
)
@callback
def ws_subscribe_map(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    try:
        coordinator = get_coordinator(hass, msg["entry_id"])
    except DeviceNotFound:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Unknown device")
        return

    msg_id = msg["id"]
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    icon_set = entry.options.get(CONF_ICON_SET, 0) if entry else 0

    @callback
    def send(payload: str) -> None:
        # Message déjà sérialisé : on évite de redécoder la carte.
        connection.send_message('{"id":%d,"type":"event","event":%s}' % (msg_id, payload))

    stream = MapStream(hass, coordinator, msg["map_index"], icon_set, send)
    connection.subscriptions[msg_id] = stream.stop
    connection.send_result(msg_id)
    stream.start()
