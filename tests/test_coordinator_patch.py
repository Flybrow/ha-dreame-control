"""Transformations du code amont (scripts/sync_upstream.py) vérifiées sur le code généré."""

from types import SimpleNamespace
from unittest.mock import MagicMock

from custom_components.dreame_control.coordinator import DreameVacuumDataUpdateCoordinator


def _coordinator(not_performed: bool):
    return SimpleNamespace(
        _device=SimpleNamespace(status=SimpleNamespace(auto_emptying_not_performed=not_performed)),
        _create_persistent_notification=MagicMock(),
        _remove_persistent_notification=MagicMock(),
        _fire_event=MagicMock(),
        _localize_notification=lambda key: key,
    )


def test_dust_notification_not_recreated_at_startup():
    # Démarrage (valeur précédente inconnue) avec un vidage sauté la veille : rien.
    fake = _coordinator(True)
    DreameVacuumDataUpdateCoordinator._dust_collection_changed(fake, None)
    fake._create_persistent_notification.assert_not_called()
    # Passage réel pendant que HA tourne : notification.
    DreameVacuumDataUpdateCoordinator._dust_collection_changed(fake, 1)
    fake._create_persistent_notification.assert_called_once()
    # Vidage effectué : la notification disparaît, au démarrage comme ensuite.
    fake = _coordinator(False)
    DreameVacuumDataUpdateCoordinator._dust_collection_changed(fake, None)
    fake._remove_persistent_notification.assert_called_once()


def test_no_paid_card_link_left():
    from pathlib import Path

    package = Path(__file__).resolve().parent.parent / "custom_components" / "dreame_control"
    for name in ("coordinator.py", "flow_base.py"):
        text = (package / name).read_text(encoding="utf-8")
        assert "tasshack.com" not in text, name


def test_restricted_zone_passes_acknowledgement_callback():
    # Zones : le rappel d'accusé de réception est transmis à l'envoi asynchrone amont
    # (sans lui, Dreame Control ne pourrait pas savoir si le robot a accepté les zones).
    from custom_components.dreame_control.dreame.device import DreameVacuumDevice

    sent = []
    fake = SimpleNamespace(
        _map_manager=None,
        status=SimpleNamespace(current_map=None),
        update_map_data_async=lambda payload, cb=None: sent.append((payload, cb)),
    )
    marker = object()
    DreameVacuumDevice.set_restricted_zone(fake, [], [[0, 0, 1, 1]], [], marker)
    assert sent and sent[0][1] is marker
    assert sent[0][0] == {"vw": {"line": [], "rect": [[0, 0, 1, 1]], "mop": []}}
