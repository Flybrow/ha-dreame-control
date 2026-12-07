"""Programmations du robot en lecture seule, y compris pour un utilisateur non administrateur.

L'onglet Planning lit la configuration des automatisations liées au robot pour reconnaître
les programmations de l'éditeur simple (heure, jours, pièces, étage). Les commandes de HA
qui la donnent (`automation/config`, `config/automation/config/<id>`) sont réservées aux
administrateurs : pour un membre du foyer, chaque programmation apparaissait « personnalisée »,
sans heure, et « Lancer » perdait la protection contre les pièces d'un autre étage.

Seules les automatisations qui désignent un appareil du robot (Dreame Control et, avant la
bascule, Dreame Vacuum) ou l'une de ses entités sont renvoyées : mêmes règles que la
recherche « éléments liés » de HA (`search/related`) qu'utilise l'interface pour un
administrateur. Aucune écriture.
"""

from __future__ import annotations

import re
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .devices import DeviceNotFound, get_coordinator, robot_device_ids

try:  # HassKey de l'entité composant (HA 2024.x et plus récents)
    from homeassistant.components.automation import DATA_COMPONENT as _AUTOMATIONS
except ImportError:  # pragma: no cover - ancienne API : même clé, sous forme de texte
    _AUTOMATIONS = "automation"


# Clés renvoyées pour une programmation (pas de `variables`, `description`… ajoutés dans HA).
SCHEDULE_KEYS = ("id", "alias", "triggers", "trigger", "conditions", "condition", "actions", "action", "mode")
TIME = re.compile(r"\d{1,2}:\d{2}(:\d{2})?")


def is_schedule(config: Any) -> bool:
    """Programmation de l'éditeur simple : toutes ses actions et conditions sont « dc:… ».

    Une programmation complétée dans HA (notification, autre entité…) n'est pas détaillée à
    un non-administrateur : elle s'affiche « personnalisée », comme pour toute autre
    automatisation que HA réserve aux administrateurs.
    """
    if not isinstance(config, dict):
        return False
    # Un seul déclencheur horaire « HH:MM(:SS) », comme le Planning (pas de webhook, d'entité…).
    triggers = config.get("triggers", config.get("trigger"))
    triggers = triggers if isinstance(triggers, list) else [triggers]
    if len(triggers) != 1 or not isinstance(triggers[0], dict):
        return False
    trigger = triggers[0]
    kind = trigger.get("trigger", trigger.get("platform"))
    if kind != "time" or not isinstance(trigger.get("at"), str) or not TIME.fullmatch(trigger["at"]):
        return False
    items: list[Any] = []
    for key in ("actions", "action", "conditions", "condition"):
        value = config.get(key)
        if value is not None:
            items.extend(value if isinstance(value, list) else [value])
    return bool(items) and all(isinstance(item, dict) and str(item.get("alias", "")).startswith("dc:") for item in items)


def register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_schedules_list)


def robot_automations(hass: HomeAssistant, entry_id: str, mac: str) -> list[dict[str, Any]]:
    """Automatisations liées aux appareils du robot ou à leurs entités, avec leur configuration."""
    from homeassistant.components.automation import automations_with_device, automations_with_entity

    registry = er.async_get(hass)
    found: set[str] = set()
    for device_id in robot_device_ids(hass, entry_id, mac):
        found.update(automations_with_device(hass, device_id))
        for entity in er.async_entries_for_device(registry, device_id, include_disabled_entities=True):
            found.update(automations_with_entity(hass, entity.entity_id))
    component = hass.data.get(_AUTOMATIONS)
    result = []
    for entity_id in sorted(found):
        entity = component.get_entity(entity_id) if component is not None else None
        if entity is None:
            continue
        # Configuration telle qu'écrite (comme `automation/config`) ; None si absente.
        raw = getattr(entity, "raw_config", None)
        state = hass.states.get(entity_id)
        name = (state.attributes.get("friendly_name") if state else None) or (raw or {}).get("alias") or entity_id
        # Seules les programmations Dreame Control (repères « dc: ») sont détaillées : une autre
        # automatisation liée au robot peut contenir d'autres entités ou des cibles de
        # notification que HA réserve aux administrateurs.
        config = {k: raw[k] for k in SCHEDULE_KEYS if k in raw} if is_schedule(raw) else None
        result.append({"entity_id": entity_id, "id": entity.unique_id, "name": str(name), "config": config})
    return result


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/schedules/list", vol.Required("entry_id"): str})
@callback
def ws_schedules_list(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    try:
        device = get_coordinator(hass, msg["entry_id"]).device
    except DeviceNotFound:
        connection.send_error(msg["id"], "not_found", "Unknown device")
        return
    connection.send_result(msg["id"], {"automations": robot_automations(hass, msg["entry_id"], device.mac)})
