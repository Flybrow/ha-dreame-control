"""Un bouton par zone de nettoyage nommée : « Nettoyer <nom> ».

Créés, renommés et retirés avec les zones (local_map.py prévient à chaque changement).
Identifiant unique = identifiant de la zone : renommer ou déplacer une zone garde
l'entité (et les tableaux de bord ou automatisations qui l'utilisent).
Indisponible quand la zone est sur un autre étage que celui sélectionné sur le robot.
"""

from __future__ import annotations

from typing import Any

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from ..const import DOMAIN, LOGGER
from .cleaning_zones import async_clean_zones
from .devices import selected_floor
from .local_map import SIGNAL_UPDATED, get_local_map

UNIQUE_PART = "_cleaning_zone_"


def _zones(floors: dict[str, dict[str, Any]]) -> dict[str, tuple[int, dict[str, Any]]]:
    return {z["id"]: (int(floor), z) for floor, content in floors.items() for z in content.get("zones") or []}


class CleaningZoneButton(CoordinatorEntity, ButtonEntity):
    """Nettoie une zone nommée (1 passage)."""

    _attr_has_entity_name = True
    _attr_translation_key = "cleaning_zone"
    _attr_icon = "mdi:selection-drag"

    def __init__(self, coordinator, entry_id: str, floor: int, zone: dict[str, Any]) -> None:
        super().__init__(coordinator)
        self._entry_id = entry_id
        self.zone_id = zone["id"]
        self._attr_unique_id = f"{coordinator.device.mac}{UNIQUE_PART}{zone['id']}"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, coordinator.device.mac)})
        self._set_zone(floor, zone)

    def _set_zone(self, floor: int, zone: dict[str, Any]) -> None:
        self._floor = floor
        self._name = zone["name"]
        self._attr_translation_placeholders = {"name": zone["name"]}
        # Nom mis en cache par HA : recalculé avec le nouveau nom.
        self.__dict__.pop("name", None)

    @callback
    def update_zone(self, floor: int, zone: dict[str, Any]) -> None:
        if (floor, zone["name"]) == (self._floor, self._name):
            return
        self._set_zone(floor, zone)
        if self.hass is not None:
            self.async_write_ha_state()

    @property
    def available(self) -> bool:
        device = self.coordinator.device
        if not getattr(device, "device_connected", False):
            return False
        selected = selected_floor(device)
        return selected is None or selected == self._floor

    async def async_press(self) -> None:
        await async_clean_zones(self.hass, self._entry_id, [self._name], context=self._context)


async def async_setup_zone_buttons(hass: HomeAssistant, entry: ConfigEntry, coordinator, async_add_entities) -> None:
    """Boutons des zones de l'appareil, tenus à jour tant que l'entrée est chargée."""
    local = get_local_map(hass, entry.entry_id)
    current: dict[str, CleaningZoneButton] = {}
    prefix = f"{coordinator.device.mac}{UNIQUE_PART}"

    @callback
    def sync(floors: dict[str, dict[str, Any]]) -> None:
        zones = _zones(floors)
        registry = er.async_get(hass)
        # Zones supprimées : entités retirées du registre (pas d'entité orpheline).
        for item in er.async_entries_for_config_entry(registry, entry.entry_id):
            if item.domain == "button" and item.unique_id.startswith(prefix) and item.unique_id[len(prefix):] not in zones:
                registry.async_remove(item.entity_id)
        for zone_id in [z for z in current if z not in zones]:
            del current[zone_id]
        added = []
        for zone_id, (floor, zone) in zones.items():
            if zone_id in current:
                current[zone_id].update_zone(floor, zone)
            else:
                current[zone_id] = CleaningZoneButton(coordinator, entry.entry_id, floor, zone)
                added.append(current[zone_id])
        if added:
            async_add_entities(added)

    try:
        sync(await local.async_floors())
    except Exception:  # noqa: BLE001 - les autres boutons du robot restent
        LOGGER.exception("Dreame Control : boutons des zones de nettoyage non créés")
        return
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_UPDATED.format(entry.entry_id), sync))
