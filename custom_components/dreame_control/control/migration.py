"""Bascule depuis Dreame Vacuum (Tasshack) : reprise des identifiants d'entités.

Quand l'utilisateur retire Dreame Vacuum, les entités Dreame Control reprennent
les identifiants d'origine (vacuum.xxx, sensor.xxx…) et leurs personnalisations :
automatisations, scripts et tableaux de bord continuent de fonctionner.

Correspondance : même clé d'entité (suffixe du unique_id après l'adresse MAC),
l'aspirateur ayant la clé du domaine de chaque intégration.

Reprenable : le plan et les personnalisations sont enregistrés avant la
suppression de Dreame Vacuum. Si Home Assistant s'arrête au milieu, la bascule
reprend là où elle en était (renommages déjà faits ignorés).
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.storage import Store

from ..const import DOMAIN, LOGGER
from .devices import DeviceNotFound, get_coordinator

TASSHACK_DOMAIN = "dreame_vacuum"
STORAGE_VERSION = 1


def register(hass: HomeAssistant) -> None:
    for handler in (ws_migration_plan, ws_migration_run):
        websocket_api.async_register_command(hass, handler)


def _store(hass: HomeAssistant, entry_id: str) -> Store[dict[str, Any]]:
    return Store(hass, STORAGE_VERSION, f"{DOMAIN}.migration.{entry_id}")


def _key(unique_id: str, mac: str, domain: str) -> str:
    key = unique_id[len(mac) + 1 :] if unique_id.startswith(f"{mac}_") else unique_id
    return "__vacuum__" if key == domain else key


def _plan(hass: HomeAssistant, entry_id: str) -> dict[str, Any]:
    device = get_coordinator(hass, entry_id).device
    mac = device.mac
    registry = er.async_get(hass)
    source = next(
        (e for e in hass.config_entries.async_entries(TASSHACK_DOMAIN) if (e.unique_id or "").lower() == mac.lower()),
        None,
    )
    if source is None:
        return {"available": False}

    old = {_key(e.unique_id, mac, TASSHACK_DOMAIN): e for e in er.async_entries_for_config_entry(registry, source.entry_id)}
    new = {_key(e.unique_id, mac, DOMAIN): e for e in er.async_entries_for_config_entry(registry, entry_id)}
    renames = [
        {"key": key, "from": new[key].entity_id, "to": old[key].entity_id}
        for key in sorted(set(old) & set(new))
        if new[key].entity_id != old[key].entity_id
    ]
    return {
        "available": True,
        "source_entry_id": source.entry_id,
        "source_title": source.title,
        "renames": renames,
        "unmatched": sorted(k for k in old if k not in new),
    }


def _customizations(hass: HomeAssistant, plan: dict[str, Any]) -> dict[str, Any]:
    """Personnalisations à reprendre (format enregistrable en JSON)."""
    registry = er.async_get(hass)
    devices = dr.async_get(hass)
    entities: dict[str, dict[str, Any]] = {}
    for item in plan["renames"]:
        old = registry.async_get(item["to"])
        if old:
            entities[item["to"]] = {
                "name": old.name,
                "icon": old.icon,
                "area_id": old.area_id,
                "labels": sorted(old.labels),
                "hidden_by": old.hidden_by.value if old.hidden_by else None,
            }
    source_devices = dr.async_entries_for_config_entry(devices, plan["source_entry_id"])
    device = (
        {
            "area_id": source_devices[0].area_id,
            "name_by_user": source_devices[0].name_by_user,
            "labels": sorted(source_devices[0].labels),
        }
        if source_devices
        else None
    )
    return {"entities": entities, "device": device}


def _changes(custom: dict[str, Any]) -> dict[str, Any]:
    """Valeurs renseignées seulement, dans les types attendus par les registres."""
    changes = {k: v for k, v in custom.items() if v not in (None, [])}
    if "labels" in changes:
        changes["labels"] = set(changes["labels"])
    if "hidden_by" in changes:
        changes["hidden_by"] = er.RegistryEntryHider(changes["hidden_by"])
    return changes


def _apply(hass: HomeAssistant, entry_id: str, pending: dict[str, Any]) -> tuple[list[str], list[dict[str, str]]]:
    """Renommages et personnalisations ; déjà faits (reprise) = ignorés."""
    registry = er.async_get(hass)
    devices = dr.async_get(hass)
    done, failed = [], []
    for item in pending["renames"]:
        current = registry.async_get(item["to"])
        if current is not None and current.config_entry_id == entry_id:
            done.append(item["to"])
            continue
        try:
            custom = pending["custom"]["entities"].get(item["to"], {})
            registry.async_update_entity(item["from"], new_entity_id=item["to"], **_changes(custom))
            done.append(item["to"])
        except Exception as err:  # noqa: BLE001 - on continue et on rend compte
            LOGGER.warning("Dreame Control : bascule de %s impossible : %s", item["from"], err)
            failed.append({"entity": item["from"], "error": str(err)})

    if device_custom := pending["custom"]["device"]:
        for device in dr.async_entries_for_config_entry(devices, entry_id):
            devices.async_update_device(device.id, **_changes(device_custom))
    return done, failed


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/migration/plan", vol.Required("entry_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_migration_plan(hass, connection, msg) -> None:
    try:
        plan = _plan(hass, msg["entry_id"])
    except DeviceNotFound:
        connection.send_error(msg["id"], "not_found", "Unknown device")
        return
    if not plan["available"] and (pending := await _store(hass, msg["entry_id"]).async_load()):
        # Bascule interrompue après la suppression de Dreame Vacuum : à terminer.
        plan = {
            "available": True,
            "resume": True,
            "source_title": pending.get("source_title"),
            "renames": pending["renames"],
            "unmatched": [],
        }
    connection.send_result(msg["id"], plan)


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/migration/run", vol.Required("entry_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_migration_run(hass, connection, msg) -> None:
    entry_id = msg["entry_id"]
    try:
        plan = _plan(hass, entry_id)
    except DeviceNotFound:
        connection.send_error(msg["id"], "not_found", "Unknown device")
        return
    store = _store(hass, entry_id)

    if plan["available"]:
        # 1. Plan et personnalisations enregistrés avant toute suppression.
        pending = {
            "source_title": plan["source_title"],
            "renames": plan["renames"],
            "custom": _customizations(hass, plan),
        }
        await store.async_save(pending)
        # 2. Suppression de Dreame Vacuum : libère ses identifiants d'entités.
        await hass.config_entries.async_remove(plan["source_entry_id"])
    else:
        pending = await store.async_load()
        if not pending:
            connection.send_error(msg["id"], "not_found", "Dreame Vacuum is not configured for this device")
            return
        LOGGER.info("Dreame Control : reprise d'une bascule interrompue")

    # 3. et 4. Identifiants d'origine, personnalisations des entités et de l'appareil.
    done, failed = _apply(hass, entry_id, pending)
    await store.async_remove()
    LOGGER.info("Dreame Control : bascule terminée (%d renommées, %d en échec)", len(done), len(failed))
    connection.send_result(msg["id"], {"renamed": len(done), "failed": failed})
