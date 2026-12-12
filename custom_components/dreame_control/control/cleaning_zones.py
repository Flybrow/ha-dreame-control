"""Zones de nettoyage nommées : rectangles gardés par HA, par étage (local_map.py).

Le robot ne les connaît pas : nettoyer une zone, c'est demander un nettoyage de zone
(vacuum_clean_zone) sur le rectangle droit qui la contient, comme le fait l'onglet
Nettoyage en la touchant. Lancées aussi par une action (vacuum_clean_named_zone), un
bouton par zone (zone_buttons.py), Assist et le Planning. Noms uniques par appareil,
comparés sans accents ni majuscules (names.norm) : c'est par eux qu'on les désigne.
"""

from __future__ import annotations

import inspect
import math
import secrets
from collections.abc import Iterator
from typing import Any

import voluptuous as vol

from homeassistant.const import ENTITY_MATCH_ALL
from homeassistant.core import Context, HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.service import async_extract_entity_ids

from ..const import DOMAIN
from .devices import DeviceNotFound, get_coordinator, selected_floor, vacuum_entity_id
from .legacy_names import LEGACY_NAMES, LEGACY_OTHER
from .names import norm

# Comme l'ancienne limite des meubles gardés par HA (repris sans rien perdre).
MAX_ZONES = 200
MAX_NAME = 40
# Côté minimal d'une zone de nettoyage (mm), comme l'interface (map/shapes.ts, MIN_RECT).
MIN_RECT = 400
# Zones nettoyées en une fois (limite de l'onglet Nettoyage, clean-section.ts MAX_ZONES).
MAX_CLEANED = 5

_COORD = vol.All(vol.Coerce(float), vol.Range(min=-1_000_000, max=1_000_000))
_SIZE = vol.All(vol.Coerce(float), vol.Range(min=50, max=20_000))


def _name(value: Any) -> str:
    name = vol.All(str, vol.Strip, vol.Length(min=1, max=MAX_NAME))(value)
    if not norm(name):
        raise vol.Invalid("zone name needs letters or digits")
    return name


# Zone : identifiant stable (bouton, liste), nom, centre et taille (mm), angle (degrés),
# nom affiché ou non sur la carte.
ZONE = vol.Schema(
    {
        vol.Required("id"): vol.Match(r"^[0-9a-z]{6,32}$"),
        vol.Required("name"): _name,
        vol.Required("x"): _COORD,
        vol.Required("y"): _COORD,
        vol.Required("width"): _SIZE,
        vol.Required("height"): _SIZE,
        vol.Optional("angle", default=0): vol.All(vol.Coerce(float), vol.Range(min=-360, max=360)),
        vol.Optional("show_name", default=False): bool,
    }
)


def _unique_ids(zones: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if len({z["id"] for z in zones}) != len(zones):
        raise vol.Invalid("duplicate zone id")
    return zones


ZONES = vol.All([ZONE], vol.Length(max=MAX_ZONES), _unique_ids)


def iter_zones(floors: dict[str, dict[str, Any]]) -> Iterator[tuple[int, dict[str, Any]]]:
    """(étage, zone) de toutes les zones de l'appareil."""
    for floor, content in floors.items():
        for zone in content.get("zones") or []:
            yield int(floor), zone


class DuplicateName(Exception):
    """Deux zones du même appareil portent le même nom."""

    def __init__(self, name: str) -> None:
        super().__init__(name)
        self.name = name


def check_names(floors: dict[str, dict[str, Any]], floor: int, zones: list[dict[str, Any]]) -> None:
    """Noms uniques sur tout l'appareil (autres étages compris) ; sinon DuplicateName.
    Identifiants aussi (un bouton par identifiant) ; sinon vol.Invalid."""
    seen: set[str] = set()
    others = [z for f, z in iter_zones(floors) if f != floor]
    if {z["id"] for z in others} & {z["id"] for z in zones}:
        raise vol.Invalid("zone id used on another floor")
    for zone in [*others, *zones]:
        key = norm(zone["name"])
        if key in seen:
            raise DuplicateName(zone["name"])
        seen.add(key)


def new_id() -> str:
    return secrets.token_hex(6)


def from_legacy(floors: dict[str, dict[str, Any]], language: str) -> bool:
    """Anciens meubles gardés par HA → zones nommées (libellé qu'affichait l'interface,
    numéroté s'il se répète). Modifie `floors` ; True s'il y avait quelque chose à reprendre."""
    lang = language.split("-")[0] if language.split("-")[0] in LEGACY_NAMES else "en"
    changed = False
    used = {norm(z["name"]) for _floor, z in iter_zones(floors)}
    for key in sorted(floors):
        content = floors[key]
        legacy = content.pop("furnitures", None)
        if legacy is None:
            continue
        changed = True
        zones = list(content.get("zones") or [])
        for item in legacy:
            base = LEGACY_NAMES[lang].get(item.get("type"), LEGACY_OTHER[lang])
            name, n = base, 1
            while norm(name) in used:
                n += 1
                name = f"{base} {n}"
            used.add(norm(name))
            zones.append(
                {
                    "id": new_id(),
                    "name": name,
                    "x": item["x"],
                    "y": item["y"],
                    "width": item["width"],
                    "height": item["height"],
                    "angle": item.get("angle", 0),
                    "show_name": False,
                }
            )
        if zones:
            content["zones"] = zones
    for key in [k for k, c in floors.items() if not c]:
        del floors[key]
    return changed


def _round(value: float) -> int:
    # Comme Math.round de l'interface (moitiés vers le haut), pas l'arrondi bancaire.
    return math.floor(value + 0.5)


def zone_rect(zone: dict[str, Any]) -> list[int]:
    """Rectangle droit (mm) contenant la zone tournée, agrandi jusqu'à la taille minimale :
    le même que l'onglet Nettoyage (map/object-zone.ts, zoneOf(boxBounds))."""
    a = math.radians(zone.get("angle") or 0)
    hw = abs(zone["width"] / 2 * math.cos(a)) + abs(zone["height"] / 2 * math.sin(a))
    hh = abs(zone["width"] / 2 * math.sin(a)) + abs(zone["height"] / 2 * math.cos(a))

    def grow(lo: float, hi: float) -> tuple[int, int]:
        if hi - lo >= MIN_RECT:
            return _round(lo), _round(hi)
        c = (lo + hi) / 2
        return _round(c - MIN_RECT / 2), _round(c + MIN_RECT / 2)

    x0, x1 = grow(zone["x"] - hw, zone["x"] + hw)
    y0, y1 = grow(zone["y"] - hh, zone["y"] + hh)
    return [x0, y0, x1, y1]


def find_zone(floors: dict[str, dict[str, Any]], name: str) -> tuple[int, dict[str, Any]] | None:
    """(étage, zone) de ce nom (sans accents ni majuscules), sur n'importe quel étage."""
    key = norm(name)
    return next(((floor, zone) for floor, zone in iter_zones(floors) if norm(zone["name"]) == key), None)


def _error(key: str, **placeholders: str) -> ServiceValidationError:
    return ServiceValidationError(translation_domain=DOMAIN, translation_key=key, translation_placeholders=placeholders)


async def async_clean_zones(
    hass: HomeAssistant, entry_id: str, names: list[str], repeats: int = 1, context: Context | None = None
) -> list[str]:
    """Nettoie les zones nommées de l'appareil ; renvoie leurs noms tels qu'enregistrés.

    Seules les zones de l'étage sélectionné sur le robot sont nettoyables (sinon le robot
    nettoierait l'emplacement sur une autre carte).
    """
    from .local_map import get_local_map

    coordinator = get_coordinator(hass, entry_id)
    floors = await get_local_map(hass, entry_id).async_floors()
    selected = selected_floor(coordinator.device)
    rects, found = [], []
    for name in names:
        match = find_zone(floors, name)
        if match is None:
            raise _error("zone_not_found", zone=name)
        floor, zone = match
        if selected is not None and floor != selected:
            raise _error("zone_other_floor", zone=zone["name"])
        rects.append(zone_rect(zone))
        found.append(zone["name"])
    vacuum = vacuum_entity_id(hass, entry_id)
    if vacuum is None:
        raise _error("zone_no_vacuum")
    await hass.services.async_call(
        DOMAIN, "vacuum_clean_zone", {"entity_id": vacuum, "zone": rects, "repeats": repeats}, blocking=True, context=context
    )
    return found


SERVICE_CLEAN_NAMED_ZONE = "vacuum_clean_named_zone"
# Cible au choix de l'éditeur d'actions de HA : entités, appareils, pièces, étiquettes.
SERVICE_SCHEMA = cv.make_entity_service_schema(
    {
        vol.Required("zone"): vol.All(vol.Any(str, [str]), lambda v: [v] if isinstance(v, str) else v, vol.Length(min=1, max=MAX_CLEANED)),
        vol.Optional("repeats", default=1): vol.All(vol.Coerce(int), vol.Range(min=1, max=3)),
    }
)


async def _target_entities(hass: HomeAssistant, call: ServiceCall) -> set[str]:
    """Entités visées (appareils, pièces… développés) ; signature de HA selon sa version."""
    if "hass" in inspect.signature(async_extract_entity_ids).parameters:
        return await async_extract_entity_ids(hass, call)
    return await async_extract_entity_ids(call)


@callback
def register_service(hass: HomeAssistant) -> None:
    """Action dreame_control.vacuum_clean_named_zone : zones désignées par leur nom."""

    async def handle(call: ServiceCall) -> None:
        registry = er.async_get(hass)

        def dreame_entry(entity_id: str) -> str | None:
            item = registry.async_get(entity_id)
            entry = hass.config_entries.async_get_entry(item.config_entry_id) if item and item.config_entry_id else None
            return entry.entry_id if item and item.domain == "vacuum" and entry and entry.domain == DOMAIN else None

        # Entité nommée qui n'est pas un aspirateur Dreame Control : erreur de l'utilisateur.
        named = call.data.get("entity_id")
        if isinstance(named, list) and any(dreame_entry(e) is None for e in named):
            raise _error("zone_no_vacuum")
        # « all » : tous les aspirateurs (« none » : aucun). Appareil, pièce, étiquette :
        # développés en toutes leurs entités (boutons, capteurs, lumières…) ; seuls les
        # aspirateurs Dreame Control comptent.
        if named == ENTITY_MATCH_ALL:
            candidates = [e.entity_id for e in registry.entities.values() if e.domain == "vacuum" and e.platform == DOMAIN]
        else:
            candidates = await _target_entities(hass, call)
        entries = sorted({entry_id for e in candidates if (entry_id := dreame_entry(e))})
        if not entries:
            raise _error("zone_no_vacuum")
        for entry_id in entries:
            try:
                await async_clean_zones(hass, entry_id, call.data["zone"], call.data["repeats"], call.context)
            except DeviceNotFound as err:
                raise _error("zone_no_vacuum") from err

    hass.services.async_register(DOMAIN, SERVICE_CLEAN_NAMED_ZONE, handle, schema=SERVICE_SCHEMA)
