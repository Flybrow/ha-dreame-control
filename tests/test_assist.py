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
