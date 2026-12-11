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
# Bascule en cours, par appareil : un double clic ne la lance pas deux fois.
DATA_RUNNING = f"{DOMAIN}_migration_running"
# Alias « nom calculé » du registre HA (None une fois enregistré en JSON).
_COMPUTED_NAME = getattr(er, "COMPUTED_NAME", None)


def register(hass: HomeAssistant) -> None:
    for handler in (ws_migration_plan, ws_migration_run):
        websocket_api.async_register_command(hass, handler)


def _store(hass: HomeAssistant, entry_id: str) -> Store[dict[str, Any]]:
    return Store(hass, STORAGE_VERSION, f"{DOMAIN}.migration.{entry_id}")


async def async_remove_migration(hass: HomeAssistant, entry_id: str) -> None:
    """Appareil supprimé : plus de bascule à reprendre pour lui."""
    await _store(hass, entry_id).async_remove()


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

    # Clé = (plateforme, suffixe) : l'amont réutilise un même suffixe sur plusieurs plateformes
    # (self_clean en bouton ET en interrupteur…) ; le suffixe seul en écraserait une.
    old = {
        (e.domain, _key(e.unique_id, mac, TASSHACK_DOMAIN)): e
        for e in er.async_entries_for_config_entry(registry, source.entry_id)
    }
    new = {(e.domain, _key(e.unique_id, mac, DOMAIN)): e for e in er.async_entries_for_config_entry(registry, entry_id)}
    renames = [
        {"key": f"{key[0]}.{key[1]}", "from": new[key].entity_id, "to": old[key].entity_id}
        for key in sorted(set(old) & set(new))
        if new[key].entity_id != old[key].entity_id
    ]
    return {
        "available": True,
        "source_entry_id": source.entry_id,
        "source_title": source.title,
        "renames": renames,
        # Identifiants d'entités de Dreame Vacuum sans équivalent (affichés avant la bascule).
        "unmatched": sorted(e.entity_id for k, e in old.items() if k not in new),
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
                # Seuls les choix de l'utilisateur : une entité désactivée ou masquée parce que
                # Dreame Vacuum l'était (config_entry, integration, device…) ne doit pas le rester.
                "hidden_by": old.hidden_by.value if old.hidden_by is er.RegistryEntryHider.USER else None,
                "disabled_by": old.disabled_by.value if old.disabled_by is er.RegistryEntryDisabler.USER else None,
                # Activée sous Dreame Vacuum (ex. capteur désactivé par défaut que l'utilisateur
                # avait activé) : l'entité Dreame Control désactivée par défaut est réactivée.
                "enabled": old.disabled_by is None,
                # « Afficher comme » (classe choisie par l'utilisateur, distincte de celle de
                # l'intégration) et catégories.
                "device_class": old.device_class,
                "categories": dict(old.categories),
                # Alias vocaux et options (exposition à Assist, unités, précision…).
                "aliases": [None if a is _COMPUTED_NAME else a for a in old.aliases],
                "options": {domain: dict(values) for domain, values in old.options.items()},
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
    """Valeurs renseignées seulement, dans les types attendus par les registres.

    Les options d'entité ne passent pas par là (mise à jour à part, domaine par domaine).
    """
    changes = {k: v for k, v in custom.items() if v not in (None, [], {}) and k not in ("options", "enabled")}
    if "labels" in changes:
        changes["labels"] = set(changes["labels"])
    if "hidden_by" in changes:
        changes["hidden_by"] = er.RegistryEntryHider(changes["hidden_by"])
    if "disabled_by" in changes:
        changes["disabled_by"] = er.RegistryEntryDisabler(changes["disabled_by"])
    if "aliases" in changes:
        # None = alias « nom calculé » (rétabli seulement si cette version de HA le connaît).
        changes["aliases"] = [
            _COMPUTED_NAME if alias is None else alias
            for alias in changes["aliases"]
            if alias is not None or _COMPUTED_NAME is not None
        ]
    return changes


def _apply(hass: HomeAssistant, entry_id: str, pending: dict[str, Any]) -> tuple[list[str], list[dict[str, str]]]:
    """Renommages et personnalisations ; à la reprise, un renommage déjà fait n'est pas
    refait, mais personnalisations et options sont réappliquées (idempotent)."""
    registry = er.async_get(hass)
    devices = dr.async_get(hass)
    done, failed = [], []
    for item in pending["renames"]:
        custom = pending["custom"]["entities"].get(item["to"], {})
        try:
            current = registry.async_get(item["to"])
            renamed = current is not None and current.config_entry_id == entry_id
            target = current if renamed else registry.async_get(item["from"])
            changes = _changes(custom)
            if custom.get("enabled") and target and target.disabled_by is er.RegistryEntryDisabler.INTEGRATION:
                changes["disabled_by"] = None
            if not renamed:
                registry.async_update_entity(item["from"], new_entity_id=item["to"], **changes)
            elif changes:
                # Reprise : déjà renommée, mais ses personnalisations ou options avaient pu
                # échouer ; on les réapplique (mêmes valeurs : sans effet si déjà en place).
                registry.async_update_entity(item["to"], **changes)
            for domain, options in (custom.get("options") or {}).items():
                registry.async_update_entity_options(item["to"], domain, options)
            done.append(item["to"])
        except Exception as err:  # noqa: BLE001 - on continue et on rend compte
            LOGGER.warning("Dreame Control : bascule de %s impossible : %s", item["from"], err)
            failed.append({"entity": item["from"], "error": str(err)})

    if device_custom := pending["custom"]["device"]:
        for device in dr.async_entries_for_config_entry(devices, entry_id):
            # Comme une entité : un échec est rendu dans le compte rendu, la bascule continue.
            try:
                devices.async_update_device(device.id, **_changes(device_custom))
            except Exception as err:  # noqa: BLE001 - on continue et on rend compte
                LOGGER.warning("Dreame Control : personnalisation de l'appareil impossible : %s", err)
                failed.append({"entity": device.name_by_user or device.name or device.id, "error": str(err)})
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
    running: set[str] = hass.data.setdefault(DATA_RUNNING, set())
    if entry_id in running:
        connection.send_error(msg["id"], "already_running", "The switch is already running")
        return
    running.add(entry_id)
    try:
        await _run(hass, connection, msg, entry_id)
    finally:
        running.discard(entry_id)


async def _run(hass, connection, msg, entry_id: str) -> None:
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
    if failed:
        # Reprise possible plus tard (après un redémarrage) pour les seules entités restantes.
        left = {f["entity"] for f in failed}
        pending["renames"] = [r for r in pending["renames"] if r["from"] in left]
        await store.async_save(pending)
    else:
        await store.async_remove()
    LOGGER.info("Dreame Control : bascule terminée (%d renommées, %d en échec)", len(done), len(failed))
    connection.send_result(msg["id"], {"renamed": len(done), "failed": failed})
