"""Analyse des phrases Assist."""

import os

import pytest

from custom_components.dreame_control.control.assist import _norm, _parse_rooms, _rooms_by_name


def test_norm_removes_accents_and_case():
    assert _norm("Séjour") == "sejour"
    assert _norm("Salle à manger") == "salle a manger"


def test_rooms_and_repeats_fr():
    assert _parse_rooms("la cuisine et le séjour deux fois") == (["cuisine", "sejour"], 2)
    assert _parse_rooms("la cuisine") == (["cuisine"], 1)


def test_rooms_en():
    assert _parse_rooms("the kitchen and the living room twice") == (["kitchen", "living room"], 2)


def test_norm_collapses_spaces():
    assert _norm("  Salle   de  bain ") == "salle de bain"


def test_norm_keeps_non_latin_letters():
    assert _norm("厨房") == "厨房"
    assert _norm("Кухня") == "кухня"


def test_whole_phrase_kept_for_room_names_with_and():
    assert _parse_rooms("la salle de bain et WC", split=False) == (["salle de bain et wc"], 1)
    assert _parse_rooms("la salle de bain et WC") == (["salle de bain", "wc"], 1)


def _device(rooms: dict[int, str], *, selected: int | None = 3, other: dict[int, str] | None = None):
    """Appareil factice : pièces (id → nom) de la carte enregistrée `selected` ; `other` :
    pièces d'un second étage (n° 5)."""
    from types import SimpleNamespace

    def segments(names):
        return {i: SimpleNamespace(name=n, visibility=True) for i, n in names.items()}

    maps = {3: SimpleNamespace(segments=segments(rooms))}
    if other is not None:
        maps[5] = SimpleNamespace(segments=segments(other))
    return SimpleNamespace(
        status=SimpleNamespace(map_data_list=maps, selected_map=SimpleNamespace(map_id=selected) if selected else None)
    )


async def test_rooms_reply_found_several_none(hass):
    from unittest.mock import patch

    from pytest_homeassistant_custom_component.common import async_mock_service

    from custom_components.dreame_control.control import assist

    answers = assist.ANSWERS["fr"]
    calls = async_mock_service(hass, "dreame_control", "vacuum_clean_segment")
    a, b = ("vacuum.a", _device({4: "Cuisine"})), ("vacuum.b", _device({1: "Salon"}))
    with patch.object(assist, "_vacuum_devices", return_value=[a, b]):
        assert await assist.rooms_reply(hass, "la cuisine deux fois", answers) == answers["rooms"].format(rooms="Cuisine")
    assert calls[0].data == {"entity_id": "vacuum.a", "segments": [4], "repeats": 2}
    # Contexte de la personne qui parle transmis (journal de bord, droits).
    from homeassistant.core import Context

    spoken = Context(user_id="u1")
    with patch.object(assist, "_vacuum_devices", return_value=[a]):
        await assist.rooms_reply(hass, "la cuisine", answers, spoken)
    assert calls[-1].context is spoken
    # Deux robots avec une « Cuisine » : on ne devine pas lequel.
    with patch.object(assist, "_vacuum_devices", return_value=[a, ("vacuum.b", _device({4: "Cuisine"}))]):
        assert await assist.rooms_reply(hass, "la cuisine", answers) == answers["several"]
    with patch.object(assist, "_vacuum_devices", return_value=[]):
        assert await assist.rooms_reply(hass, "la cuisine", answers) == answers["none"]
    with patch.object(assist, "_vacuum_devices", return_value=[a]):
        assert await assist.rooms_reply(hass, "la vaisselle", answers) == answers["unknown"].format(text="la vaisselle")
    assert len(calls) == 2


async def test_rooms_read_by_map_id_not_by_map_name(hass):
    # Deux étages portant le même nom (« Map 1 » par défaut) s'écrasent dans l'attribut
    # « rooms » de l'aspirateur (indexé par nom) : les pièces sont lues par l'identifiant
    # de la carte sélectionnée. Pièce d'un autre étage : ni reconnue ni nettoyée.
    from unittest.mock import patch

    from pytest_homeassistant_custom_component.common import async_mock_service

    from custom_components.dreame_control.control import assist

    answers = assist.ANSWERS["fr"]
    calls = async_mock_service(hass, "dreame_control", "vacuum_clean_segment")
    device = _device({4: "Cuisine"}, other={4: "Chambre", 6: "Bureau"})
    with patch.object(assist, "_vacuum_devices", return_value=[("vacuum.a", device)]):
        assert await assist.rooms_reply(hass, "le bureau", answers) == answers["unknown"].format(text="le bureau")
        assert assist.known_room_names(hass) == {"Cuisine"}
        device.status.selected_map.map_id = 5
        assert await assist.rooms_reply(hass, "le bureau", answers) == answers["rooms"].format(rooms="Bureau")
        assert assist.known_room_names(hass) == {"Chambre", "Bureau"}
    assert [c.data["segments"] for c in calls] == [[6]]


def _recognizer(sentences):
    """Reconnaissance comme le gestionnaire de conversation de HA : vraies phrases, vrai hassil,
    et toute liste {…} traitée en emplacement libre (comme HA le fait pour les déclencheurs)."""
    if os.environ.get("CI"):
        import hassil  # le CI doit exécuter ce test (hassil installé par validate.yml)
    else:
        hassil = pytest.importorskip("hassil")
    from hassil.expression import ListReference, Sequence
    from hassil.intents import WildcardSlotList

    intents = hassil.Intents.from_dict({"language": "fr", "intents": {"t": {"data": [{"sentences": sentences}]}}})

    def lists(expression, found):
        if isinstance(expression, ListReference):
            found.add(expression.list_name)
        elif isinstance(expression, Sequence):
            for item in expression.items:
                lists(item, found)

    names: set[str] = set()
    for intent in intents.intents.values():
        for data in intent.data:
            for sentence in data.sentences:
                lists(sentence.expression, names)
    for name in names:
        intents.slot_lists[name] = WildcardSlotList(name)
    return lambda text: hassil.recognize(text, intents) is not None


def test_room_sentences_only_catch_known_rooms():
    from custom_components.dreame_control.control.assist import room_sentences

    matches = _recognizer(room_sentences({"Cuisine", "Séjour", "Living room", "Salle de bain (RDC)"}))
    for text in (
        "nettoie la cuisine",
        "Aspire le séjour et la cuisine deux fois",
        "nettoie la cuisine, le séjour",
        "nettoie sejour",
        "nettoie la salle de bain rdc",
        "clean the living room twice",
    ):
        assert matches(text), text
    # Phrases sans rapport : laissées aux autres intentions de HA ou à l'agent.
    for text in ("nettoie la vaisselle", "clean the dishes", "nettoie la cuisine et la vaisselle", "lave la vaisselle"):
        assert not matches(text), text


def test_room_names_with_template_characters_compile():
    r"""Un « \ » (échappement de hassil) ou un « ; » dans un nom de pièce cassait la
    compilation, donc toutes les commandes vocales de HA ; « & » n'était pas reconnu."""
    from custom_components.dreame_control.control.assist import room_sentences, sentences_compile

    # « étage\ » est trié en dernier : son « \ » échappait la parenthèse fermante.
    sentences = room_sentences({"Bureau\\", "Bain & WC", "Cave; garage", "Entrée|nord", "L'atelier-1", "étage\\"})
    assert sentences_compile(sentences)
    matches = _recognizer(sentences)
    for text in (
        "nettoie le bureau",
        "nettoie bain wc",
        "nettoie la cave garage",
        "nettoie entrée nord",
        "nettoie l'atelier-1",
        "nettoie l'étage",
    ):
        assert matches(text), text


def test_room_names_with_combining_marks_and_hyphens():
    """Signes combinants (thaï, devanagari, accents décomposés) gardés dans le nom ; tiret
    dit comme une espace. Avant, le nom était coupé et la pièce n'était plus reconnue."""
    from custom_components.dreame_control.control.assist import _match_rooms, _parse_rooms, room_sentences, rooms_text

    names = {"ห้องนอน", "गृह", "Séjour", "Chambre-d'amis"}
    matches = _recognizer(room_sentences(names))
    for text in ("nettoie ห้องนอน", "nettoie गृह", "aspire le séjour", "nettoie la chambre d'amis", "nettoie chambre-d'amis"):
        assert matches(text), text
    # La comparaison finale (même chemin qu'à l'exécution) retrouve la pièce reconnue.
    by_name = _rooms_by_name([{"id": i, "name": n} for i, n in enumerate(sorted(names))])
    for text, expected in (
        ("aspire le séjour", "Séjour"),
        ("nettoie la chambre d'amis", "Chambre-d'amis"),
        ("nettoie ห้องนอน", "ห้องนอน"),
        ("nettoie गृह", "गृह"),
    ):
        words = rooms_text(text)
        candidates = [_parse_rooms(words, split=False, strip=False), _parse_rooms(words, split=False), _parse_rooms(words)]
        found = _match_rooms(by_name, candidates)
        assert found and [r[1] for r in found[0]] == [expected], (text, found)

def test_rooms_with_same_normalized_name_are_not_guessed():
    # « Phòng bà » et « Phòng ba » ont la même forme normalisée : l'une des deux était
    # nettoyée au hasard (la dernière) ; maintenant aucune, les autres restent reconnues.
    by_name = _rooms_by_name([{"id": 1, "name": "Phòng bà"}, {"id": 2, "name": "Phòng ba"}, {"id": 3, "name": "Cuisine"}])
    assert "phong ba" not in by_name
    assert by_name["cuisine"] == (3, "Cuisine")


def test_invalid_sentences_are_not_registered():
    from custom_components.dreame_control.control.assist import sentences_compile

    pytest.importorskip("hassil")
    assert not sentences_compile([r"nettoie (cuisine|bureau\)"])


def test_no_room_sentence_without_known_rooms():
    from custom_components.dreame_control.control.assist import room_sentences

    assert room_sentences(set()) == []
    assert room_sentences({"()"}) == []


def test_room_list_without_readable_separator():
    from custom_components.dreame_control.control.assist import _match_rooms, _parse_rooms, rooms_text

    by_name = _rooms_by_name([{"id": 1, "name": "Cuisine"}, {"id": 3, "name": "Le salon"}])
    for text, expected in (
        # Virgule perdue par la normalisation : découpage selon les noms connus.
        ("nettoie la cuisine, le salon deux fois", ([(1, "Cuisine"), (3, "Le salon")], 2)),
        # Article qui fait partie du nom.
        ("nettoie le salon", ([(3, "Le salon")], 1)),
        ("nettoie la cuisine zz", None),
    ):
        words = rooms_text(text)
        candidates = [_parse_rooms(words, split=False, strip=False), _parse_rooms(words, split=False), _parse_rooms(words)]
        assert _match_rooms(by_name, candidates) == expected, text


async def test_room_sentences_follow_the_known_rooms(hass):
    from unittest.mock import patch

    from custom_components.dreame_control.control import assist

    registered: dict[int, list[str]] = {}

    class Manager:
        def register_trigger(self, sentences, callback):
            key = len(registered) + 100
            registered[key] = sentences

            def unregister():
                registered.pop(key)

            return unregister

    import sys
    from types import ModuleType

    # Gestionnaire de conversation factice (le vrai exige hassil et l'agent par défaut).
    package = ModuleType("homeassistant.components.conversation")
    module = ModuleType("homeassistant.components.conversation.agent_manager")
    module.get_agent_manager = lambda _hass: Manager()
    package.agent_manager = module
    fake = {package.__name__: package, module.__name__: module}
    device = _device({})
    with patch.dict(sys.modules, fake), patch.object(assist, "_vacuum_devices", return_value=[("vacuum.a", device)]):
        unregister = assist.async_setup_assist(hass)
        # Aucune pièce connue : seulement démarrer, arrêter, renvoyer à la base.
        assert len(registered) == 3
        device.status.map_data_list[3] = _device({4: "Cuisine"}).status.map_data_list[3]
        hass.states.async_set("vacuum.a", "docked")
        await hass.async_block_till_done()
        rooms = [s for s in registered.values() if any("Cuisine" in x for x in s)]
        assert len(registered) == 4 and len(rooms) == 1
        # Changement d'état sans nouvelle pièce : pas de réenregistrement.
        before = dict(registered)
        hass.states.async_set("vacuum.a", "cleaning")
        await hass.async_block_till_done()
        assert registered == before
        device.status.map_data_list[3] = _device({4: "Bureau"}).status.map_data_list[3]
        hass.states.async_set("vacuum.a", "docked")
        await hass.async_block_till_done()
        assert len(registered) == 4
        assert not any("Cuisine" in x for s in registered.values() for x in s)
        unregister()
    assert registered == {}


def test_documented_dock_sentences_are_recognised():
    # Le README annonce « renvoie-le à la base » et « send the vacuum home » : reconnues,
    # avec ou sans tiret (la reconnaissance vocale l'omet). « send it home » est trop
    # générique (il passerait avant les autres intentions de HA) : non reconnu.
    from custom_components.dreame_control.control.assist import DOCK, START, STOP, sentences_compile

    assert sentences_compile(DOCK + START + STOP)
    matches = _recognizer(DOCK)
    for text in (
        "renvoie-le à la base",
        "renvoie le à la base",
        "ramène-le à la base",
        "send the vacuum home",
        "send the robot to the dock",
        "renvoie l'aspirateur à la base",
    ):
        assert matches(text), text
    for text in ("send it to me", "renvoie-le", "send the email home", "send it home"):
        assert not matches(text), text


def test_every_sentence_verb_is_stripped():
    """VERB_PREFIX est dérivé de ROOM_VERBS : chaque verbe de chaque langue laisse les pièces seules."""
    from custom_components.dreame_control.control import assist

    for verbs in assist.ROOM_VERBS.values():
        for verb in verbs.strip("()").split("|"):
            assert assist.rooms_text(f"{verb} cuisine") == "cuisine", verb


def test_zone_sentences_need_the_word_zone():
    from custom_components.dreame_control.control.assist_zones import zone_request, zone_sentences

    matches = _recognizer(zone_sentences({"Canapé", "Table à manger", "Sofa"}))
    for text in ("nettoie la zone canapé", "aspire zone table a manger deux fois", "clean the sofa zone", "vacuum the zone sofa twice"):
        assert matches(text), text
    # Sans « zone » : phrase de pièce ou autre intention, jamais une zone.
    for text in ("nettoie le canapé", "clean the sofa", "nettoie la zone cuisine"):
        assert not matches(text), text
    assert zone_request("Nettoie la zone Table à manger deux fois") == ("table a manger", 2)
    assert zone_request("clean the sofa zone") == ("sofa", 1)
    assert zone_request("vacuum zone sofa three times") == ("sofa", 3)
    # Nom qui contient lui-même « zone » : un seul « zone » retiré.
    assert zone_request("nettoie la zone grande zone") == ("grande zone", 1)
    assert zone_request("clean the zone play zone twice") == ("play zone", 2)
    assert zone_request("clean the play zone zone") == ("play zone", 1)
    assert zone_sentences(set()) == []


async def test_zones_reply_cleans_the_named_zone(hass):
    from types import SimpleNamespace
    from unittest.mock import patch

    from homeassistant.exceptions import ServiceValidationError

    from custom_components.dreame_control.control import assist_zones

    floors = {"e1": {"3": {"zones": [{"id": "a1b2c3", "name": "Canapé"}]}}, "e2": {"1": {"zones": [{"id": "d4e5f6", "name": "Bureau"}]}}}
    calls = []
    contexts = []

    async def clean(_hass, entry_id, names, repeats=1, context=None):
        calls.append((entry_id, names, repeats))
        contexts.append(context)
        if names == ["Bureau"]:
            raise ServiceValidationError(translation_domain="dreame_control", translation_key="zone_other_floor")
        return names

    local = lambda _hass, entry_id: SimpleNamespace(async_floors=lambda: _value(floors[entry_id]))  # noqa: E731
    fr = assist_zones.ZONE_ANSWERS["fr"]
    with (
        patch.object(assist_zones, "loaded_coordinators", return_value={"e1": None, "e2": None}),
        patch.object(assist_zones, "get_local_map", local),
        patch.object(assist_zones, "async_clean_zones", clean),
    ):
        assert await assist_zones.zones_reply(hass, "nettoie la zone canape deux fois", fr) == "C'est parti : zone Canapé."
        assert calls == [("e1", ["Canapé"], 2)]
        from homeassistant.core import Context

        spoken = Context(user_id="u1")
        await assist_zones.zones_reply(hass, "nettoie la zone canape", fr, spoken)
        assert contexts[-1] is spoken
        assert await assist_zones.zones_reply(hass, "nettoie la zone bureau", fr) == "La zone Bureau est sur un autre étage que celui du robot."
        assert await assist_zones.zones_reply(hass, "nettoie la zone cuisine", fr) == "Je ne trouve pas la zone « cuisine »."
        floors["e2"]["1"]["zones"].append({"id": "f0f0f0", "name": "Canape"})
        assert await assist_zones.zones_reply(hass, "nettoie la zone canapé", fr) == fr["several"]
        assert await assist_zones.known_zone_names(hass) == {"Canapé", "Bureau", "Canape"}


async def _value(value):
    return value


async def test_zone_sentences_follow_the_zones(hass):
    from unittest.mock import patch

    from homeassistant.helpers.dispatcher import async_dispatcher_send

    from custom_components.dreame_control.control import assist_zones
    from custom_components.dreame_control.control.local_map import SIGNAL_ANY_UPDATED

    registered: dict[int, list[str]] = {}

    class Manager:
        def register_trigger(self, sentences, callback):
            key = len(registered) + 100
            registered[key] = sentences
            return lambda: registered.pop(key)

    names = {"Canapé"}

    async def known(_hass):
        return set(names)

    with patch.object(assist_zones, "known_zone_names", known):
        unregister = assist_zones.async_setup_zone_sentences(hass, Manager(), lambda _u: "fr")
        await hass.async_block_till_done()
        assert len(registered) == 1 and any("Canapé" in s for s in next(iter(registered.values())))
        names.add("Bureau")
        async_dispatcher_send(hass, SIGNAL_ANY_UPDATED)
        await hass.async_block_till_done()
        assert len(registered) == 1 and any("Bureau" in s for s in next(iter(registered.values())))
        names.clear()
        hass.states.async_set("vacuum.a", "docked")
        await hass.async_block_till_done()
        assert registered == {}
        unregister()


async def test_zone_sentences_refresh_is_quiet_and_guarded(hass, caplog):
    """Pas de recalcul à chaque mise à jour du robot ; zones illisibles : une erreur
    journalisée une fois, pas une tâche en échec à chaque mise à jour."""
    from unittest.mock import patch

    from custom_components.dreame_control.control import assist_zones

    class Manager:
        def register_trigger(self, sentences, callback):
            return lambda: None

    calls = 0

    async def known(_hass):
        nonlocal calls
        calls += 1
        raise OSError("zones illisibles")

    with patch.object(assist_zones, "known_zone_names", known):
        unregister = assist_zones.async_setup_zone_sentences(hass, Manager(), lambda _u: "fr")
        await hass.async_block_till_done()
        hass.states.async_set("vacuum.a", "docked")  # aspirateur apparu : relu
        await hass.async_block_till_done()
        for state in ("cleaning", "returning", "docked"):  # simples changements d'état : rien
            hass.states.async_set("vacuum.a", state)
            await hass.async_block_till_done()
        unregister()
    assert calls == 2
    assert sum("phrases Assist des zones" in r.getMessage() for r in caplog.records) == 1


async def test_zone_sentences_registered_once_the_device_is_loaded(hass):
    """Au démarrage, l'aspirateur apparaît avant que l'appareil soit « chargé » : les zones ne
    sont lisibles qu'ensuite. Le passage de l'entrée à « chargée » doit relancer le calcul."""
    from types import SimpleNamespace
    from unittest.mock import patch

    from homeassistant.config_entries import SIGNAL_CONFIG_ENTRY_CHANGED, ConfigEntryChange
    from homeassistant.helpers.dispatcher import async_dispatcher_send

    from custom_components.dreame_control.control import assist_zones

    registered: list[list[str]] = []

    class Manager:
        def register_trigger(self, sentences, callback):
            registered.append(sentences)
            return lambda: registered.remove(sentences)

    loaded: dict = {}
    floors = {"3": {"zones": [{"id": "a1b2c3", "name": "Canapé"}]}}

    async def async_floors():
        return floors

    with (
        patch.object(assist_zones, "loaded_coordinators", lambda _hass: loaded),
        patch.object(assist_zones, "get_local_map", lambda _hass, _entry: SimpleNamespace(async_floors=async_floors)),
    ):
        unregister = assist_zones.async_setup_zone_sentences(hass, Manager(), lambda _u: "fr")
        hass.states.async_set("vacuum.robot", "docked")  # aspirateur ajouté, appareil pas encore chargé
        await hass.async_block_till_done()
        assert registered == []
        loaded["e1"] = SimpleNamespace()
        async_dispatcher_send(hass, SIGNAL_CONFIG_ENTRY_CHANGED, ConfigEntryChange.UPDATED, SimpleNamespace(domain="dreame_control", entry_id="e1"))
        await hass.async_block_till_done()
        assert len(registered) == 1 and any("Canapé" in s for s in registered[0])
        unregister()


# --- Appareils réels, handlers des phrases et erreurs --------------------------------


def _loaded_vacuum(hass, device, mac="aa:bb:cc:dd:ee:01", object_id="robot"):
    """Appareil chargé (entrée LOADED, coordinateur rangé) avec son entité aspirateur."""
    from types import SimpleNamespace

    from homeassistant.config_entries import ConfigEntryState
    from homeassistant.helpers import entity_registry as er
    from pytest_homeassistant_custom_component.common import MockConfigEntry

    from custom_components.dreame_control.const import DOMAIN

    entry = MockConfigEntry(domain=DOMAIN, unique_id=mac)
    entry.add_to_hass(hass)
    entry.mock_state(hass, ConfigEntryState.LOADED)
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = SimpleNamespace(device=device)
    registry = er.async_get(hass)
    registry.async_get_or_create("vacuum", DOMAIN, f"{mac}_{DOMAIN}", config_entry=entry, suggested_object_id=object_id)
    # Autre entité du même appareil : ignorée.
    registry.async_get_or_create("sensor", DOMAIN, f"{mac}_battery", config_entry=entry, suggested_object_id=f"{object_id}_battery")
    return entry


async def test_known_rooms_read_from_loaded_devices(hass):
    """Pièces connues = celles de l'étage sélectionné des aspirateurs chargés (pas d'un autre étage)."""
    from custom_components.dreame_control.control import assist

    _loaded_vacuum(hass, _device({1: "Cuisine", 2: "Séjour"}, other={7: "Grenier"}))
    assert assist.known_room_names(hass) == {"Cuisine", "Séjour"}
    assert assist._vacuums(hass) == ["vacuum.robot"]


def test_rooms_without_selected_map():
    """Étage sélectionné inconnu : la seule carte s'il n'y en a qu'une ; plusieurs : aucune
    (on ne devine pas l'étage), et une pièce masquée ou sans nom n'est jamais proposée."""
    from types import SimpleNamespace

    from custom_components.dreame_control.control.assist import _device_rooms

    one = _device({1: "Cuisine", 2: "Séjour"}, selected=None)
    one.status.map_data_list[3].segments[2].visibility = False
    one.status.map_data_list[3].segments[4] = SimpleNamespace(name=None, visibility=True)
    assert _device_rooms(one) == [{"id": 1, "name": "Cuisine"}]
    two = _device({1: "Cuisine"}, selected=None, other={5: "Bureau"})
    assert _device_rooms(two) == []


def test_room_without_name_is_skipped():
    assert _rooms_by_name([{"id": 1, "name": ""}, {"id": 2, "name": None}, {"id": 3, "name": "Cuisine"}]) == {"cuisine": (3, "Cuisine")}


def test_sentences_considered_valid_without_hassil():
    """hassil absent : pas de conversation non plus, les phrases ne sont pas rejetées."""
    import sys
    from unittest.mock import patch

    from custom_components.dreame_control.control.assist import sentences_compile

    with patch.dict(sys.modules, {"hassil": None}):
        assert sentences_compile(["nettoie (la cuisine)"]) is True


async def test_failed_room_cleaning_is_answered_and_logged(hass, caplog):
    """Le robot refuse : réponse vocale avec le motif (pas un silence) et avertissement."""
    from unittest.mock import patch

    from homeassistant.exceptions import HomeAssistantError

    from custom_components.dreame_control.const import DOMAIN
    from custom_components.dreame_control.control import assist

    async def refuse(call):
        raise HomeAssistantError("robot injoignable")

    hass.services.async_register(DOMAIN, "vacuum_clean_segment", refuse)
    with patch.object(assist, "_vacuum_devices", return_value=[("vacuum.a", _device({4: "Cuisine"}))]):
        reply = await assist.rooms_reply(hass, "la cuisine", assist.ANSWERS["fr"])
    assert reply == "L'aspirateur n'a pas pu exécuter la commande : robot injoignable"
    assert "commande vocale dreame_control.vacuum_clean_segment en échec" in caplog.text


def _fake_conversation():
    """Gestionnaire de conversation factice : garde chaque fonction inscrite par phrases."""
    import sys
    from types import ModuleType
    from unittest.mock import patch

    handlers: dict[str, object] = {}

    class Manager:
        def register_trigger(self, sentences, callback):
            handlers[sentences[0]] = callback
            return lambda: handlers.pop(sentences[0], None)

    package = ModuleType("homeassistant.components.conversation")
    module = ModuleType("homeassistant.components.conversation.agent_manager")
    module.get_agent_manager = lambda _hass: Manager()
    package.agent_manager = module
    return handlers, patch.dict(sys.modules, {package.__name__: package, module.__name__: module})


async def test_start_stop_dock_sentences(hass):
    """« Lance l'aspirateur » : un seul aspirateur Dreame Control et aucun autre aspirateur
    dans HA → commande envoyée avec le contexte de la personne ; sinon réponse explicative."""
    from types import SimpleNamespace

    from homeassistant.core import Context
    from pytest_homeassistant_custom_component.common import async_mock_service

    from custom_components.dreame_control.control import assist

    start = async_mock_service(hass, "vacuum", "start")
    handlers, fake = _fake_conversation()
    with fake:
        unregister = assist.async_setup_assist(hass)
        await hass.async_block_till_done()
        handler = handlers[assist.START[0]]
        spoken = Context(user_id="u1")
        fr = SimpleNamespace(text="lance l'aspirateur", language="fr-FR", context=spoken)
        en = SimpleNamespace(text="start the vacuum", language="en", context=None)
        # Aucun appareil chargé.
        assert await handler(fr, None) == assist.ANSWERS["fr"]["none"]
        assert await handler(en, None) == assist.ANSWERS["en"]["none"]
        _loaded_vacuum(hass, _device({}))
        assert await handler(fr, None) == "Nettoyage lancé."
        assert [c.data for c in start] == [{"entity_id": "vacuum.robot"}]
        assert start[0].context is spoken
        # Un autre aspirateur dans HA (autre marque) : « l'aspirateur » est ambigu.
        hass.states.async_set("vacuum.robot", "docked")
        hass.states.async_set("vacuum.autre_marque", "docked")
        assert await handler(fr, None) == assist.ANSWERS["fr"]["several"]
        assert len(start) == 1
        unregister()
    assert handlers == {}


async def test_room_sentence_handler_cleans_the_rooms(hass):
    """Phrase de pièces reconnue : verbe retiré, pièces nettoyées avec le contexte de la personne."""
    from types import SimpleNamespace

    from homeassistant.core import Context
    from pytest_homeassistant_custom_component.common import async_mock_service

    from custom_components.dreame_control.const import DOMAIN
    from custom_components.dreame_control.control import assist

    clean = async_mock_service(hass, DOMAIN, "vacuum_clean_segment")
    _loaded_vacuum(hass, _device({4: "Cuisine", 5: "Séjour"}))
    handlers, fake = _fake_conversation()
    with fake:
        unregister = assist.async_setup_assist(hass)
        await hass.async_block_till_done()
        [on_rooms] = [h for key, h in handlers.items() if key not in (assist.START[0], assist.STOP[0], assist.DOCK[0])]
        spoken = Context(user_id="u1")
        reply = await on_rooms(SimpleNamespace(text="Nettoie la cuisine et le séjour deux fois", language="fr", context=spoken), None)
        unregister()
    assert reply == "C'est parti : Cuisine, Séjour."
    assert [c.data for c in clean] == [{"entity_id": "vacuum.robot", "segments": [4, 5], "repeats": 2}]
    assert clean[0].context is spoken


async def test_zone_cleaning_failures_are_answered(hass, caplog):
    """Zone refusée pour un autre motif que l'étage, ou erreur inattendue : réponse vocale
    « n'a pas pu » avec le motif ; l'erreur inattendue est journalisée."""
    from types import SimpleNamespace
    from unittest.mock import patch

    from homeassistant.exceptions import ServiceValidationError

    from custom_components.dreame_control.control import assist_zones

    floors = {"e1": {"3": {"zones": [{"id": "a1b2c3", "name": "Canapé"}]}}}
    errors = [
        ServiceValidationError("aspirateur introuvable", translation_domain="dreame_control", translation_key="zone_no_vacuum"),
        RuntimeError("cloud injoignable"),
    ]

    async def clean(*_args, **_kwargs):
        raise errors.pop(0)

    fr = assist_zones.ZONE_ANSWERS["fr"]
    with (
        patch.object(assist_zones, "loaded_coordinators", return_value={"e1": None}),
        patch.object(assist_zones, "get_local_map", lambda _hass, entry_id: SimpleNamespace(async_floors=lambda: _value(floors[entry_id]))),
        patch.object(assist_zones, "async_clean_zones", clean),
    ):
        first = await assist_zones.zones_reply(hass, "nettoie la zone canapé", fr)
        # Motif traduit par HA (texte selon la version) : présent, pas seulement le début.
        prefix = "L'aspirateur n'a pas pu exécuter la commande : "
        assert first.startswith(prefix) and first[len(prefix) :].strip()
        assert "Traceback" not in caplog.text
        second = await assist_zones.zones_reply(hass, "nettoie la zone canapé", fr)
    assert second == "L'aspirateur n'a pas pu exécuter la commande : cloud injoignable"
    assert "commande vocale de zone en échec : cloud injoignable" in caplog.text


def test_zone_request_without_the_word_zone():
    from custom_components.dreame_control.control.assist_zones import zone_request

    assert zone_request("nettoie canapé") == ("canape", 1)


async def test_zone_sentence_handler_cleans_the_zone(hass):
    """Phrase de zone reconnue : la zone est nettoyée avec le contexte de la personne qui parle."""
    from types import SimpleNamespace
    from unittest.mock import patch

    from homeassistant.core import Context

    from custom_components.dreame_control.control import assist_zones

    handlers = []

    class Manager:
        def register_trigger(self, sentences, callback):
            handlers.append(callback)
            return lambda: handlers.remove(callback)

    floors = {"3": {"zones": [{"id": "a1b2c3", "name": "Canapé"}]}}
    calls = []

    async def clean(_hass, entry_id, names, repeats=1, context=None):
        calls.append((entry_id, names, repeats, context))

    with (
        patch.object(assist_zones, "loaded_coordinators", return_value={"e1": None}),
        patch.object(assist_zones, "get_local_map", lambda _hass, _entry: SimpleNamespace(async_floors=lambda: _value(floors))),
        patch.object(assist_zones, "async_clean_zones", clean),
    ):
        unregister = assist_zones.async_setup_zone_sentences(hass, Manager(), lambda u: "en" if u.language == "en" else "fr")
        await hass.async_block_till_done()
        [on_zone] = handlers
        spoken = Context(user_id="u1")
        reply = await on_zone(SimpleNamespace(text="clean the sofa zone", language="en", context=spoken), None)
        assert reply == "I can't find the zone “sofa”."
        reply = await on_zone(SimpleNamespace(text="nettoie la zone canapé deux fois", language="fr", context=spoken), None)
        unregister()
    assert reply == "C'est parti : zone Canapé."
    assert calls == [("e1", ["Canapé"], 2, spoken)]
    assert handlers == []


async def test_zone_refresh_requested_while_running_runs_once_more(hass):
    """Demandes de recalcul pendant un calcul : une seule relance ensuite, avec les dernières
    zones ; un changement d'entrée d'une autre intégration ne relance rien."""
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import patch

    from homeassistant.config_entries import SIGNAL_CONFIG_ENTRY_CHANGED, ConfigEntryChange
    from homeassistant.helpers.dispatcher import async_dispatcher_send

    from custom_components.dreame_control.control import assist_zones
    from custom_components.dreame_control.control.local_map import SIGNAL_ANY_UPDATED

    registered = []

    class Manager:
        def register_trigger(self, sentences, callback):
            registered.append(sentences)
            return lambda: registered.remove(sentences)

    names = {"Canapé"}
    calls = 0
    release = asyncio.Event()

    async def known(_hass):
        nonlocal calls
        calls += 1
        if calls == 1:
            await release.wait()
        return set(names)

    with patch.object(assist_zones, "known_zone_names", known):
        unregister = assist_zones.async_setup_zone_sentences(hass, Manager(), lambda _u: "fr")
        await asyncio.sleep(0)
        assert calls == 1
        names.add("Bureau")
        async_dispatcher_send(hass, SIGNAL_ANY_UPDATED)
        async_dispatcher_send(hass, SIGNAL_ANY_UPDATED)
        release.set()
        await hass.async_block_till_done()
        assert calls == 2
        assert len(registered) == 1 and any("Bureau" in s for s in registered[0])
        async_dispatcher_send(hass, SIGNAL_CONFIG_ENTRY_CHANGED, ConfigEntryChange.UPDATED, SimpleNamespace(domain="autre", entry_id="x"))
        await hass.async_block_till_done()
        assert calls == 2
        unregister()
    assert registered == []
