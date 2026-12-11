"""Commandes WebSocket de gestion des cartes du robot.

- Liste des cartes et de leurs versions de récupération (gardées par le robot).
- Aperçu d'une version de récupération avant de la restaurer.
- Restaurer, renommer, supprimer, choisir une carte, cartographie rapide :
  robot joignable, une action à la fois, réponse du robot vérifiée (robot_ops).
- Restauration : sauvegarde de la carte visée d'abord, quand le modèle le
  permet, quel que soit l'étage (l'amont bascule de toute façon sur la carte
  restaurée) ; en cas d'échec, l'étage d'avant est resélectionné. La version
  visée est retrouvée par son fichier, pas par son numéro, qui se décale quand
  le robot ajoute la sauvegarde.
- Nouvelle carte (temporaire) gardée ou abandonnée : mêmes protections.
- Suppression, cartographie rapide, nouvelle carte gardée : pas de sauvegarde (les versions de
  récupération sont rattachées à la carte supprimée ou remplacée, elles
  disparaissent avec elle) ; l'interface prévient que c'est irréversible.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from ..const import CONF_ICON_SET, LOGGER
from .devices import DeviceNotFound, get_coordinator
from .local_map import get_local_map
from .map_stream import build_payload
from .robot_ops import NAME, RobotError, backup_map, check_response, map_change, send_acknowledged

# Actions dont le robot renvoie une réponse à vérifier (les autres partent en
# envoi asynchrone côté amont, ou ne répondent pas toujours).
CHECKED_ACTIONS = {"restore": "restore map", "delete": "delete map", "select": "select map"}
# Paramètres obligatoires par action.
# Renommer sans nom effacerait le nom personnalisé : `name` est exigé.
REQUIRED = {"restore": ("index",), "rename": ("map_id", "name"), "delete": ("map_id",), "select": ("map_id",)}
# Actions qui effacent ou remplacent une carte : refusées d'avance pendant un nettoyage
# (l'amont les refuse aussi, mais après la sauvegarde, qui peut changer l'étage actif).
NOT_WHILE_RUNNING = ("restore", "delete", "fast_mapping", "select")


def register(hass: HomeAssistant) -> None:
    for handler in (ws_maps_list, ws_recovery_map, ws_maps_action, ws_temporary_map, ws_wifi_map):
        websocket_api.async_register_command(hass, handler)


def _device(hass: HomeAssistant, connection, msg):
    try:
        return get_coordinator(hass, msg["entry_id"]).device
    except DeviceNotFound:
        connection.send_error(msg["id"], "not_found", "Unknown device")
        return None


def _describe_maps(device) -> dict[str, Any]:
    status = device.status
    selected = status.selected_map.map_id if status.selected_map else None
    maps = []
    for map_data in (status.map_data_list or {}).values():
        maps.append(
            {
                "map_id": map_data.map_id,
                "map_index": map_data.map_index,
                "custom_name": map_data.custom_name,
                "selected": map_data.map_id == selected,
                "recovery": [
                    {
                        "index": i + 1,
                        "ts": info.date.timestamp() if info.date else None,
                        # EDITED vaut 0 : tester « is not None », pas la valeur de vérité.
                        "type": info.map_type.name.lower() if info.map_type is not None else "unknown",
                        # Fichier de la version : l'interface le renvoie pour viser celle-ci
                        # même si la liste a changé entre l'affichage et le clic.
                        "name": info.object_name,
                    }
                    for i, info in enumerate(map_data.recovery_map_list or [])
                ],
            }
        )
    maps.sort(key=lambda m: m["map_index"] or 0)
    return {
        "maps": maps,
        "multi_map": bool(status.multi_map),
        "can_recover": status.map_recovery_status is not None,
        "running": bool(status.started),
    }


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/maps/list", vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_maps_list(hass, connection, msg) -> None:
    if device := _device(hass, connection, msg):
        connection.send_result(msg["id"], await hass.async_add_executor_job(_describe_maps, device))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/map/recovery",
        vol.Required("entry_id"): str,
        vol.Required("map_id"): int,
        vol.Required("index"): vol.All(int, vol.Range(min=1)),
        # Fichier de la version vue par l'utilisateur (voir resolve_version).
        vol.Optional("name"): str,
    }
)
@websocket_api.async_response
async def ws_recovery_map(hass, connection, msg) -> None:
    """Aperçu d'une version de récupération (format compact de carte)."""
    device = _device(hass, connection, msg)
    if device is None:
        return
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    icon_set = entry.options.get(CONF_ICON_SET, 0) if entry else 0

    try:
        index = resolve_version(device, msg["map_id"], msg["index"], msg.get("name"))
    except RobotError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return

    def build() -> str | None:
        map_data = device.recovery_map(msg["map_id"], index)
        return build_payload(device, device.get_map_for_render(map_data), icon_set) if map_data else None

    payload = await hass.async_add_executor_job(build)
    if payload is None:
        connection.send_error(msg["id"], "not_found", "Recovery map unavailable")
        return
    connection.send_message('{"id":%d,"type":"result","success":true,"result":%s}' % (msg["id"], payload))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/maps/action",
        vol.Required("entry_id"): str,
        vol.Required("op"): vol.In(["restore", "rename", "delete", "select", "fast_mapping"]),
        # Carte enregistrée (clé de map_data_list) : 0 ferait supprimer la carte sélectionnée.
        vol.Optional("map_id"): vol.All(int, vol.Range(min=1)),
        vol.Optional("index"): vol.All(int, vol.Range(min=1)),
        # Nouveau nom (rename) ; pour restore : fichier de la version visée (voir resolve_version).
        vol.Optional("name"): NAME,
        # Continuer même si la sauvegarde préalable échoue (confirmé par l'utilisateur).
        vol.Optional("skip_backup", default=False): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_maps_action(hass, connection, msg) -> None:
    device = _device(hass, connection, msg)
    if device is None:
        return
    op = msg["op"]
    missing = [k for k in REQUIRED.get(op, ()) if k not in msg]
    if missing:
        connection.send_error(msg["id"], "invalid_format", f"Missing: {', '.join(missing)}")
        return
    if "map_id" in msg and msg["map_id"] not in (device.status.map_data_list or {}):
        # L'amont viserait une carte inexistante (suppression : la carte sélectionnée).
        connection.send_error(msg["id"], "not_found", "Unknown map")
        return
    if op in NOT_WHILE_RUNNING and device.status.started:
        connection.send_error(msg["id"], "running", "Not available while the robot is cleaning")
        return
    calls = {
        "delete": lambda: device.delete_map(msg["map_id"]),
        "select": lambda: device.set_selected_map(msg["map_id"]),
        "fast_mapping": lambda: device.start_fast_mapping(),
    }
    try:
        async with map_change(hass, msg["entry_id"], device):
            result = None
            if op == "restore":
                response = await _restore(hass, device, msg)
            elif op == "rename":
                # Envoi asynchrone côté amont : confirmé seulement par l'accusé de réception.
                response = None
                confirmed = await send_acknowledged(hass, device.rename_map, msg["map_id"], msg["name"])
                result = {"confirmed": confirmed}
            else:
                response = await hass.async_add_executor_job(calls[op])
            if op in CHECKED_ACTIONS:
                check_response(response, CHECKED_ACTIONS[op])
    except RobotError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    except Exception as err:  # noqa: BLE001 - message transmis à l'interface
        LOGGER.warning("Dreame Control : action de carte %s en échec : %s", op, err)
        connection.send_error(msg["id"], "failed", str(err) or type(err).__name__)
        return
    if op == "delete":
        await _async_forget_local_floor(hass, msg["entry_id"], msg["map_id"])
    connection.send_result(msg["id"], result)


async def _async_forget_local_floor(hass: HomeAssistant, entry_id: str, map_id: int) -> None:
    """Carte supprimée : son image de fond et ses meubles gardés par HA ne servent plus."""
    try:
        await get_local_map(hass, entry_id).async_clear_floor(map_id)
    except Exception as err:  # noqa: BLE001 - la carte est supprimée, le reste est secondaire
        LOGGER.warning("Dreame Control : ajouts de la carte %s non retirés : %s", map_id, err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/map/temporary",
        vol.Required("entry_id"): str,
        vol.Required("op"): vol.In(["keep", "discard"]),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_temporary_map(hass, connection, msg) -> None:
    """Nouvelle carte après une cartographie : la garder ou revenir à l'ancienne.

    Robot joignable, une décision à la fois, réponse du robot vérifiée. Pas de sauvegarde
    avant « garder » : comme pour la cartographie rapide, les versions de récupération sont
    rattachées à la carte remplacée et disparaîtraient avec elle.
    """
    device = _device(hass, connection, msg)
    if device is None:
        return
    method = device.save_temporary_map if msg["op"] == "keep" else device.discard_temporary_map
    try:
        async with map_change(hass, msg["entry_id"], device):
            if not device.status.has_temporary_map:
                # L'amont ne ferait rien et ne répondrait rien : refus explicite.
                raise RobotError("not_found", "No new map is waiting for a decision")
            check_response(await hass.async_add_executor_job(method), f"{msg['op']} new map")
    except RobotError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    except Exception as err:  # noqa: BLE001 - message transmis à l'interface
        LOGGER.warning("Dreame Control : décision sur la nouvelle carte en échec : %s", err)
        connection.send_error(msg["id"], "failed", str(err) or type(err).__name__)
        return
    connection.send_result(msg["id"])


def _recovery_list(device, map_id) -> list:
    map_data = (device.status.map_data_list or {}).get(map_id)
    return (map_data.recovery_map_list or []) if map_data else []


def resolve_version(device, map_id, index: int, name: str | None) -> int:
    """Numéro de la version visée. `name` (fichier vu par l'utilisateur) prime : si la liste a
    changé depuis l'affichage, la version est retrouvée par son fichier ; disparue → refus."""
    if not name:
        return index
    names = [info.object_name for info in _recovery_list(device, map_id)]
    if 0 < index <= len(names) and names[index - 1] == name:
        return index
    if name in names:
        return names.index(name) + 1
    raise RobotError("recovery_changed", "This version is no longer available: reopen the list")


async def _restore(hass: HomeAssistant, device, msg: dict[str, Any]):
    """Restaure une version de récupération, après sauvegarde de la carte visée si possible.

    La sauvegarde vise l'étage restauré (c'est lui qui sera remplacé). Pour un autre étage,
    l'amont sélectionne cet étage AVANT de sauvegarder ou de restaurer : en cas d'échec
    (sauvegarde ratée, version disparue, refus du robot), l'étage d'avant est resélectionné,
    pour ne pas laisser le robot sur un étage où rien n'a été restauré.
    """
    map_id = msg.get("map_id")
    if map_id is None and device.status.selected_map:
        map_id = device.status.selected_map.map_id
    previous = device.status.selected_map.map_id if device.status.selected_map else None
    try:
        return await _restore_on(hass, device, msg, map_id)
    except Exception:
        await _reselect(hass, device, previous)
        raise


async def _reselect(hass: HomeAssistant, device, previous) -> None:
    """Remet l'étage d'avant s'il a changé (au mieux : l'échec d'origine reste signalé)."""
    current = device.status.selected_map.map_id if device.status.selected_map else None
    if previous is None or current == previous:
        return
    try:
        await hass.async_add_executor_job(device.set_selected_map, previous)
    except Exception as err:  # noqa: BLE001 - l'erreur d'origine prime
        LOGGER.warning("Dreame Control : retour à l'étage %s impossible : %s", previous, err)


async def _restore_on(hass: HomeAssistant, device, msg: dict[str, Any], map_id):
    # Restauration : `name` est le fichier de la version (le schéma le partage avec rename).
    index = resolve_version(device, map_id, msg["index"], msg.get("name"))
    if device.capability.backup_map and not msg["skip_backup"]:
        versions = _recovery_list(device, map_id)
        if index > len(versions):
            raise RobotError("not_found", "Unknown recovery map")
        target = versions[index - 1].object_name
        # La sauvegarde attend elle-même que la liste soit relue (preuve par l'état).
        await backup_map(hass, device, map_id)

        def restore():
            # Nom → numéro résolu juste avant la restauration, dans la même tâche : une
            # relecture de la liste entre les deux ne peut pas faire viser une autre version.
            names = [info.object_name for info in _recovery_list(device, map_id)]
            if target not in names:
                raise RobotError("recovery_gone", "The robot replaced this version with the new backup")
            return device.restore_map(names.index(target) + 1, map_id)

        response = await hass.async_add_executor_job(restore)
    else:
        response = await hass.async_add_executor_job(device.restore_map, index, map_id)
    # Refus du robot : même traitement qu'une exception (étage d'avant resélectionné).
    check_response(response, CHECKED_ACTIONS["restore"])
    return response


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/map/wifi", vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_wifi_map(hass, connection, msg) -> None:
    """Couverture Wi-Fi mesurée par le robot sur la carte active (modèles compatibles)."""
    device = _device(hass, connection, msg)
    if device is None:
        return
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    icon_set = entry.options.get(CONF_ICON_SET, 0) if entry else 0

    def build() -> str | None:
        selected = device.status.selected_map
        wifi = getattr(selected, "wifi_map_data", None) if selected else None
        return build_payload(device, device.get_map_for_render(wifi), icon_set) if wifi else None

    payload = await hass.async_add_executor_job(build)
    if payload is None:
        connection.send_error(msg["id"], "not_found", "No Wi-Fi map")
        return
    connection.send_message('{"id":%d,"type":"result","success":true,"result":%s}' % (msg["id"], payload))
