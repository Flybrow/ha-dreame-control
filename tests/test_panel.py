"""Panneau latéral : présent dès qu'un appareil est configuré, même non chargé."""

from unittest.mock import AsyncMock, patch

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control import control
from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control import panel


async def _fake_setup_panel(hass):
    hass.data[panel.DATA_MODULE_URL] = "/dreame_control_static/dreame-control.js?v=test"


def _patches(register):
    return (
        patch.object(control, "async_setup_panel", _fake_setup_panel),
        patch.object(control, "async_setup_websocket"),
        patch.object(control.settings_api, "register"),
        patch.object(panel.panel_custom, "async_register_panel", register),
    )


async def test_panel_shown_for_configured_entry_even_if_not_loaded(hass):
    # Entrée existante mais jamais chargée (robot injoignable au démarrage).
    MockConfigEntry(domain=DOMAIN, unique_id="aa:bb:cc:dd:ee:01").add_to_hass(hass)
    register = AsyncMock()
    p1, p2, p3, p4 = _patches(register)
    with p1, p2, p3, p4:
        await control.async_setup_control(hass)
    assert register.await_count == 1


async def test_panel_absent_without_entry_then_added_with_entry(hass):
    register = AsyncMock()
    p1, p2, p3, p4 = _patches(register)
    with p1, p2, p3, p4:
        await control.async_setup_control(hass)
        assert register.await_count == 0
        # Nouvelle entrée : le panneau apparaît avant même le chargement de l'appareil.
        entry = MockConfigEntry(domain=DOMAIN, unique_id="aa:bb:cc:dd:ee:02")
        with patch.object(hass.config_entries, "async_setup", AsyncMock(return_value=False)):
            await hass.config_entries.async_add(entry)
        await hass.async_block_till_done()
    assert register.await_count == 1
