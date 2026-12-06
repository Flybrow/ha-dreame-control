"""Bascule depuis Dreame Vacuum (Tasshack) : reprise des identifiants d'entités.

Quand l'utilisateur retire Dreame Vacuum, les entités Dreame Control reprennent
les identifiants d'origine (vacuum.xxx, sensor.xxx…) et leurs personnalisations :
automatisations, scripts et tableaux de bord continuent de fonctionner.

Correspondance : même clé d'entité (suffixe du unique_id après l'adresse MAC),
l'aspirateur ayant la clé du domaine de chaque intégration.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er

from ..const import DOMAIN, LOGGER
from .devices import DeviceNotFound, get_coordinator

TASSHACK_DOMAIN = "dreame_vacuum"


def register(hass: HomeAssistant) -> None:
    for handler in (ws_migration_plan, ws_migration_run):
        websocket_api.async_register_command(hass, handler)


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


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/migration/plan", vol.Required("entry_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_migration_plan(hass, connection, msg) -> None:
    try:
        connection.send_result(msg["id"], _plan(hass, msg["entry_id"]))
    except DeviceNotFound:
        connection.send_error(msg["id"], "not_found", "Unknown device")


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
    if not plan["available"]:
        connection.send_error(msg["id"], "not_found", "Dreame Vacuum is not configured for this device")
        return

    registry = er.async_get(hass)
    devices = dr.async_get(hass)
    source_id = plan["source_entry_id"]

    # 1. Personnalisations à reprendre, relevées avant la suppression.
    keep: dict[str, dict[str, Any]] = {}
    for item in plan["renames"]:
        old = registry.async_get(item["to"])
        if old:
            keep[item["to"]] = {
                "name": old.name,
                "icon": old.icon,
                "area_id": old.area_id,
                "labels": set(old.labels),
                "hidden_by": old.hidden_by,
            }
    source_devices = dr.async_entries_for_config_entry(devices, source_id)
    device_custom = (
        {"area_id": source_devices[0].area_id, "name_by_user": source_devices[0].name_by_user, "labels": set(source_devices[0].labels)}
        if source_devices
        else None
    )

    # 2. Suppression de Dreame Vacuum : libère ses identifiants d'entités.
    await hass.config_entries.async_remove(source_id)

    # 3. Les entités Dreame Control prennent les identifiants d'origine.
    done, failed = [], []
    for item in plan["renames"]:
        try:
            custom = keep.get(item["to"], {})
            registry.async_update_entity(
                item["from"],
                new_entity_id=item["to"],
                **{k: v for k, v in custom.items() if v not in (None, set())},
            )
            done.append(item["to"])
        except Exception as err:  # noqa: BLE001 - on continue et on rend compte
            LOGGER.warning("Dreame Control : bascule de %s impossible : %s", item["from"], err)
            failed.append({"entity": item["from"], "error": str(err)})

    # 4. Pièce, nom et étiquettes de l'appareil.
    if device_custom:
        for device in dr.async_entries_for_config_entry(devices, entry_id):
            devices.async_update_device(device.id, **{k: v for k, v in device_custom.items() if v not in (None, set())})

    LOGGER.info("Dreame Control : bascule terminée (%d renommées, %d en échec)", len(done), len(failed))
    connection.send_result(msg["id"], {"renamed": len(done), "failed": failed})
