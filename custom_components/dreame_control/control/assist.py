"""Commandes vocales Assist : « Nettoie la cuisine », « Aspire le salon deux fois »…

Les phrases sont enregistrées comme déclencheurs du gestionnaire de conversation
(même mécanisme que le déclencheur « phrase » des automatisations). Les noms de
pièces sont comparés sans accents ni majuscules ; plusieurs pièces possibles.
Seules les pièces de la carte sélectionnée comptent (un autre étage n'est pas
nettoyable). Démarrer, arrêter et renvoyer à la base ne visent un robot que
s'il n'y en a qu'un seul.
"""

from __future__ import annotations

import re
import unicodedata

from homeassistant.core import CALLBACK_TYPE, HomeAssistant
from homeassistant.helpers import entity_registry as er

from ..const import DOMAIN, LOGGER
from .devices import loaded_coordinators

ROOM_SENTENCES = [
    # Français
    # (« lave » retiré : « lave la vaisselle » était intercepté et répondait « pièce introuvable ».)
    "(nettoie|nettoyer|aspire|aspirer) [la |le |les |l'|la pièce |le |dans la |dans le ]{rooms}",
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
    "fr": {
        "rooms": "C'est parti : {rooms}.",
        "unknown": "Je ne trouve pas la pièce « {text} ».",
        "start": "Nettoyage lancé.",
        "stop": "Aspirateur arrêté.",
        "dock": "Retour à la base.",
        "none": "Aucun aspirateur Dreame Control n'est disponible.",
        "several": "Il y a plusieurs aspirateurs : utilisez Home Assistant pour choisir lequel.",
        "failed": "L'aspirateur n'a pas pu exécuter la commande : {error}",
    },
    "en": {
        "rooms": "Starting: {rooms}.",
        "unknown": "I can't find the room “{text}”.",
        "start": "Cleaning started.",
        "stop": "Vacuum stopped.",
        "dock": "Going back to the dock.",
        "none": "No Dreame Control vacuum is available.",
        "several": "There are several vacuums: use Home Assistant to choose one.",
        "failed": "The vacuum could not run the command: {error}",
    },
}


def _norm(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower())
    # Lettres de toutes les écritures gardées (un nom de pièce non latin ne devient pas vide).
    text = re.sub(r"[\W_]", " ", "".join(c for c in text if unicodedata.category(c) != "Mn"))
    return re.sub(r"\s+", " ", text).strip()


def _lang(user_input) -> str:
    return "fr" if str(getattr(user_input, "language", "") or "").startswith("fr") else "en"


def _vacuums(hass: HomeAssistant) -> list[str]:
    """Aspirateur (entity_id) de chaque appareil chargé."""
    registry = er.async_get(hass)
    return [
        item.entity_id
        for entry_id in loaded_coordinators(hass)
        for item in er.async_entries_for_config_entry(registry, entry_id)
        if item.domain == "vacuum"
    ]


def _selected_rooms(attributes) -> dict[str, tuple[int, str]]:
    """Pièces de la carte sélectionnée, par nom normalisé : (id, nom affiché).

    Attribut « rooms » : {nom de carte traduit: [pièces]} ; « selected_map » : nom de
    la carte sélectionnée. Sans carte sélectionnée connue : une seule carte acceptée.
    """
    maps = attributes.get("rooms") or {}
    selected = attributes.get("selected_map")
    if selected in maps:
        rooms = maps[selected]
    elif len(maps) == 1:
        rooms = next(iter(maps.values()))
    else:
        return {}
    return {_norm(r["name"]): (r["id"], r["name"]) for r in rooms or [] if r.get("name")}


def _parse_rooms(text: str, split: bool = True) -> tuple[list[str], int]:
    """Pièces nommées et nombre de passages. `split=False` : la phrase entière est une
    seule pièce (« Salle de bain et WC » peut être le nom d'une pièce)."""
    words = _norm(text)
    repeats = 1
    match = re.search(r"\b(\w+) fois\b|\b(\w+) times\b|\btwice\b", words)
    if match:
        word = match.group(1) or match.group(2) or "twice"
        repeats = REPEATS.get(word, 1)
        words = words[: match.start()].strip()
    parts = [p.strip() for p in re.split(r"\b(?:et|and|puis|then)\b|,", words) if p.strip()] if split else [words]
    cleaned = [re.sub(r"^(la|le|les|l|the|dans)\s+", "", p) for p in parts]
    return [c for c in cleaned if c], repeats


def _match_rooms(by_name: dict[str, tuple[int, str]], candidates: list[tuple[list[str], int]]):
    """Première lecture de la phrase dont toutes les pièces existent : (pièces, passages)."""
    for names, repeats in candidates:
        found = [by_name[n] for n in names if n in by_name]
        if found and len(found) == len(names):
            return found, repeats
    return None


async def _call(hass: HomeAssistant, answers: dict[str, str], domain: str, service: str, data: dict, reply: str) -> str:
    try:
        await hass.services.async_call(domain, service, data, blocking=True)
    except Exception as err:  # noqa: BLE001 - réponse vocale plutôt qu'une erreur muette
        LOGGER.warning("Dreame Control : commande vocale %s.%s en échec : %s", domain, service, err)
        return answers["failed"].format(error=str(err) or type(err).__name__)
    return reply


async def rooms_reply(hass: HomeAssistant, text: str, answers: dict[str, str]) -> str:
    """Nettoyer les pièces nommées dans `text` ; réponse vocale.

    Plusieurs robots ont ces pièces (deux étages, deux robots) : on ne devine pas lequel.
    """
    vacuums = _vacuums(hass)
    if not vacuums:
        return answers["none"]
    # D'abord la phrase entière comme une seule pièce, puis découpée (« et », « puis »…).
    candidates = [_parse_rooms(text, split=False), _parse_rooms(text)]
    matches = []
    for vacuum in vacuums:
        state = hass.states.get(vacuum)
        # Noms traduits par l'intégration (attribut « rooms » de l'aspirateur).
        match = _match_rooms(_selected_rooms(state.attributes) if state else {}, candidates)
        if match:
            matches.append((vacuum, *match))
    if len(matches) > 1:
        return answers["several"]
    if not matches:
        return answers["unknown"].format(text=text)
    vacuum, found, repeats = matches[0]
    data = {"entity_id": vacuum, "segments": [i for i, _ in found], "repeats": repeats}
    reply = answers["rooms"].format(rooms=", ".join(n for _, n in found))
    return await _call(hass, answers, DOMAIN, "vacuum_clean_segment", data, reply)


def async_setup_assist(hass: HomeAssistant) -> CALLBACK_TYPE | None:
    try:
        from homeassistant.components.conversation.agent_manager import get_agent_manager
    except ImportError:  # API interne : absente sur cette version de HA
        LOGGER.info("Dreame Control : commandes vocales indisponibles sur cette version de Home Assistant")
        return None

    async def on_rooms(user_input, result) -> str | None:
        text = str(result.entities["rooms"].value) if "rooms" in result.entities else ""
        return await rooms_reply(hass, text, ANSWERS[_lang(user_input)])

    def simple(service: str, key: str):
        async def handler(user_input, result) -> str | None:
            answers = ANSWERS[_lang(user_input)]
            vacuums = _vacuums(hass)
            if not vacuums:
                return answers["none"]
            # Phrase générique (« l'aspirateur ») : ambiguë dès qu'il y a un autre
            # aspirateur dans HA, même d'une autre marque.
            if len(vacuums) > 1 or len(hass.states.async_entity_ids("vacuum")) > 1:
                return answers["several"]
            return await _call(hass, answers, "vacuum", service, {"entity_id": vacuums[0]}, answers[key])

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
