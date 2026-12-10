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
DC_STATE = re.compile(r"dc:state:\d+")
# Gabarits de « maison vide » générés par le Planning (zone Maison, ou entités choisies) :
# seuls ceux-là sont montrés à un non-administrateur. Mêmes états que PRESENT_STATES
# (frontend/src/views/presence-rules.ts) : changer les deux ensemble.
ZONE_AWAY = "{{ states('zone.home') | int(-1) == 0 }}"
ENTITIES_AWAY = re.compile(
    r"\{\{ \[(?:'[a-z_]+\.[a-z0-9_]+'(?:, )?)+\] \| map\('states'\) \| select\('in', "
    r"\['home', 'on', 'unknown', 'unavailable'\]\) \| list \| count == 0 \}\}"
)
EXTRA_TRIGGER_KEYS = {"id", "trigger", "platform", "value_template", "entity_id", "to", "for", "enabled"}


def is_schedule(config: Any) -> bool:
    """Programmation de l'éditeur simple : toutes ses actions et conditions sont « dc:… ».

    Une programmation complétée dans HA (notification, autre entité…) n'est pas détaillée à
    un non-administrateur : elle s'affiche « personnalisée », comme pour toute autre
    automatisation que HA réserve aux administrateurs.
    """
    if not isinstance(config, dict):
        return False
    # Comme le Planning : au plus un déclencheur horaire (une ou plusieurs heures « HH:MM(:SS) »)
    # et ceux de « Plus de déclencheurs » (identifiant « dc:… ») ; pas de webhook ni autre.
    triggers = config.get("triggers", config.get("trigger"))
    triggers = triggers if isinstance(triggers, list) else [triggers]
    if not triggers or not all(isinstance(t, dict) for t in triggers):
        return False
    times = 0
    for trigger in triggers:
        kind = trigger.get("trigger", trigger.get("platform"))
        # Seulement les formes que génère le Planning : jamais un webhook (identifiant secret)
        # ou un autre déclencheur qui porterait un identifiant « dc: ».
        if trigger.get("id") == "dc:away" and kind == "template" and set(trigger) <= EXTRA_TRIGGER_KEYS:
            template = trigger.get("value_template")
            if template != ZONE_AWAY and not (isinstance(template, str) and ENTITIES_AWAY.fullmatch(template)):
                return False
            continue
        if DC_STATE.fullmatch(str(trigger.get("id", ""))) and kind == "state" and set(trigger) <= EXTRA_TRIGGER_KEYS:
            continue
        at = trigger.get("at")
        at = at if isinstance(at, list) else [at]
        if kind != "time" or not at or not all(isinstance(t, str) and TIME.fullmatch(t) for t in at):
            return False
        times += 1
    if times > 1:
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
