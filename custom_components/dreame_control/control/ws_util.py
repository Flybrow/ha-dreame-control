"""Outils communs aux commandes WebSocket : erreurs rendues au client sous une forme lisible."""

from __future__ import annotations

import functools
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from ..const import LOGGER
from .devices import DeviceNotFound
from .robot_ops import RobotError

UNKNOWN_DEVICE = "Unknown device"


def error_text(err: BaseException) -> str:
    """Message d'une exception ; son type si elle n'en a pas."""
    return str(err) or type(err).__name__


def send_unknown_device(connection: websocket_api.ActiveConnection, msg_id: int) -> None:
    connection.send_error(msg_id, "not_found", UNKNOWN_DEVICE)


def ws_guard(handler):
    """Commande WebSocket : robot inconnu, refus du robot (code et message) et toute autre
    erreur (journalisée) rendus au client au lieu d'une réponse qui n'arrive jamais."""

    @functools.wraps(handler)
    async def wrapper(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        try:
            await handler(hass, connection, msg)
        except DeviceNotFound:
            send_unknown_device(connection, msg["id"])
        except RobotError as err:
            connection.send_error(msg["id"], err.code, str(err))
        except Exception as err:  # noqa: BLE001 - message transmis à l'interface
            LOGGER.warning("Dreame Control : %s a échoué : %s", msg["type"], err)
            connection.send_error(msg["id"], "failed", error_text(err))

    return wrapper
