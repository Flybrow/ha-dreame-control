"""Programmations enregistrées dans le robot (propriété SCHEDULE, comme l'appli Dreame).

Format du robot : tâches séparées par « ; », champs par « - » :
`id-état-HH:MM-jours-répétée-carte-aspiration-eau-pièces[-…]`
- état : 0 désactivée, 1 ou 2 activée, 3 invalide ;
- jours : 7 chiffres, du dimanche (à gauche) au samedi (à droite) ;
- répétée : 1 chaque semaine, 0 une seule fois (jours tous à 0) ;
- carte : 0 = carte du moment (nettoyage complet), sinon carte des pièces ;
- pièces : « 1,2 » ou 0 (nettoyage complet).
Les champs au-delà du 9e (modèles récents) et les tâches non modifiées sont recopiés tels
quels : seule la tâche enregistrée change. L'écriture envoie la liste complète, valable
que le robot remplace sa liste ou ajoute / mette à jour les tâches reçues ; la suppression
passe par l'action dédiée du robot (comme l'amont).
"""

from __future__ import annotations

import asyncio
import functools
import re
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from ..const import DOMAIN, LOGGER
from ..dreame.types import DreameVacuumProperty
from .devices import DeviceNotFound, get_coordinator
from .robot_ops import RobotError, check_response, ensure_connected

# Ancrés aux deux bouts (vol.Match ne vérifie que le début) : ni « - » ni « ; » glissés.
TIME = re.compile(r"([01]\d|2[0-3]):[0-5]\d\Z")
DAYS = re.compile(r"[01]{7}\Z")
# Identifiants des tâches : l'appli en crée à partir de 1.
MAX_ID = 99

TASK = vol.Schema(
    {
        vol.Optional("id"): vol.All(int, vol.Range(min=1, max=MAX_ID)),
        vol.Required("enabled"): bool,
        vol.Required("time"): vol.Match(TIME),
        vol.Required("days"): vol.Match(DAYS),
        vol.Required("once"): bool,
        vol.Required("map_id"): vol.All(int, vol.Range(min=0)),
        vol.Required("suction"): vol.All(int, vol.Range(min=0, max=9)),
        vol.Required("water"): vol.All(int, vol.Range(min=0, max=99)),
        vol.Required("rooms"): [vol.All(int, vol.Range(min=1))],
    }
)


def split_tasks(raw: Any) -> list[list[str]]:
    """Tâches du robot, champs bruts ; une tâche illisible (moins de 9 champs) fait échouer :
    on ne réécrit jamais une liste qu'on ne comprend pas."""
    if not raw:
        return []
    tasks = []
    for text in str(raw).split(";"):
        if not text:
            continue
        fields = text.split("-")
        if len(fields) < 9 or not fields[0].isdigit():
            raise RobotError("unknown_format", f"Unknown robot schedule format: {text}")
        tasks.append(fields)
    return tasks


def task_fields(task: dict[str, Any], previous: list[str] | None) -> list[str]:
    """Champs d'une tâche ; une tâche existante garde son état « 2 » et ses champs en plus."""
    if task["once"]:
        days = "0000000"
    elif "1" not in task["days"]:
        raise RobotError("invalid_format", "A weekly schedule needs at least one day")
    else:
        days = task["days"]
    if previous is not None and previous[1] in ("1", "2") and task["enabled"]:
        state = previous[1]
    else:
        state = "1" if task["enabled"] else "0"
    rooms = ",".join(str(r) for r in task["rooms"]) if task["rooms"] else "0"
    fields = [
        str(task["id"]),
        state,
        task["time"],
        days,
        "0" if task["once"] else "1",
        str(task["map_id"] if task["rooms"] else 0),
        str(task["suction"]),
        str(task["water"]),
        rooms,
    ]
    return fields + (previous[9:] if previous is not None else [])


def with_task(raw: Any, task: dict[str, Any]) -> tuple[str, int]:
    """Nouvelle valeur de la propriété avec la tâche ajoutée ou remplacée, et son identifiant."""
    tasks = split_tasks(raw)
    ids = [int(t[0]) for t in tasks]
    task = dict(task)
    if task.get("id") is None:
        free = [i for i in range(1, MAX_ID + 1) if i not in ids]
        if not free:
            raise RobotError("full", "The robot has no room for another schedule")
        task["id"] = free[0]
        tasks.append(task_fields(task, None))
    else:
        index = next((i for i, t in enumerate(tasks) if int(t[0]) == task["id"]), None)
        if index is None:
            # Supprimée entre-temps (appli Dreame, autre onglet) : pas de résurrection.
            raise RobotError("not_found", "This schedule no longer exists on the robot")
        tasks[index] = task_fields(task, tasks[index])
    return ";".join("-".join(t) for t in tasks), task["id"]


def with_state(raw: Any, task_id: int, enabled: bool) -> str:
    """Nouvelle valeur avec seulement l'état de la tâche changé (le reste tel quel, y compris
    un état « 2 » gardé si elle reste activée)."""
    tasks = split_tasks(raw)
    task = next((t for t in tasks if int(t[0]) == task_id), None)
    if task is None:
        raise RobotError("not_found", "This schedule no longer exists on the robot")
    if not enabled:
        task[1] = "0"
    elif task[1] not in ("1", "2"):
        task[1] = "1"
    return ";".join("-".join(t) for t in tasks)


async def _write(hass: HomeAssistant, device, value: str) -> None:
    """Écrit la propriété ; rien à envoyer si elle ne change pas (l'amont renverrait « échec »
    sans rien envoyer : une programmation ouverte puis enregistrée telle quelle n'est pas une erreur)."""
    if value == (device.get_property(DreameVacuumProperty.SCHEDULE) or ""):
        return
    if not await hass.async_add_executor_job(device.set_property, DreameVacuumProperty.SCHEDULE, value):
        raise RobotError("refused", "The robot did not accept the schedule")


def _lock(hass: HomeAssistant, entry_id: str) -> asyncio.Lock:
    locks: dict[str, asyncio.Lock] = hass.data.setdefault(f"{DOMAIN}_schedule_locks", {})
    return locks.setdefault(entry_id, asyncio.Lock())


def _guard(handler):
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


def _device(hass: HomeAssistant, entry_id: str):
    device = get_coordinator(hass, entry_id).device
    ensure_connected(device)
    # Propriété jamais reçue : modèle sans programmations (ou pas encore lue).
    if device.get_property(DreameVacuumProperty.SCHEDULE) is None:
        raise RobotError("unsupported", "This robot has no schedules")
    return device


@websocket_api.websocket_command(
    {vol.Required("type"): "dreame_control/robot_schedule/save", vol.Required("entry_id"): str, vol.Required("task"): TASK}
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_save(hass, connection, msg) -> None:
    device = _device(hass, msg["entry_id"])
    async with _lock(hass, msg["entry_id"]):
        value, task_id = with_task(device.get_property(DreameVacuumProperty.SCHEDULE), msg["task"])
        await _write(hass, device, value)
    connection.send_result(msg["id"], {"id": task_id})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/robot_schedule/toggle",
        vol.Required("entry_id"): str,
        vol.Required("schedule_id"): vol.All(int, vol.Range(min=1, max=MAX_ID)),
        vol.Required("enabled"): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_toggle(hass, connection, msg) -> None:
    """Activer / désactiver : seul l'état change, la tâche n'est pas réécrite."""
    device = _device(hass, msg["entry_id"])
    async with _lock(hass, msg["entry_id"]):
        value = with_state(device.get_property(DreameVacuumProperty.SCHEDULE), msg["schedule_id"], msg["enabled"])
        await _write(hass, device, value)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/robot_schedule/delete",
        vol.Required("entry_id"): str,
        vol.Required("schedule_id"): vol.All(int, vol.Range(min=1, max=MAX_ID)),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_delete(hass, connection, msg) -> None:
    device = _device(hass, msg["entry_id"])
    async with _lock(hass, msg["entry_id"]):
        if not any(int(t[0]) == msg["schedule_id"] for t in split_tasks(device.get_property(DreameVacuumProperty.SCHEDULE))):
            raise RobotError("not_found", "This schedule no longer exists on the robot")
        response = await hass.async_add_executor_job(device.delete_scheduled_task, msg["schedule_id"])
    check_response(response, "delete schedule")
    connection.send_result(msg["id"])


def register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_save)
    websocket_api.async_register_command(hass, ws_toggle)
    websocket_api.async_register_command(hass, ws_delete)
