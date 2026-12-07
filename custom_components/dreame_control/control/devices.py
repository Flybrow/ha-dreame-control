"""Accès aux appareils configurés (coordinateurs) et à leurs entités."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er

from ..const import DOMAIN


class DeviceNotFound(Exception):
    """Aucun appareil Dreame Control pour cet identifiant."""


def loaded_coordinators(hass: HomeAssistant) -> dict[str, Any]:
    """Coordinateurs des appareils chargés (pas ceux en échec, en cours d'arrêt ou supprimés)."""
    result = {}
    for entry_id, coordinator in hass.data.get(DOMAIN, {}).items():
        entry = hass.config_entries.async_get_entry(entry_id)
        if entry is not None and entry.state is ConfigEntryState.LOADED and coordinator.device is not None:
            result[entry_id] = coordinator
    return result


def get_coordinator(hass: HomeAssistant, entry_id: str):
    coordinator = loaded_coordinators(hass).get(entry_id)
    if coordinator is None:
        raise DeviceNotFound(entry_id)
    return coordinator


def floor_id(map_data) -> int | None:
    """Étage d'une carte : identifiant de la carte ENREGISTRÉE.

    La carte en direct a son propre map_id (ex. 17) ; saved_map_id (ex. 3) est celui de la
    carte enregistrée, le même que l'attribut selected_map_id de l'aspirateur et que les clés
    de map_data_list attendues par les commandes de carte (fusion, division, sauvegarde…).
    """
    if map_data is None:
        return None
    return getattr(map_data, "saved_map_id", None) or map_data.map_id


def same_floor(map_data, map_id: int | None) -> bool:
    """`map_id` désigne-t-il l'étage de `map_data` ?

    Les anciennes interfaces et les anciens instantanés envoient l'identifiant de la carte en
    direct : il est encore accepté. Sans identifiant ou sans carte, rien à comparer.
    """
    if map_id is None or map_data is None:
        return True
    return map_id in (floor_id(map_data), map_data.map_id)


def entities_of(hass: HomeAssistant, entry_id: str, mac: str) -> dict[str, dict[str, str]]:
    """Entités d'un appareil par plateforme, classées par clé (unique_id sans le préfixe MAC)."""
    registry = er.async_get(hass)
    prefix = f"{mac}_"
    entities: dict[str, dict[str, str]] = {}
    for item in er.async_entries_for_config_entry(registry, entry_id):
        key = item.unique_id[len(prefix):] if item.unique_id.startswith(prefix) else item.unique_id
        entities.setdefault(item.domain, {})[key] = item.entity_id
    return entities


def describe_devices(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Liste des appareils avec leurs entités, classées par clé (suffixe de unique_id)."""
    result = []
    for entry_id, coordinator in loaded_coordinators(hass).items():
        device = coordinator.device
        entities = entities_of(hass, entry_id, device.mac)
        entry = hass.config_entries.async_get_entry(entry_id)
        result.append(
            {
                "entry_id": entry_id,
                "name": entry.title if entry else device.name,
                "model": getattr(device.info, "model", None) if device.info else None,
                "firmware": getattr(device.info, "firmware_version", None) if device.info else None,
                "entities": entities,
                # Appareils du même robot (Dreame Control et, le cas échéant, Dreame Vacuum) :
                # sert à retrouver toutes les automatisations qui le concernent.
                "device_ids": _robot_device_ids(hass, entry_id, device.mac),
                "capabilities": _capabilities(device),
            }
        )
    return result


def _robot_device_ids(hass: HomeAssistant, entry_id: str, mac: str) -> list[str]:
    devices = dr.async_get(hass)
    entry_ids = [entry_id] + [
        e.entry_id for e in hass.config_entries.async_entries("dreame_vacuum") if (e.unique_id or "").lower() == mac.lower()
    ]
    return [d.id for eid in entry_ids for d in dr.async_entries_for_config_entry(devices, eid)]


# Capacités utiles à l'interface (fonctions affichées seulement si le robot les gère).
CAPABILITIES = (
    "floor_material",
    "floor_direction_cleaning",
    "segment_visibility",
    "wifi_map",
    "shortcuts",
    "backup_map",
    "camera_streaming",
    "cruising",
    "furnitures",
    "lidar_navigation",
    "ai_detection",
    "carpet_type",
    "floor_mats",
    "carpet_recognition",
)


def _capabilities(device) -> dict[str, bool]:
    cap = device.capability
    return {name: bool(getattr(cap, name, False)) for name in CAPABILITIES}
