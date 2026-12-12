"""Ajouts propres à Home Assistant sur la carte, par étage : image de fond et zones de nettoyage.

Le robot ne les connaît pas : ils sont gardés par l'intégration et affichés par chaque carte
ouverte.
- Image de fond : un plan du logement. L'image elle-même est gardée par l'intégration
  « image_upload » de Home Assistant (envoi par /api/image/upload, servie par
  /api/image/serve/<id>/original, comme les photos de profil) ; ce module garde l'image
  choisie et son placement (centre en mm, échelle en mm par pixel, angle, opacité).
- Zones de nettoyage nommées (cleaning_zones.py) : rectangles à nettoyer d'un geste
  (onglet Nettoyage, bouton, action, Assist, Planning). Remplacent les anciens « meubles
  gardés par HA », repris au premier chargement sous le libellé qu'affichait l'interface.
Lecture pour tous (chaque carte les affiche), modification réservée aux administrateurs.
"""

from __future__ import annotations

import asyncio
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect, async_dispatcher_send
from homeassistant.helpers.storage import Store

from ..const import DOMAIN, LOGGER
from .cleaning_zones import ZONES, DuplicateName, check_names, from_legacy
from .ws_util import error_text, send_unknown_device

STORAGE_VERSION = 1
DATA_LOCAL_MAPS = f"{DOMAIN}_local_maps"
SIGNAL_UPDATED = f"{DOMAIN}_local_map_updated_{{}}"
# Changement sur n'importe quel appareil (phrases Assist des zones).
SIGNAL_ANY_UPDATED = f"{DOMAIN}_local_map_any_updated"
# Collection de l'intégration image_upload (hass.data["image_upload"]).
IMAGE_UPLOAD = "image_upload"
# Préfixe du nom des images envoyées par l'interface (api.ts, IMAGE_PREFIX) : seules celles-ci
# peuvent servir de fond et être supprimées ici (jamais une photo de profil ou d'une autre carte).
IMAGE_PREFIX = "dreame_control_"

_COORD = vol.All(vol.Coerce(float), vol.Range(min=-1_000_000, max=1_000_000))
_PIXELS = vol.All(int, vol.Range(min=1, max=20_000))
_ANGLE = vol.All(vol.Coerce(float), vol.Range(min=-360, max=360))
_FLOOR = vol.All(int, vol.Range(min=0))

BACKGROUND = vol.Schema(
    {
        # Identifiant donné par image_upload (16 octets en hexadécimal).
        vol.Required("image_id"): vol.Match(r"^[0-9a-f]{32}$"),
        # Taille de l'image (px) : la carte la place sans attendre son chargement.
        vol.Required("width"): _PIXELS,
        vol.Required("height"): _PIXELS,
        # Centre de l'image dans le repère du robot (mm).
        vol.Required("x"): _COORD,
        vol.Required("y"): _COORD,
        # Millimètres par pixel de l'image.
        vol.Required("scale"): vol.All(vol.Coerce(float), vol.Range(min=0.01, max=10_000)),
        # Degrés, sens inverse des aiguilles d'une montre (repère du robot).
        vol.Required("angle"): _ANGLE,
        vol.Required("opacity"): vol.All(vol.Coerce(float), vol.Range(min=0.05, max=1)),
    }
)

class LocalMap:
    """Ajouts d'un appareil : {étage (texte) : {"background": …, "zones": […]}}."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._hass = hass
        self._entry_id = entry_id
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, f"{DOMAIN}.local_map.{entry_id}")
        self._floors: dict[str, dict[str, Any]] | None = None
        self._lock = asyncio.Lock()
        # Une modification à la fois (lecture, écriture, image remplacée) : deux écrans qui
        # enregistrent ensemble ne s'écrasent pas, et aucune image remplacée n'est oubliée.
        self._write_lock = asyncio.Lock()

    async def async_floors(self) -> dict[str, dict[str, Any]]:
        # Verrou : deux premiers appels simultanés ne doivent pas charger deux fois.
        async with self._lock:
            if self._floors is None:
                stored = await self._store.async_load() or {}
                floors = {k: dict(v) for k, v in stored.get("floors", {}).items()}
                # Anciens meubles : repris une fois en zones nommées, enregistrées aussitôt
                # (noms et identifiants fixés : boutons et Assist les retrouvent ensuite).
                if from_legacy(floors, self._hass.config.language or "en"):
                    await self._store.async_save({"floors": floors})
                self._floors = floors
        return self._floors

    async def _async_update(self, floor: int, changes: dict[str, Any]) -> dict[str, dict[str, Any]]:
        """Remplace (ou retire si vide) des ajouts d'un étage, enregistre puis prévient.
        Appelé sous `_write_lock`. Une erreur levée par l'écriture (dossier impossible à créer)
        laisse tout tel quel ; HA se contente de journaliser les autres échecs d'écriture."""
        floors = dict(await self.async_floors())
        content = {k: v for k, v in floors.get(str(floor), {}).items() if k not in changes}
        content.update({k: v for k, v in changes.items() if v})
        if content:
            floors[str(floor)] = content
        else:
            floors.pop(str(floor), None)
        await self._store.async_save({"floors": floors})
        self._floors = floors
        async_dispatcher_send(self._hass, SIGNAL_UPDATED.format(self._entry_id), dict(floors))
        async_dispatcher_send(self._hass, SIGNAL_ANY_UPDATED)
        return floors

    async def async_set_background(self, floor: int, background: dict[str, Any] | None) -> None:
        async with self._write_lock:
            previous = (await self.async_floors()).get(str(floor), {}).get("background")
            floors = await self._async_update(floor, {"background": background})
            if previous and (background is None or previous["image_id"] != background["image_id"]):
                await self._async_forget_image(previous["image_id"], floors)

    async def async_set_zones(self, floor: int, zones: list[dict[str, Any]]) -> None:
        """Zones d'un étage ; nom déjà pris (ici ou sur un autre étage) : DuplicateName."""
        async with self._write_lock:
            check_names(await self.async_floors(), floor, zones)
            await self._async_update(floor, {"zones": zones})

    async def async_clear_floor(self, floor: int) -> None:
        """Carte supprimée sur le robot : son image et ses zones de nettoyage aussi."""
        async with self._write_lock:
            if str(floor) not in await self.async_floors():
                return
            previous = (await self.async_floors())[str(floor)].get("background")
            floors = await self._async_update(floor, {"background": None, "zones": None})
            if previous:
                await self._async_forget_image(previous["image_id"], floors)

    async def async_remove(self) -> None:
        """Appareil supprimé : ses images (sauf celles d'un autre robot) et ses ajouts."""
        for content in (await self.async_floors()).values():
            if background := content.get("background"):
                await self._async_forget_image(background["image_id"], {})
        await self._store.async_remove()

    async def _async_forget_image(self, image_id: str, floors: dict[str, dict[str, Any]]) -> None:
        # Image encore utilisée par un autre étage, ou par un autre robot : gardée.
        if _uses(floors, image_id):
            return
        for entry in self._hass.config_entries.async_entries(DOMAIN):
            if entry.entry_id != self._entry_id and _uses(await get_local_map(self._hass, entry.entry_id).async_floors(), image_id):
                return
        await async_delete_image(self._hass, image_id)


def _uses(floors: dict[str, dict[str, Any]], image_id: str) -> bool:
    return any((c.get("background") or {}).get("image_id") == image_id for c in floors.values())


def image_exists(hass: HomeAssistant, image_id: str) -> bool:
    """Image envoyée par Dreame Control (et encore présente)."""
    images = hass.data.get(IMAGE_UPLOAD)
    item = images.data.get(image_id) if images is not None else None
    return item is not None and str(item.get("name") or "").startswith(IMAGE_PREFIX)


async def async_delete_image(hass: HomeAssistant, image_id: str) -> None:
    """Supprime une image envoyée par Dreame Control ; absente, d'une autre origine ou
    image_upload indisponible : rien à faire."""
    if not image_exists(hass, image_id):
        return
    images = hass.data[IMAGE_UPLOAD]
    try:
        await images.async_delete_item(image_id)
    except Exception as err:  # noqa: BLE001 - une image orpheline ne doit pas bloquer l'enregistrement
        LOGGER.warning("Dreame Control : image de fond %s non supprimée : %s", image_id, err)


def get_local_map(hass: HomeAssistant, entry_id: str) -> LocalMap:
    items: dict[str, LocalMap] = hass.data.setdefault(DATA_LOCAL_MAPS, {})
    if entry_id not in items:
        items[entry_id] = LocalMap(hass, entry_id)
    return items[entry_id]


async def async_remove_local_map(hass: HomeAssistant, entry_id: str) -> None:
    local = hass.data.get(DATA_LOCAL_MAPS, {}).pop(entry_id, None) or LocalMap(hass, entry_id)
    await local.async_remove()


def _known_entry(hass: HomeAssistant, connection, msg) -> bool:
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN:
        send_unknown_device(connection, msg["id"])
        return False
    return True


@callback
def register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_background)
    websocket_api.async_register_command(hass, ws_zones)


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/local_map/subscribe", vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_subscribe(hass, connection, msg) -> None:
    """Ajouts de l'appareil, puis chaque changement (toutes les cartes ouvertes suivent)."""
    if not _known_entry(hass, connection, msg):
        return
    local = get_local_map(hass, msg["entry_id"])
    ready = False

    @callback
    def forward(updated: dict[str, dict[str, Any]]) -> None:
        if ready:
            connection.send_message(websocket_api.event_message(msg["id"], {"floors": updated}))

    # Écoute inscrite avant le premier chargement : si la connexion se ferme pendant celui-ci,
    # HA la retire avec les autres (inscrite après, elle ne le serait jamais). Un changement
    # pendant le chargement est compris dans la liste envoyée ensuite (déjà à jour).
    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_UPDATED.format(msg["entry_id"]), forward)
    try:
        floors = await local.async_floors()
    except Exception:
        # Lecture impossible : le client reçoit une erreur, l'écoute ne doit pas rester.
        if unsub := connection.subscriptions.pop(msg["id"], None):
            unsub()
        raise
    ready = True
    connection.send_result(msg["id"])
    connection.send_message(websocket_api.event_message(msg["id"], {"floors": dict(floors)}))


async def _async_save(connection, msg, action) -> None:
    try:
        await action()
    except Exception as err:  # noqa: BLE001 - écriture impossible : rien n'a changé
        LOGGER.warning("Dreame Control : ajout de carte non enregistré : %s", err)
        connection.send_error(msg["id"], "failed", error_text(err))
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/local_map/background",
        vol.Required("entry_id"): str,
        vol.Required("floor"): _FLOOR,
        # None : retire l'image de cet étage.
        vol.Required("background"): vol.Any(None, dict),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_background(hass, connection, msg) -> None:
    if not _known_entry(hass, connection, msg):
        return
    background = msg["background"]
    if background is not None:
        try:
            background = BACKGROUND(background)
        except vol.Invalid as err:
            connection.send_error(msg["id"], "invalid_format", str(err))
            return
        if not image_exists(hass, background["image_id"]):
            connection.send_error(msg["id"], "not_found", "Unknown image")
            return
    local = get_local_map(hass, msg["entry_id"])
    await _async_save(connection, msg, lambda: local.async_set_background(msg["floor"], background))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/local_map/zones",
        vol.Required("entry_id"): str,
        vol.Required("floor"): _FLOOR,
        vol.Required("zones"): list,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_zones(hass, connection, msg) -> None:
    if not _known_entry(hass, connection, msg):
        return
    try:
        zones = ZONES(msg["zones"])
    except vol.Invalid as err:
        connection.send_error(msg["id"], "invalid_format", str(err))
        return
    local = get_local_map(hass, msg["entry_id"])
    try:
        await local.async_set_zones(msg["floor"], zones)
    except DuplicateName as err:
        connection.send_error(msg["id"], "duplicate_name", err.name)
        return
    except vol.Invalid as err:
        connection.send_error(msg["id"], "invalid_format", str(err))
        return
    except Exception as err:  # noqa: BLE001 - écriture impossible : rien n'a changé
        LOGGER.warning("Dreame Control : zones de nettoyage non enregistrées : %s", err)
        connection.send_error(msg["id"], "failed", error_text(err))
        return
    connection.send_result(msg["id"])
