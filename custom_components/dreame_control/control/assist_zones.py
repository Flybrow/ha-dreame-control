"""Commandes vocales des zones de nettoyage nommées : « Nettoie la zone canapé »,
« Clean the sofa zone twice ».

Le mot « zone » est obligatoire : une zone ne prend jamais une phrase de pièce ni une
autre intention de HA. Comme pour les pièces, les phrases ne reconnaissent que les noms
connus (réenregistrées quand les zones changent) ; une zone par phrase.
"""

from __future__ import annotations

import re
from typing import Any

from homeassistant.const import EVENT_STATE_CHANGED
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from ..const import LOGGER
from .assist import ROOM_REPEATS, ROOM_VERBS, _parse_rooms, name_alternatives, rooms_text, sentences_compile
from .cleaning_zones import async_clean_zones, find_zone
from .devices import loaded_coordinators
from .local_map import SIGNAL_ANY_UPDATED, get_local_map
from .ws_util import error_text

ZONE_ANSWERS = {
    "fr": {
        "zone": "C'est parti : zone {zone}.",
        "unknown": "Je ne trouve pas la zone « {text} ».",
        "other_floor": "La zone {zone} est sur un autre étage que celui du robot.",
        "several": "Plusieurs aspirateurs ont une zone de ce nom : utilisez Home Assistant pour choisir lequel.",
        "failed": "L'aspirateur n'a pas pu exécuter la commande : {error}",
    },
    "en": {
        "zone": "Starting: {zone} zone.",
        "unknown": "I can't find the zone “{text}”.",
        "other_floor": "The {zone} zone is on another floor than the robot's.",
        "several": "Several vacuums have a zone with this name: use Home Assistant to choose one.",
        "failed": "The vacuum could not run the command: {error}",
    },
}


def zone_sentences(names: set[str]) -> list[str]:
    """Phrases de nettoyage de zones, limitées aux noms donnés (vide : aucune phrase)."""
    zone = name_alternatives(names)
    if zone is None:
        return []
    return [
        f"{ROOM_VERBS['fr']} [la ]zone {zone}{ROOM_REPEATS['fr']}",
        f"{ROOM_VERBS['en']} [the ]zone {zone}{ROOM_REPEATS['en']}",
        f"{ROOM_VERBS['en']} [the ]{zone} zone{ROOM_REPEATS['en']}",
    ]


def zone_request(sentence: str) -> tuple[str, int]:
    """Phrase reconnue → (nom de zone normalisé, passages)."""
    names, repeats = _parse_rooms(rooms_text(sentence), split=False, strip=False)
    words = names[0] if names else ""
    # « la zone X » ou « the X zone » : un seul « zone » retiré (le nom peut en contenir un).
    stripped = re.sub(r"^(?:(?:la|the) )?zone ", "", words, count=1)
    if stripped != words:
        words = stripped
    elif words.endswith(" zone"):
        words = re.sub(r"^the ", "", words[: -len(" zone")], count=1)
    return words.strip(), repeats


async def _device_floors(hass: HomeAssistant) -> dict[str, dict[str, dict[str, Any]]]:
    return {entry_id: await get_local_map(hass, entry_id).async_floors() for entry_id in loaded_coordinators(hass)}


async def known_zone_names(hass: HomeAssistant) -> set[str]:
    return {z["name"] for floors in (await _device_floors(hass)).values() for c in floors.values() for z in c.get("zones") or []}


async def zones_reply(hass: HomeAssistant, sentence: str, answers: dict[str, str]) -> str:
    name, repeats = zone_request(sentence)
    found = [(entry_id, match) for entry_id, floors in (await _device_floors(hass)).items() if (match := find_zone(floors, name))]
    if not found:
        return answers["unknown"].format(text=name)
    if len(found) > 1:
        return answers["several"]
    entry_id, (_floor, zone) = found[0]
    try:
        await async_clean_zones(hass, entry_id, [zone["name"]], repeats)
    except ServiceValidationError as err:
        if err.translation_key == "zone_other_floor":
            return answers["other_floor"].format(zone=zone["name"])
        return answers["failed"].format(error=error_text(err))
    except Exception as err:  # noqa: BLE001 - réponse vocale plutôt qu'une erreur muette
        LOGGER.warning("Dreame Control : commande vocale de zone en échec : %s", err)
        return answers["failed"].format(error=error_text(err))
    return answers["zone"].format(zone=zone["name"])


def async_setup_zone_sentences(hass: HomeAssistant, manager, lang_of) -> CALLBACK_TYPE:
    """Phrases de zones inscrites auprès du gestionnaire de conversation, tenues à jour."""
    state: dict[str, Any] = {"names": frozenset(), "unsub": None}

    async def on_zone(user_input, result) -> str | None:
        return await zones_reply(hass, str(user_input.text), ZONE_ANSWERS[lang_of(user_input)])

    async def refresh() -> None:
        names = frozenset(await known_zone_names(hass))
        if names == state["names"]:
            return
        if state["unsub"]:
            state["unsub"]()
            state["unsub"] = None
        state["names"] = names
        if (sentences := zone_sentences(set(names))) and sentences_compile(sentences):
            state["unsub"] = manager.register_trigger(sentences, on_zone)

    @callback
    def schedule(*_args) -> None:
        hass.async_create_task(refresh())

    @callback
    def vacuum_changed(event_data) -> bool:
        # Comme pour les pièces : un appareil chargé ou retiré change l'état de son aspirateur
        # (relecture peu coûteuse : zones en mémoire, rien n'est réinscrit sans changement).
        return str(event_data.get("entity_id", "")).startswith("vacuum.")

    unsubs = [
        async_dispatcher_connect(hass, SIGNAL_ANY_UPDATED, schedule),
        hass.bus.async_listen(EVENT_STATE_CHANGED, schedule, event_filter=vacuum_changed),
    ]
    schedule()

    def unregister() -> None:
        for unsub in unsubs:
            unsub()
        if state["unsub"]:
            state["unsub"]()
            state["unsub"] = None

    return unregister
