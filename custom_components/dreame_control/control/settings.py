"""Réglages propres à Dreame Control (par appareil) : notifications, consommables."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from ..const import DOMAIN, LOGGER

STORAGE_VERSION = 1

DEFAULTS: dict[str, Any] = {
    # Services notify.* (ex. « mobile_app_pixel ») ; vide = aucune notification.
    "notify_targets": [],
    "notify_finished": True,
    "notify_error": True,
    "notify_consumable": True,
    # Liste « À faire » (todo.*) où ajouter les consommables à remplacer.
    "todo_entity": None,
    "consumable_threshold": 10,
}

SCHEMA = vol.Schema(
    {
        vol.Optional("notify_targets"): [str],
        vol.Optional("notify_finished"): bool,
        vol.Optional("notify_error"): bool,
        vol.Optional("notify_consumable"): bool,
        vol.Optional("todo_entity"): vol.Any(None, str),
        vol.Optional("consumable_threshold"): vol.All(int, vol.Range(min=1, max=50)),
    }
)


class Settings:
    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, f"{DOMAIN}.settings.{entry_id}")
        self.data: dict[str, Any] = dict(DEFAULTS)
        # Consommables déjà signalés (pour ne prévenir qu'une fois).
        self.notified: set[str] = set()

    async def async_load(self) -> None:
        stored = await self._store.async_load() or {}
        self.data = {**DEFAULTS, **stored.get("settings", {})}
        self.notified = set(stored.get("notified", []))

    async def async_save(self) -> None:
        await self._store.async_save({"settings": self.data, "notified": sorted(self.notified)})

    async def async_save_quietly(self) -> None:
        """Enregistrement en tâche de fond : un échec est journalisé, jamais propagé."""
        try:
            await self.async_save()
        except Exception as err:  # noqa: BLE001 - réessayé au prochain changement
            LOGGER.warning("Dreame Control : réglages non enregistrés : %s", err)


def get_settings(hass: HomeAssistant, entry_id: str) -> Settings | None:
    return hass.data.get(f"{DOMAIN}_settings", {}).get(entry_id)


async def async_load_settings(hass: HomeAssistant, entry_id: str) -> Settings:
    settings = Settings(hass, entry_id)
    await settings.async_load()
    hass.data.setdefault(f"{DOMAIN}_settings", {})[entry_id] = settings
    return settings


async def async_remove_settings(hass: HomeAssistant, entry_id: str) -> None:
    hass.data.get(f"{DOMAIN}_settings", {}).pop(entry_id, None)
    await Store(hass, STORAGE_VERSION, f"{DOMAIN}.settings.{entry_id}").async_remove()


@callback
def register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_settings_get)
    websocket_api.async_register_command(hass, ws_settings_set)


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/settings/get", vol.Required("entry_id"): str})
@websocket_api.require_admin
@callback
def ws_settings_get(hass, connection, msg) -> None:
    settings = get_settings(hass, msg["entry_id"])
    if settings is None:
        connection.send_error(msg["id"], "not_found", "Unknown device")
        return
    notify = sorted(s for s in hass.services.async_services().get("notify", {}) if s not in ("notify", "send_message", "persistent_notification"))
    todos = sorted(s.entity_id for s in hass.states.async_all("todo"))
    connection.send_result(msg["id"], {"settings": settings.data, "notify_services": notify, "todo_entities": todos})


@websocket_api.websocket_command(
    {vol.Required("type"): "dreame_control/settings/set", vol.Required("entry_id"): str, vol.Required("settings"): dict}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_settings_set(hass, connection, msg) -> None:
    settings = get_settings(hass, msg["entry_id"])
    if settings is None:
        connection.send_error(msg["id"], "not_found", "Unknown device")
        return
    try:
        changes = SCHEMA(msg["settings"])
    except vol.Invalid as err:
        connection.send_error(msg["id"], "invalid_format", str(err))
        return
    previous = settings.data
    settings.data = {**previous, **changes}
    try:
        await settings.async_save()
    except Exception as err:  # noqa: BLE001 - écriture impossible : rien n'a changé
        # Ne couvre que les erreurs qui sortent du Store de HA (dossier impossible à créer,
        # OSError de os.makedirs). Disque plein ou fichier non inscriptible (WriteError) sont
        # interceptés et seulement journalisés par HA : ils ne sont pas détectables ici.
        settings.data = previous
        LOGGER.warning("Dreame Control : réglages non enregistrés : %s", err)
        connection.send_error(msg["id"], "failed", str(err) or type(err).__name__)
        return
    connection.send_result(msg["id"], settings.data)
