"""Tapis envoyés par l'éditeur (7 valeurs) : l'éditeur amont garde type, franges et masquage.

Format envoyé par l'interface (frontend/src/views/carpet-rules.ts, carpetsPayload) :
[x0, y0, x1, y1, id, ellipse, type], id -1 pour un nouveau tapis, type 7 par défaut.
"""

from types import SimpleNamespace
from unittest.mock import MagicMock

from custom_components.dreame_control.dreame.map import DreameMapVacuumMapEditor
from custom_components.dreame_control.dreame.types import Carpet

TASSEL = [1, 0, 1, 0, 0]


def _editor(**capability):
    caps = {
        "carpet_type": True,
        "carpet_tassel": True,
        "carpet_id": True,
        "carpet_material": False,
        "floor_mats": False,
        **capability,
    }
    known = [
        Carpet(7, 1000, 1000, 2000, 1000, 2000, 1500, 1000, 1500, True, 5, hidden=1, tassel=list(TASSEL)),
        Carpet(9, 3000, 3000, 3500, 3000, 3500, 3800, 3000, 3800, False, 6, hidden=0, tassel=[0, 0, 0, 0, 0]),
    ]
    map_data = SimpleNamespace(carpets=known, deleted_carpets=[], carpet_cleanset=None, detected_carpets=None, frame_id=1)
    return SimpleNamespace(
        _map_data=map_data,
        _selected_map_id=3,
        _saved_map_data={3: SimpleNamespace(carpets=None, deleted_carpets=None)},
        map_manager=SimpleNamespace(_capability=SimpleNamespace(**caps)),
        _set_updated_frame_id=MagicMock(),
        refresh_map=MagicMock(),
    )


def test_known_carpets_keep_type_tassels_and_hidden_flag():
    editor = _editor()
    sent = [
        [1000, 1000, 2000, 1500, 7, 1, 5],
        # Tapis 9 déplacé : type 6 renvoyé tel quel.
        [3100, 3000, 3600, 3800, 9, 0, 6],
        # Nouveau tapis : id -1, type par défaut.
        [500, 500, 900, 900, -1, 0, 7],
    ]
    carpets, deleted, types, tassels = DreameMapVacuumMapEditor.set_carpet_area(
        editor, sent, [[4000, 4000, 4500, 4500, 2]]
    )
    by_id = {c.id: c for c in editor._map_data.carpets}
    assert by_id[7].carpet_type == 5 and by_id[7].tassel == TASSEL and by_id[7].hidden == 1
    assert by_id[9].carpet_type == 6 and by_id[9].x0 == 3100
    # Nouveau tapis : identifiant libre attribué par l'amont, type 7, sans frange.
    new_id = carpets[2][4]
    assert new_id not in (7, 9) and new_id > 0
    assert by_id[new_id].carpet_type == 7 and by_id[new_id].tassel == [0, 0, 0, 0, 0]
    # Le robot reçoit 6 valeurs ; types et franges partent dans leurs propres listes.
    assert all(len(c) == 6 for c in carpets)
    assert types == [[7, 5], [9, 6], [new_id, 7]]
    assert tassels[0] == [7, TASSEL]
    # Tapis détectés ignorés : rectangle repris (l'id du 5e champ n'est pas lu par l'amont).
    assert deleted == [[4000, 4000, 4500, 4500, 2]]
    assert len(editor._map_data.deleted_carpets) == 1
    assert editor._saved_map_data[3].carpets is editor._map_data.carpets


def test_type_value_rules_match_the_frontend_default():
    # Type 7 = valeur par défaut de l'amont ; 8 (tapis de sol) seulement si le robot le gère.
    for floor_mats, expected in ((False, 7), (True, 8)):
        editor = _editor(floor_mats=floor_mats)
        DreameMapVacuumMapEditor.set_carpet_area(editor, [[1000, 1000, 2000, 1500, 7, 1, 8]], [])
        assert editor._map_data.carpets[0].carpet_type == expected
    # Sans le 7e champ, l'amont reprend le type connu, même absent (None) : d'où l'envoi
    # systématique des 7 valeurs par l'interface.
    editor = _editor()
    editor._map_data.carpets[0].carpet_type = None
    DreameMapVacuumMapEditor.set_carpet_area(editor, [[1000, 1000, 2000, 1500, 7, 1]], [])
    assert editor._map_data.carpets[0].carpet_type is None
    editor = _editor()
    editor._map_data.carpets[0].carpet_type = None
    DreameMapVacuumMapEditor.set_carpet_area(editor, [[1000, 1000, 2000, 1500, 7, 1, 7]], [])
    assert editor._map_data.carpets[0].carpet_type == 7


def test_null_carpet_id_accepted_by_the_real_upstream_editor():
    # Le schéma (comme celui de l'amont) accepte un identifiant nul ; l'éditeur amont lève
    # TypeError sur `None < 0` : le serveur le convertit en -1 (nouveau tapis) avant l'envoi.
    import pytest

    from custom_components.dreame_control.control.editor_api import normalize_carpets

    with pytest.raises(TypeError):
        DreameMapVacuumMapEditor.set_carpet_area(_editor(), [[500, 500, 900, 900, None, 0, 7]], [])
    editor = _editor()
    carpets, _, _, _ = DreameMapVacuumMapEditor.set_carpet_area(editor, normalize_carpets([[500, 500, 900, 900, None, 0, 7]]), [])
    assert carpets[0][4] not in (None, 7, 9)
