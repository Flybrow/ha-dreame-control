"""Programmations en lecture seule pour un utilisateur non administrateur."""

from types import SimpleNamespace
from unittest.mock import patch

from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control import schedules_api

MAC = "AA:BB:CC:DD:EE:01"


async def _setup(hass):
    entry = MockConfigEntry(domain=DOMAIN, unique_id=MAC.lower(), title="Robot")
    entry.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(config_entry_id=entry.entry_id, identifiers={(DOMAIN, MAC)})
    er.async_get(hass).async_get_or_create(
        "vacuum", DOMAIN, f"{MAC}_{DOMAIN}", config_entry=entry, device_id=device.id, suggested_object_id="robot"
    )
    morning = {
        "id": "dc_1",
        "alias": "Matin",
        "triggers": [{"trigger": "event", "event_type": "morning"}],
        "actions": [{"action": "vacuum.start", "target": {"entity_id": "vacuum.robot"}, "alias": "dc:clean"}],
    }
    by_device = {
        "id": "dev_1",
        "alias": "Par appareil",
        "triggers": [{"trigger": "event", "event_type": "x"}],
        # Désigne l'appareil seulement (aucune entité citée).
        "actions": [{"action": "vacuum.start", "target": {"device_id": device.id}}],
    }
    unrelated = {
        "id": "other",
        "alias": "Lumière",
        "triggers": [{"trigger": "event", "event_type": "evening"}],
        "actions": [{"action": "light.turn_on", "target": {"entity_id": "light.couloir"}}],
    }
    assert await async_setup_component(hass, "automation", {"automation": [morning, unrelated, by_device]})
    await hass.async_block_till_done()
    return entry, morning


async def test_non_admin_reads_only_the_robot_schedules(hass, hass_ws_client, hass_read_only_access_token):
    entry, morning = await _setup(hass)
    schedules_api.register(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    coordinator = SimpleNamespace(device=SimpleNamespace(mac=MAC))
    with patch.object(schedules_api, "get_coordinator", return_value=coordinator):
        await client.send_json({"id": 1, "type": "dreame_control/schedules/list", "entry_id": entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    automations = {a["entity_id"]: a for a in msg["result"]["automations"]}
    # La programmation du robot (par entité) et celle qui désigne l'appareil ; jamais l'autre.
    assert set(automations) == {"automation.matin", "automation.par_appareil"}
    assert automations["automation.matin"]["id"] == "dc_1"
    assert automations["automation.matin"]["name"] == "Matin"
    assert automations["automation.matin"]["config"]["actions"] == morning["actions"]
    # Automatisation liée au robot mais pas une programmation Dreame Control : pas de détail
    # (HA réserve la configuration des automatisations aux administrateurs).
    assert automations["automation.par_appareil"]["config"] is None


async def test_unknown_robot(hass, hass_ws_client):
    schedules_api.register(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/schedules/list", "entry_id": "nope"})
    msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"
