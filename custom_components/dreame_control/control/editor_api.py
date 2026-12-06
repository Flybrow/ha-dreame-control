"""Commandes WebSocket de l'éditeur de carte.

- Zones et murs : instantané de l'état actuel dans l'historique, puis envoi.
- Pièces (fusion, division) : sauvegarde de la carte par le robot quand le
  modèle le permet ; le robot garde aussi ses propres cartes de récupération.
- Robot hors ligne refusé, une modification à la fois, réponse du robot vérifiée
  (voir robot_ops).
"""

from __future__ import annotations

import functools
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from ..const import LOGGER
from .devices import DeviceNotFound, get_coordinator
from .history import Restrictions, current_restrictions, get_history
from .robot_ops import RobotError, backup_map, check_response, map_change

RECT = vol.All([vol.Coerce(int)], vol.Length(min=4, max=4))
RESTRICTIONS = {
    vol.Required("walls"): [RECT],
    vol.Required("zones"): [RECT],
    vol.Required("no_mops"): [RECT],
}


def register(hass: HomeAssistant) -> None:
    for handler in (ws_save_restrictions, ws_history_list, ws_history_restore, ws_history_import, ws_rooms_edit):
        websocket_api.async_register_command(hass, handler)


async def _apply(hass: HomeAssistant, entry_id: str, data: Restrictions, reason: str) -> None:
    """Sauvegarde l'état actuel puis envoie le nouvel état au robot."""
    device = get_coordinator(hass, entry_id).device
    async with map_change(hass, entry_id, device):
        previous = current_restrictions(device)
        if previous is not None:
            map_data = device.status.current_map
            await get_history(hass, entry_id).async_add(map_data.map_id if map_data else None, previous, reason)
        # Envoi asynchrone côté amont : pas de réponse à vérifier ici.
        await hass.async_add_executor_job(
            device.set_restricted_zone, data["walls"], data["zones"], data["no_mops"]
        )


def _guard(handler):
    """Erreurs remontées au client sous une forme lisible."""

    @functools.wraps(handler)
    async def wrapper(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        try:
            await handler(hass, connection, msg)
        except DeviceNotFound:
            connection.send_error(msg["id"], "not_found", "Unknown device")
        except RobotError as err:
            connection.send_error(msg["id"], err.code, str(err))
        except Exception as err:  # noqa: BLE001 - message transmis à l'interface
            LOGGER.warning("Dreame Control : %s a échoué : %s", msg["type"], err)
            connection.send_error(msg["id"], "failed", str(err) or type(err).__name__)

    return wrapper


def _current_map_id(device):
    current = device.status.current_map
    return current.map_id if current is not None else None


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/restrictions/save",
        vol.Required("entry_id"): str,
        # Carte sur laquelle l'utilisateur a dessiné (absent : anciennes interfaces).
        vol.Optional("map_id"): vol.Any(None, int),
        **RESTRICTIONS,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_save_restrictions(hass, connection, msg) -> None:
    device = get_coordinator(hass, msg["entry_id"]).device
    current = _current_map_id(device)
    if msg.get("map_id") is not None and current is not None and current != msg["map_id"]:
        # La carte a changé pendant l'édition : ne pas écrire ces zones sur un autre étage.
        connection.send_error(msg["id"], "other_map", "The map changed while editing: reload it and try again.")
        return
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
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_history_restore(hass, connection, msg) -> None:
    device = get_coordinator(hass, msg["entry_id"]).device
    snapshot = await get_history(hass, msg["entry_id"]).async_get(msg["snapshot_id"])
    if snapshot is None:
        connection.send_error(msg["id"], "not_found", "Unknown snapshot")
        return
    current = _current_map_id(device)
    if snapshot.get("map_id") is not None and current is not None and current != snapshot["map_id"]:
        # Les zones d'un étage ne doivent pas être écrites sur un autre.
        connection.send_error(msg["id"], "other_map", "This version belongs to another map: select that map first.")
        return
    await _apply(hass, msg["entry_id"], snapshot["data"], "restore")
    connection.send_result(msg["id"])


SNAPSHOT = vol.Schema(
    {
        vol.Required("id"): vol.All(str, vol.Match(r"^[0-9a-f]{1,32}$")),
        vol.Required("ts"): vol.Coerce(float),
        vol.Required("map_id"): vol.Any(None, int),
        vol.Required("reason"): vol.In(["edit", "restore"]),
        vol.Required("data"): RESTRICTIONS,
    },
    extra=vol.REMOVE_EXTRA,
)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/history/import",
        vol.Required("entry_id"): str,
        vol.Required("snapshots"): vol.All([SNAPSHOT], vol.Length(max=100)),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_history_import(hass, connection, msg) -> None:
    """Versions de zones d'un fichier de sauvegarde, ajoutées à l'historique du robot."""
    get_coordinator(hass, msg["entry_id"])
    added = await get_history(hass, msg["entry_id"]).async_import(msg["snapshots"])
    connection.send_result(msg["id"], {"added": added})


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
@websocket_api.require_admin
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
    async with map_change(hass, msg["entry_id"], device):
        map_data = device.status.current_map
        map_id = map_data.map_id if map_data else None

        # Les modifications de structure passent d'abord par une sauvegarde du robot.
        if op in ("merge", "split") and device.capability.backup_map and not msg["skip_backup"]:
            await backup_map(hass, device, map_id)

        # Fusion et division attendent la réponse du robot ; nom et type partent
        # en envoi asynchrone côté amont (pas de réponse à vérifier).
        if op == "merge":
            response = await hass.async_add_executor_job(device.merge_segments, map_id, msg["segments"])
            check_response(response, "merge rooms")
        elif op == "split":
            response = await hass.async_add_executor_job(
                device.split_segments, map_id, msg["segment"], msg["line"]
            )
            check_response(response, "split room")
        elif op == "rename":
            await hass.async_add_executor_job(device.set_segment_name, msg["segment"], 0, msg["name"])
        elif op == "type":
            await hass.async_add_executor_job(
                device.set_segment_type, {msg["segment"]: msg["room_type"]}, map_id
            )
    connection.send_result(msg["id"])
