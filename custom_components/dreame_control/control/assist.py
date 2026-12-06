"""Commandes vocales Assist : « Nettoie la cuisine », « Aspire le salon deux fois »…

Les phrases sont enregistrées comme déclencheurs du gestionnaire de conversation
(même mécanisme que le déclencheur « phrase » des automatisations). Les noms de
pièces sont comparés sans accents ni majuscules ; plusieurs pièces possibles.
"""

from __future__ import annotations

import re
import unicodedata

from homeassistant.core import CALLBACK_TYPE, HomeAssistant

from ..const import DOMAIN, LOGGER

ROOM_SENTENCES = [
    # Français
    "(nettoie|nettoyer|aspire|aspirer|lave|laver) [la |le |les |l'|la pièce |le |dans la |dans le ]{rooms}",
    # English
    "(clean|vacuum|mop) [the ]{rooms}",
]
START = ["(lance|démarre|démarrer|lancer) [l'|le ](aspirateur|robot)", "start [the ](vacuum|robot)"]
STOP = ["(arrête|stoppe|arrêter) [l'|le ](aspirateur|robot)", "stop [the ](vacuum|robot)"]
DOCK = [
    "(renvoie|ramène|renvoyer) [l'|le ](aspirateur|robot) [à la ]base",
    "[l'|le ](aspirateur|robot) à la base",
    "send [the ](vacuum|robot) (home|to [the ]dock)",
]

REPEATS = {"deux": 2, "2": 2, "two": 2, "twice": 2, "trois": 3, "3": 3, "three": 3}
ANSWERS = {
    "fr": {"rooms": "C'est parti : {rooms}.", "unknown": "Je ne trouve pas la pièce « {text} ».", "start": "Nettoyage lancé.", "stop": "Aspirateur arrêté.", "dock": "Retour à la base."},
    "en": {"rooms": "Starting: {rooms}.", "unknown": "I can't find the room “{text}”.", "start": "Cleaning started.", "stop": "Vacuum stopped.", "dock": "Going back to the dock."},
}


def _norm(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower())
    return re.sub(r"[^a-z0-9 ]", " ", "".join(c for c in text if unicodedata.category(c) != "Mn")).strip()


def _lang(user_input) -> str:
    return "fr" if str(getattr(user_input, "language", "") or "").startswith("fr") else "en"


def _vacuums(hass: HomeAssistant):
    """(coordinateur, entity_id de l'aspirateur) de chaque appareil."""
    from homeassistant.helpers import entity_registry as er

    registry = er.async_get(hass)
    for entry_id, coordinator in hass.data.get(DOMAIN, {}).items():
        for item in er.async_entries_for_config_entry(registry, entry_id):
            if item.domain == "vacuum":
                yield coordinator, item.entity_id


def _parse_rooms(text: str) -> tuple[list[str], int]:
    words = _norm(text)
    repeats = 1
    match = re.search(r"\b(\w+) fois\b|\b(\w+) times\b|\btwice\b", words)
    if match:
        word = match.group(1) or match.group(2) or "twice"
        repeats = REPEATS.get(word, 1)
        words = words[: match.start()].strip()
    parts = [p.strip() for p in re.split(r"\b(?:et|and|puis|then)\b|,", words) if p.strip()]
    cleaned = [re.sub(r"^(la|le|les|l|the|dans)\s+", "", p) for p in parts]
    return cleaned, repeats


def async_setup_assist(hass: HomeAssistant) -> CALLBACK_TYPE | None:
    try:
        from homeassistant.components.conversation.agent_manager import get_agent_manager
    except ImportError:  # API interne : absente sur cette version de HA
        LOGGER.info("Dreame Control : commandes vocales indisponibles sur cette version de Home Assistant")
        return None

    async def on_rooms(user_input, result) -> str | None:
        answers = ANSWERS[_lang(user_input)]
        text = str(result.entities["rooms"].value) if "rooms" in result.entities else ""
        names, repeats = _parse_rooms(text)
        for _, vacuum in _vacuums(hass):
            state = hass.states.get(vacuum)
            rooms = (state.attributes.get("rooms") or {}) if state else {}
            # Noms traduits par l'intégration (attribut « rooms » de l'aspirateur).
            by_name = {_norm(r["name"]): (r["id"], r["name"]) for lst in rooms.values() for r in lst}
            found = [by_name[n] for n in names if n in by_name]
            if found and len(found) == len(names):
                await hass.services.async_call(
                    DOMAIN,
                    "vacuum_clean_segment",
                    {"entity_id": vacuum, "segments": [i for i, _ in found], "repeats": repeats},
                    blocking=True,
                )
                return answers["rooms"].format(rooms=", ".join(n for _, n in found))
        return answers["unknown"].format(text=text)

    def simple(service: str, key: str):
        async def handler(user_input, result) -> str | None:
            for _, vacuum in _vacuums(hass):
                await hass.services.async_call("vacuum", service, {"entity_id": vacuum}, blocking=True)
                return ANSWERS[_lang(user_input)][key]
            return None

        return handler

    manager = get_agent_manager(hass)
    unsubs = [
        manager.register_trigger(ROOM_SENTENCES, on_rooms),
        manager.register_trigger(START, simple("start", "start")),
        manager.register_trigger(STOP, simple("stop", "stop")),
        manager.register_trigger(DOCK, simple("return_to_base", "dock")),
    ]

    def unregister() -> None:
        for unsub in unsubs:
            unsub()

    return unregister
