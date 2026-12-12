"""Outils communs aux commandes WebSocket : erreurs rendues au client sous une forme lisible."""

from __future__ import annotations

import functools
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from ..const import LOGGER
from ..dreame.exceptions import DeviceException
from .devices import DeviceNotFound
from .robot_ops import RobotError, error_text

UNKNOWN_DEVICE = "Unknown device"

# Échecs attendus (robot, réseau, Home Assistant, données refusées) : une ligne suffit.
EXPECTED_ERRORS = (RobotError, HomeAssistantError, DeviceException, OSError, TimeoutError, vol.Invalid)


def log_failure(what: str, err: BaseException) -> None:
    """Journalise un échec rendu à l'utilisateur. Inattendu (bogue : KeyError, TypeError…) :
    avec la pile d'appels, sans quoi il serait introuvable depuis un journal."""
    LOGGER.warning("Dreame Control : %s : %s", what, err, exc_info=None if isinstance(err, EXPECTED_ERRORS) else err)


def send_unknown_device(connection: websocket_api.ActiveConnection, msg_id: int) -> None:
    connection.send_error(msg_id, "not_found", UNKNOWN_DEVICE)


def ws_guard(handler):
    """Commande WebSocket : robot inconnu, refus du robot (code et message), données refusées
    (invalid_format) et toute autre erreur (journalisée, failed) rendus au client au lieu d'une
    réponse qui n'arrive jamais."""

    @functools.wraps(handler)
    async def wrapper(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        try:
            await handler(hass, connection, msg)
        except DeviceNotFound:
            send_unknown_device(connection, msg["id"])
        except RobotError as err:
            connection.send_error(msg["id"], err.code, str(err))
        except vol.Invalid as err:
            connection.send_error(msg["id"], "invalid_format", str(err))
        except Exception as err:  # noqa: BLE001 - message transmis à l'interface
            log_failure(f"{msg['type']} a échoué", err)
            connection.send_error(msg["id"], "failed", error_text(err))

    return wrapper
