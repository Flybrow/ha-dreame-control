"""Analyse des phrases Assist."""

from custom_components.dreame_control.control.assist import _norm, _parse_rooms


def test_norm_removes_accents_and_case():
    assert _norm("Séjour") == "sejour"
    assert _norm("Salle à manger") == "salle a manger"


def test_rooms_and_repeats_fr():
    assert _parse_rooms("la cuisine et le séjour deux fois") == (["cuisine", "sejour"], 2)
    assert _parse_rooms("la cuisine") == (["cuisine"], 1)


def test_rooms_en():
    assert _parse_rooms("the kitchen and the living room twice") == (["kitchen", "living room"], 2)
