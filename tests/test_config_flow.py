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


async def test_menu_account_choice_opens_the_account_form(hass):
    """Menu : « compte » ouvre le formulaire de connexion du flux amont, sans reproposer le menu."""
    MockConfigEntry(domain="dreame_vacuum", unique_id="aa:bb:cc:dd:ee:ff", title="DreameBot D10 Plus", data=SOURCE_DATA).add_to_hass(hass)
    p1, p2, p3 = _patch_setup()
    with p1, p2, p3:
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        assert result["type"] is FlowResultType.MENU
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"next_step_id": "account"})
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"


async def test_import_aborts_when_the_source_was_configured_meanwhile(hass):
    """Robot importé entre-temps (autre onglet) : plus rien à importer, pas de doublon."""
    MockConfigEntry(domain="dreame_vacuum", unique_id="aa:bb:cc:dd:ee:ff", title="DreameBot D10 Plus", data=SOURCE_DATA).add_to_hass(hass)
    p1, p2, p3 = _patch_setup()
    with p1, p2, p3:
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        assert result["type"] is FlowResultType.MENU
        MockConfigEntry(domain=DOMAIN, unique_id="aa:bb:cc:dd:ee:ff").add_to_hass(hass)
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"next_step_id": "import_tasshack"})
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "nothing_to_import"
    assert len(hass.config_entries.async_entries(DOMAIN)) == 1


def _two_sources(hass):
    first = MockConfigEntry(domain="dreame_vacuum", unique_id="aa:bb:cc:dd:ee:01", title="Étage", data={**SOURCE_DATA, "mac": "aa:bb:cc:dd:ee:01"})
    second = MockConfigEntry(domain="dreame_vacuum", unique_id="aa:bb:cc:dd:ee:02", title="Rez-de-chaussée", data={**SOURCE_DATA, "mac": "aa:bb:cc:dd:ee:02"})
    first.add_to_hass(hass)
    second.add_to_hass(hass)
    return first, second


async def test_import_with_several_robots_asks_which_one(hass):
    """Plusieurs robots Dreame Vacuum : liste au choix, puis import de celui choisi."""
    _first, second = _two_sources(hass)
    p1, p2, p3 = _patch_setup()
    with p1, p2, p3:
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"next_step_id": "import_tasshack"})
        assert result["type"] is FlowResultType.FORM
        assert result["step_id"] == "import_tasshack"
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"source_entry": second.entry_id})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Rez-de-chaussée"
    assert result["result"].unique_id == "aa:bb:cc:dd:ee:02"


async def test_import_aborts_when_the_chosen_robot_is_gone(hass):
    """Robot choisi importé (ou retiré) entre l'affichage de la liste et sa validation :
    abandon, jamais l'import d'un autre robot à sa place."""
    _first, second = _two_sources(hass)
    p1, p2, p3 = _patch_setup()
    with p1, p2, p3:
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"next_step_id": "import_tasshack"})
        assert result["type"] is FlowResultType.FORM
        MockConfigEntry(domain=DOMAIN, unique_id=second.unique_id).add_to_hass(hass)
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"source_entry": second.entry_id})
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "nothing_to_import"
    assert [e.unique_id for e in hass.config_entries.async_entries(DOMAIN)] == [second.unique_id]
