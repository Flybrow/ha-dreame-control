"""Commandes WebSocket des programmations."""

from __future__ import annotations

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .schedules import ScheduleManager, get_schedules


def register(hass: HomeAssistant) -> None:
    for handler in (ws_list, ws_save, ws_delete, ws_run):
        websocket_api.async_register_command(hass, handler)


def _manager(hass: HomeAssistant, connection, msg) -> ScheduleManager | None:
    manager = get_schedules(hass).get(msg["entry_id"])
    if manager is None:
        connection.send_error(msg["id"], "not_found", "Unknown device")
    return manager


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/schedules/list", vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_list(hass, connection, msg) -> None:
    if manager := _manager(hass, connection, msg):
        connection.send_result(msg["id"], manager.items)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/schedules/save",
        vol.Required("entry_id"): str,
        vol.Required("schedule"): dict,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_save(hass, connection, msg) -> None:
    if manager := _manager(hass, connection, msg):
        try:
            connection.send_result(msg["id"], await manager.async_save(msg["schedule"]))
        except vol.Invalid as err:
            connection.send_error(msg["id"], "invalid_format", str(err))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/schedules/delete",
        vol.Required("entry_id"): str,
        vol.Required("schedule_id"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_delete(hass, connection, msg) -> None:
    if manager := _manager(hass, connection, msg):
        await manager.async_delete(msg["schedule_id"])
        connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/schedules/run",
        vol.Required("entry_id"): str,
        vol.Required("schedule_id"): str,
    }
)
@websocket_api.async_response
async def ws_run(hass, connection, msg) -> None:
    if manager := _manager(hass, connection, msg):
        await manager.async_run(msg["schedule_id"])
        connection.send_result(msg["id"])
