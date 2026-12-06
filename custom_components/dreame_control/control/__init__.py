"""Couche Dreame Control : panneau, carte Lovelace et API WebSocket.

Ce paquet est propre au projet : la synchronisation avec le backend amont
(scripts/sync_upstream.py) ne le touche jamais.
"""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback

from ..const import DOMAIN
from . import settings as settings_api
from .assist import async_setup_assist
from .const import DATA_CONTROL, DATA_STREAMS
from .history import async_remove_history
from .notifier import Notifier
from .panel import async_setup_panel
from .settings import async_load_settings, async_remove_settings
from .websocket_api import async_setup_websocket

DATA_NOTIFIERS = f"{DOMAIN}_notifiers"


async def async_setup_control(hass: HomeAssistant) -> None:
    """Inscrit le panneau et les commandes WebSocket (une seule fois)."""
    if hass.data.get(DATA_CONTROL):
        return
    hass.data[DATA_CONTROL] = True
    async_setup_websocket(hass)
    settings_api.register(hass)
    await async_setup_panel(hass)
    async_setup_assist(hass)


async def async_setup_entry_control(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Par appareil : réglages Dreame Control et notifications."""
    settings = await async_load_settings(hass, entry.entry_id)
    notifier = Notifier(hass, entry.entry_id, settings)
    notifier.start(hass.data[DOMAIN][entry.entry_id])
    hass.data.setdefault(DATA_NOTIFIERS, {})[entry.entry_id] = notifier


@callback
def async_unload_entry_control(hass: HomeAssistant, entry: ConfigEntry) -> None:
    notifier = hass.data.get(DATA_NOTIFIERS, {}).pop(entry.entry_id, None)
    if notifier:
        notifier.stop()
    # Les cartes ouvertes se réabonneront au nouveau coordinateur.
    for reload in list(hass.data.get(DATA_STREAMS, {}).pop(entry.entry_id, ())):
        reload()


async def async_remove_entry_control(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Appareil supprimé : ses réglages et son historique de zones aussi."""
    await async_remove_settings(hass, entry.entry_id)
    await async_remove_history(hass, entry.entry_id)
