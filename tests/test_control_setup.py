"""Préparation par appareil de Dreame Control : une erreur ne fait pas échouer l'entrée."""

from types import SimpleNamespace
from unittest.mock import patch

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control import control
from custom_components.dreame_control.const import DOMAIN


def _entry(hass):
    entry = MockConfigEntry(domain=DOMAIN, title="D10 Plus")
    entry.add_to_hass(hass)
    return entry


async def test_unreadable_settings_do_not_fail_the_entry(hass, caplog):
    """Appelée une fois le robot connecté : lever ici laisserait l'entrée en erreur, robot
    connecté et entités chargées, sans déchargement."""
    entry = _entry(hass)
    with patch.object(control, "async_load_settings", side_effect=ValueError("fichier illisible")):
        await control.async_setup_entry_control(hass, entry)
    assert "notifications non préparées" in caplog.text


async def test_notifier_failure_does_not_prevent_assist(hass):
    entry = _entry(hass)
    unregister = object()
    with patch.object(control, "async_load_settings", side_effect=ValueError("fichier illisible")), patch.object(
        control, "async_setup_assist", return_value=unregister
    ):
        await control.async_setup_entry_control(hass, entry)
    assert hass.data[control.DATA_ASSIST] is unregister


async def test_half_started_notifier_is_stopped_at_unload(hass):
    entry = _entry(hass)
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = SimpleNamespace()
    stopped = []

    class HalfStarted:
        """Notifier dont le démarrage échoue après avoir posé une écoute."""

        def __init__(self, *_args):
            pass

        def start(self, _coordinator):
            raise RuntimeError("bus indisponible")

        def stop(self):
            stopped.append(True)

    with patch.object(control, "Notifier", HalfStarted), patch.object(control, "async_setup_assist", return_value=lambda: None):
        await control.async_setup_entry_control(hass, entry)
    control.async_unload_entry_control(hass, entry)
    # Ses écoutes déjà posées sont retirées au déchargement.
    assert stopped == [True]
