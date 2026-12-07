"""Couche Dreame Control : panneau, carte Lovelace et API WebSocket.

Ce paquet est propre au projet : la synchronisation avec le backend amont
(scripts/sync_upstream.py) ne le touche jamais.
"""

from __future__ import annotations

from homeassistant.config_entries import SIGNAL_CONFIG_ENTRY_CHANGED, ConfigEntry, ConfigEntryChange
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import instance_id
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from ..const import DOMAIN, LOGGER
from . import settings as settings_api
from .assist import async_setup_assist
from .devices import DATA_ROBOT_SALT
from .const import DATA_CONTROL, DATA_STREAMS
from .history import async_remove_history
from .legacy import async_notify_legacy_schedules, async_remove_legacy
from .migration import async_remove_migration
from .notifier import Notifier
from .panel import async_hide_panel, async_setup_panel, async_show_panel
from .robot_ops import forget_edit_lock
from .settings import async_load_settings, async_remove_settings
from .websocket_api import async_setup_websocket

DATA_NOTIFIERS = f"{DOMAIN}_notifiers"
# Retrait des phrases Assist (inscrites tant qu'il reste au moins un appareil).
DATA_ASSIST = f"{DOMAIN}_assist"


async def async_setup_control(hass: HomeAssistant) -> None:
    """Inscrit le bundle et les commandes WebSocket (une seule fois).

    Panneau latéral : présent dès qu'un appareil est CONFIGURÉ, même s'il n'a pas pu
    être chargé (robot injoignable au démarrage) ; ajouté dès la création d'une entrée.
    Phrases Assist : seulement avec un appareil chargé (voir ci-dessous).
    """
    if hass.data.get(DATA_CONTROL):
        return
    hass.data[DATA_CONTROL] = True
    # Sel de l'identifiant stable des robots (fichiers de sauvegarde).
    hass.data[DATA_ROBOT_SALT] = await instance_id.async_get(hass)
    async_setup_websocket(hass)
    settings_api.register(hass)
    await async_setup_panel(hass)
    if hass.config_entries.async_entries(DOMAIN):
        await async_show_panel(hass)

    @callback
    def _entry_changed(change: ConfigEntryChange, entry: ConfigEntry) -> None:
        # Envoyé avant le chargement de l'entrée : le panneau ne dépend pas de sa réussite.
        if entry.domain == DOMAIN and change is ConfigEntryChange.ADDED:
            hass.async_create_task(async_show_panel(hass))

    async_dispatcher_connect(hass, SIGNAL_CONFIG_ENTRY_CHANGED, _entry_changed)


async def async_setup_entry_control(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Par appareil : réglages Dreame Control et notifications."""
    settings = await async_load_settings(hass, entry.entry_id)
    notifier = Notifier(hass, entry.entry_id, settings)
    notifier.start(hass.data[DOMAIN][entry.entry_id])
    hass.data.setdefault(DATA_NOTIFIERS, {})[entry.entry_id] = notifier
    try:
        await async_notify_legacy_schedules(hass, entry.entry_id, settings)
    except Exception as err:  # noqa: BLE001 - l'appareil doit se charger quoi qu'il arrive
        LOGGER.warning("Dreame Control : notification des programmations 0.9 impossible : %s", err)
    if DATA_ASSIST not in hass.data:
        hass.data[DATA_ASSIST] = async_setup_assist(hass)


@callback
def async_unload_entry_control(hass: HomeAssistant, entry: ConfigEntry) -> None:
    notifier = hass.data.get(DATA_NOTIFIERS, {}).pop(entry.entry_id, None)
    if notifier:
        notifier.stop()
    forget_edit_lock(hass, entry.entry_id)
    # Les cartes ouvertes se réabonneront au nouveau coordinateur.
    for reload in list(hass.data.get(DATA_STREAMS, {}).pop(entry.entry_id, ())):
        reload()


async def async_remove_entry_control(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Appareil supprimé : ses réglages, son historique de zones, sa bascule et ses
    anciennes programmations 0.9 aussi.

    Dernier appareil : panneau latéral et phrases Assist retirés (rien à piloter).
    Un simple rechargement ne les retire pas (pas de clignotement du panneau).
    """
    await async_remove_settings(hass, entry.entry_id)
    await async_remove_history(hass, entry.entry_id)
    await async_remove_migration(hass, entry.entry_id)
    await async_remove_legacy(hass, entry.entry_id)
    if not any(e.entry_id != entry.entry_id for e in hass.config_entries.async_entries(DOMAIN)):
        async_hide_panel(hass)
        if unregister := hass.data.pop(DATA_ASSIST, None):
            unregister()
