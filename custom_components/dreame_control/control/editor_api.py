"""Commandes WebSocket de l'éditeur de carte.

- Zones et murs : instantané de l'état actuel dans l'historique, puis envoi.
- Pièces (fusion, division) : sauvegarde de la carte par le robot quand le
  modèle le permet ; le robot garde aussi ses propres cartes de récupération.
"""

from __future__ import annotations

import asyncio
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from ..const import LOGGER
from ..dreame.types import DreameVacuumMapBackupStatus
from .devices import DeviceNotFound, get_coordinator
from .history import Restrictions, current_restrictions, get_history

RECT = vol.All([vol.Coerce(int)], vol.Length(min=4, max=4))
RESTRICTIONS = {
    vol.Required("walls"): [RECT],
    vol.Required("zones"): [RECT],
    vol.Required("no_mops"): [RECT],
}


# Attente de la fin de la sauvegarde de carte par le robot (s).
BACKUP_TIMEOUT = 90


class BackupFailed(Exception):
    """Le robot n'a pas pu sauvegarder sa carte : modification annulée."""


def register(hass: HomeAssistant) -> None:
    for handler in (ws_save_restrictions, ws_history_list, ws_history_restore, ws_rooms_edit):
        websocket_api.async_register_command(hass, handler)


async def _apply(hass: HomeAssistant, entry_id: str, data: Restrictions, reason: str) -> None:
    """Sauvegarde l'état actuel puis envoie le nouvel état au robot."""
    device = get_coordinator(hass, entry_id).device
    previous = current_restrictions(device)
    if previous is not None:
        map_data = device.status.current_map
        await get_history(hass, entry_id).async_add(map_data.map_id if map_data else None, previous, reason)
    await hass.async_add_executor_job(
        device.set_restricted_zone, data["walls"], data["zones"], data["no_mops"]
    )


async def _backup(hass: HomeAssistant, device, map_id) -> None:
    """Sauvegarde de la carte par le robot, attendue jusqu'au bout."""
    try:
        await hass.async_add_executor_job(device.backup_map, map_id)
    except Exception as err:  # noqa: BLE001 - motif transmis à l'interface
        raise BackupFailed(str(err) or type(err).__name__) from err
    running = DreameVacuumMapBackupStatus.RUNNING.value
    loop = asyncio.get_running_loop()
    deadline = loop.time() + BACKUP_TIMEOUT
    while device.status.map_backup_status == running:
        if loop.time() > deadline:
            raise BackupFailed("Map backup is taking too long")
        await asyncio.sleep(1)
    if device.status.map_backup_status == DreameVacuumMapBackupStatus.FAIL.value:
        raise BackupFailed("The robot could not back up its map")


def _guard(handler):
    """Erreurs remontées au client sous une forme lisible."""

    async def wrapper(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        try:
            await handler(hass, connection, msg)
        except DeviceNotFound:
            connection.send_error(msg["id"], "not_found", "Unknown device")
        except BackupFailed as err:
            connection.send_error(msg["id"], "backup_failed", str(err) or "Map backup failed")
        except Exception as err:  # noqa: BLE001 - message transmis à l'interface
            LOGGER.warning("Dreame Control : %s a échoué : %s", msg["type"], err)
            connection.send_error(msg["id"], "failed", str(err) or type(err).__name__)

    return wrapper


@websocket_api.websocket_command(
    {vol.Required("type"): "dreame_control/restrictions/save", vol.Required("entry_id"): str, **RESTRICTIONS}
)
@websocket_api.async_response
@_guard
async def ws_save_restrictions(hass, connection, msg) -> None:
    data = {k: msg[k] for k in ("walls", "zones", "no_mops")}
    await _apply(hass, msg["entry_id"], data, "edit")
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/history/list", vol.Required("entry_id"): str})
@websocket_api.async_response
@_guard
async def ws_history_list(hass, connection, msg) -> None:
    get_coordinator(hass, msg["entry_id"])
    connection.send_result(msg["id"], await get_history(hass, msg["entry_id"]).async_list())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/history/restore",
        vol.Required("entry_id"): str,
        vol.Required("snapshot_id"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_history_restore(hass, connection, msg) -> None:
    device = get_coordinator(hass, msg["entry_id"]).device
    snapshot = await get_history(hass, msg["entry_id"]).async_get(msg["snapshot_id"])
    if snapshot is None:
        connection.send_error(msg["id"], "not_found", "Unknown snapshot")
        return
    current = device.status.current_map
    if snapshot.get("map_id") is not None and current is not None and current.map_id != snapshot["map_id"]:
        # Les zones d'un étage ne doivent pas être écrites sur un autre.
        connection.send_error(msg["id"], "other_map", "This version belongs to another map: select that map first.")
        return
    await _apply(hass, msg["entry_id"], snapshot["data"], "restore")
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/rooms/edit",
        vol.Required("entry_id"): str,
        vol.Required("op"): vol.In(["merge", "split", "rename", "type"]),
        vol.Optional("segments"): [vol.Coerce(int)],
        vol.Optional("segment"): vol.Coerce(int),
        vol.Optional("line"): RECT,
        vol.Optional("name"): str,
        vol.Optional("room_type"): vol.Coerce(int),
        # Continuer même si la sauvegarde échoue (confirmé par l'utilisateur).
        vol.Optional("skip_backup", default=False): bool,
    }
)
@websocket_api.async_response
@_guard
async def ws_rooms_edit(hass, connection, msg) -> None:
    device = get_coordinator(hass, msg["entry_id"]).device
    op = msg["op"]
    required = {"merge": "segments", "split": "segment", "rename": "segment", "type": "segment"}[op]
    missing = [k for k in (required, *{"split": ["line"], "rename": ["name"], "type": ["room_type"]}.get(op, [])) if k not in msg]
    if missing or (op == "merge" and len(msg["segments"]) != 2):
        connection.send_error(msg["id"], "invalid_format", f"Missing or invalid: {', '.join(missing) or 'segments (2 rooms)'}")
        return
    map_data = device.status.current_map
    map_id = map_data.map_id if map_data else None

    # Les modifications de structure passent d'abord par une sauvegarde du robot.
    if op in ("merge", "split") and device.capability.backup_map and not msg["skip_backup"]:
        await _backup(hass, device, map_id)

    if op == "merge":
        await hass.async_add_executor_job(device.merge_segments, map_id, msg["segments"])
    elif op == "split":
        await hass.async_add_executor_job(device.split_segments, map_id, msg["segment"], msg["line"])
    elif op == "rename":
        await hass.async_add_executor_job(device.set_segment_name, msg["segment"], 0, msg["name"])
    elif op == "type":
        await hass.async_add_executor_job(
            device.set_segment_type, {msg["segment"]: msg["room_type"]}, map_id
        )
    connection.send_result(msg["id"])
