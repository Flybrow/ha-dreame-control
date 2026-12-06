"""Parcours de configuration : import depuis Dreame Vacuum."""

from unittest.mock import patch

from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control.const import DOMAIN

SOURCE_DATA = {"name": "Robot", "host": "1.2.3.4", "token": "t", "username": "u", "password": "p", "country": "de", "mac": "aa:bb:cc:dd:ee:ff", "did": 1, "account_type": "mi"}


def _patch_setup():
    return (
        patch("custom_components.dreame_control.async_setup", return_value=True),
        patch("custom_components.dreame_control.async_setup_entry", return_value=True),
        patch("homeassistant.config_entries.async_process_deps_reqs", return_value=None),
    )


async def test_import_from_dreame_vacuum(hass):
    MockConfigEntry(
        domain="dreame_vacuum",
        unique_id="aa:bb:cc:dd:ee:ff",
        title="DreameBot D10 Plus",
        data=SOURCE_DATA,
        options={"notify": [], "dvc_key": "secret"},
    ).add_to_hass(hass)

    p1, p2, p3 = _patch_setup()
    with p1, p2, p3:
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        assert result["type"] is FlowResultType.MENU
        assert result["step_id"] == "start"
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"next_step_id": "import_tasshack"})

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "DreameBot D10 Plus"
    assert result["data"] == SOURCE_DATA
    assert "dvc_key" not in result["options"]
    assert result["result"].unique_id == "aa:bb:cc:dd:ee:ff"


async def test_no_menu_without_dreame_vacuum(hass):
    p1, p2, p3 = _patch_setup()
    with p1, p2, p3:
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
