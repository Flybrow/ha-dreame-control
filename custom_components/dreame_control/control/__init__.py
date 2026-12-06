"""Couche Dreame Control : panneau, carte Lovelace et API WebSocket.

Ce paquet est propre au projet : la synchronisation avec le backend amont
(scripts/sync_upstream.py) ne le touche jamais.
"""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback

from .const import DATA_CONTROL
from .panel import async_setup_panel
from .schedules import async_setup_schedules, async_unload_schedules
from .websocket_api import async_setup_websocket


async def async_setup_control(hass: HomeAssistant) -> None:
    """Inscrit le panneau et les commandes WebSocket (une seule fois)."""
    if hass.data.get(DATA_CONTROL):
        return
    hass.data[DATA_CONTROL] = True
    async_setup_websocket(hass)
    await async_setup_panel(hass)


async def async_setup_entry_control(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Programmations de l'appareil (chargées à chaque mise en route)."""
    await async_setup_schedules(hass, entry.entry_id)


@callback
def async_unload_entry_control(hass: HomeAssistant, entry: ConfigEntry) -> None:
    async_unload_schedules(hass, entry.entry_id)
