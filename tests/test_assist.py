"""Analyse des phrases Assist."""

from custom_components.dreame_control.control.assist import _norm, _parse_rooms, _selected_rooms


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


def test_selected_rooms_only():
    rooms = {
        "Rez-de-chaussée": [{"id": 1, "name": "Cuisine"}],
        "Étage": [{"id": 5, "name": "Chambre"}],
    }
    assert _selected_rooms({"rooms": rooms, "selected_map": "Étage"}) == {"chambre": (5, "Chambre")}
    # Carte sélectionnée inconnue : une seule carte acceptée, sinon rien.
    assert _selected_rooms({"rooms": rooms}) == {}
    assert _selected_rooms({"rooms": {"Maison": rooms["Étage"]}}) == {"chambre": (5, "Chambre")}


def test_norm_keeps_non_latin_letters():
    assert _norm("厨房") == "厨房"
    assert _norm("Кухня") == "кухня"


def test_whole_phrase_kept_for_room_names_with_and():
    assert _parse_rooms("la salle de bain et WC", split=False) == (["salle de bain et wc"], 1)
    assert _parse_rooms("la salle de bain et WC") == (["salle de bain", "wc"], 1)


async def test_rooms_reply_found_several_none(hass):
    from unittest.mock import patch

    from pytest_homeassistant_custom_component.common import async_mock_service

    from custom_components.dreame_control.control import assist

    answers = assist.ANSWERS["fr"]
    rooms = {"rooms": {"Maison": [{"id": 4, "name": "Cuisine"}]}, "selected_map": "Maison"}
    calls = async_mock_service(hass, "dreame_control", "vacuum_clean_segment")
    hass.states.async_set("vacuum.a", "docked", rooms)
    hass.states.async_set("vacuum.b", "docked", {"rooms": {"Maison": [{"id": 1, "name": "Salon"}]}, "selected_map": "Maison"})
    with patch.object(assist, "_vacuums", return_value=["vacuum.a", "vacuum.b"]):
        assert await assist.rooms_reply(hass, "la cuisine deux fois", answers) == answers["rooms"].format(rooms="Cuisine")
    assert calls[0].data == {"entity_id": "vacuum.a", "segments": [4], "repeats": 2}
    # Deux robots avec une « Cuisine » : on ne devine pas lequel.
    hass.states.async_set("vacuum.b", "docked", rooms)
    with patch.object(assist, "_vacuums", return_value=["vacuum.a", "vacuum.b"]):
        assert await assist.rooms_reply(hass, "la cuisine", answers) == answers["several"]
    with patch.object(assist, "_vacuums", return_value=[]):
        assert await assist.rooms_reply(hass, "la cuisine", answers) == answers["none"]
    with patch.object(assist, "_vacuums", return_value=["vacuum.a"]):
        assert await assist.rooms_reply(hass, "la vaisselle", answers) == answers["unknown"].format(text="la vaisselle")
    assert len(calls) == 1


def test_french_sentences_do_not_catch_dishes():
    from custom_components.dreame_control.control.assist import ROOM_SENTENCES

    assert not any(s.startswith("(") and ("lave" in s.split(")")[0]) for s in ROOM_SENTENCES)
