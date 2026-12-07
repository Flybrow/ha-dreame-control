"""Accusés de réception : les vraies méthodes amont (patchées par la synchro) transmettent
le rappel à update_map_data_async, seul appelé sur une réponse « code 0 » du robot.

Sans ce rappel, renommer une pièce ou une carte serait annoncé « confirmé » ou jamais :
un faux appareil du test de l'API ne le prouverait pas (il accepte n'importe quel format).
"""

from types import SimpleNamespace

from custom_components.dreame_control.dreame.device import DreameVacuumDevice


def _fake(sent):
    def update_map_data_async(parameters, cb=None):
        sent.append((parameters, cb))

    return SimpleNamespace(
        status=SimpleNamespace(
            has_temporary_map=False,
            current_map=SimpleNamespace(map_id=17),
            map_data_list={3: object()},
        ),
        _map_manager=SimpleNamespace(
            editor=SimpleNamespace(
                set_segment_name=lambda segment, segment_type, name: {segment: {"name": name, "type": segment_type}},
                set_map_name=lambda map_id, name: None,
            )
        ),
        update_map_data_async=update_map_data_async,
    )


def test_segment_name_forwards_the_acknowledgement_callback():
    sent = []
    cb = object()
    DreameVacuumDevice.set_segment_name(_fake(sent), 4, 0, "Bureau", cb=cb)
    assert sent == [({"nsr": {4: {"name": "Bureau", "type": 0}}, "mapid": 17}, cb)]


def test_map_name_forwards_the_acknowledgement_callback():
    sent = []
    cb = object()
    DreameVacuumDevice.rename_map(_fake(sent), 3, "Étage", cb=cb)
    assert sent == [({"nrism": {3: {"name": "Étage"}}}, cb)]


def test_cleaning_history_attribute_still_exists_upstream():
    # websocket_api.history_index lit l'attribut privé status._cleaning_history : s'il était
    # renommé en amont, toute carte d'historique datée répondrait « introuvable » sans erreur.
    import inspect

    from custom_components.dreame_control.dreame.device import DreameVacuumDeviceStatus

    from custom_components.dreame_control.dreame.types import CleaningHistory

    assert "self._cleaning_history = None" in inspect.getsource(DreameVacuumDeviceStatus.__init__)
    history = inspect.getsource(DreameVacuumDevice._request_cleaning_history)
    assert "self.status._cleaning_history = cleaning_history" in history
    # Chaque nettoyage est daté : history_index compare cette date.
    assert "self.date" in inspect.getsource(CleaningHistory.__init__)
