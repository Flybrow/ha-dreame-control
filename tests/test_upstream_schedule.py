"""Suppression d'une programmation du robot : la vraie méthode amont (patchée par la synchro).

Spécification MIoT (ex. dreame.vacuum.r2205, D10 Plus) : action 8.1 « delete-timer », paramètre
8.3 « timer-id » au format CHAÎNE. Envoyé en nombre, le robot répond « code 0 » mais ne supprime
rien (constaté sur un D10 Plus : la programmation revient à la relecture suivante).
"""

from types import SimpleNamespace

from custom_components.dreame_control.dreame.device import DreameVacuumDevice
from custom_components.dreame_control.dreame.types import DreameVacuumAction, DreameVacuumProperty, DreameVacuumPropertyMapping


def test_delete_sends_the_timer_id_as_a_string():
    sent = []
    updated = []
    fake = SimpleNamespace(
        property_mapping=DreameVacuumPropertyMapping,
        status=SimpleNamespace(schedule=[SimpleNamespace(id=2), SimpleNamespace(id=3)]),
        get_property=lambda prop: "2-1-10:30-0000001-1-3-3-3-1,2;3-0-23:10-0000000-0-0-3-3-0",
        _update_property=lambda prop, value, *a: updated.append(value),
        call_action=lambda action, params: sent.append((action, params)) or {"code": 0},
        schedule_update=lambda *a: None,
    )
    DreameVacuumDevice.delete_scheduled_task(fake, 3)
    action, params = sent[0]
    assert action is DreameVacuumAction.DELETE_SCHEDULED_TASK
    assert params == [{"piid": DreameVacuumPropertyMapping[DreameVacuumProperty.SCHEDULE_ID]["piid"], "value": "3"}]
    # Retirée tout de suite de la liste en mémoire (comme l'amont), les autres gardées.
    assert updated == ["2-1-10:30-0000001-1-3-3-3-1,2"]


def test_reread_before_writing_requests_the_schedule_from_the_robot():
    """`robot_schedules._base` relit la propriété par la méthode amont `_request_properties` :
    elle doit toujours interroger le robot sur cette seule propriété et passer la réponse à la
    mise à jour de la mémoire (échec explicite ici si l'amont la renomme ou la change)."""
    batches, handled = [], []
    did = DreameVacuumProperty.SCHEDULE.value
    reply = [{"did": str(did), **DreameVacuumPropertyMapping[DreameVacuumProperty.SCHEDULE], "code": 0, "value": "1-1-07:00-1000000-1-0-1-2-0"}]
    fake = SimpleNamespace(
        property_mapping=DreameVacuumPropertyMapping,
        _ready=True,
        data={did: "ancienne"},
        _protocol=SimpleNamespace(
            device=object(), prefer_cloud=False, device_cloud=None, get_properties=lambda batch, timeout=None: batches.append(batch) or reply
        ),
        _push_time={},
        _handle_properties=lambda results: handled.append(results) or True,
    )
    assert DreameVacuumDevice._request_properties(fake, [DreameVacuumProperty.SCHEDULE])
    assert batches == [[{"did": str(did), **DreameVacuumPropertyMapping[DreameVacuumProperty.SCHEDULE]}]]
    assert handled == [reply]
