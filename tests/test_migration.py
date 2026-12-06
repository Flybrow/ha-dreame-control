"""Bascule depuis Dreame Vacuum : reprise des identifiants et personnalisations."""

from types import SimpleNamespace
from unittest.mock import patch

from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control import migration

MAC = "AA:BB:CC:DD:EE:01"


async def _setup(hass):
    old_entry = MockConfigEntry(domain="dreame_vacuum", unique_id=MAC.lower(), title="Dreame D10 Plus")
    new_entry = MockConfigEntry(domain=DOMAIN, unique_id=MAC.lower(), title="DreameBot D10 Plus")
    old_entry.add_to_hass(hass)
    new_entry.add_to_hass(hass)
    reg = er.async_get(hass)
    reg.async_get_or_create("vacuum", "dreame_vacuum", f"{MAC}_dreame_vacuum", config_entry=old_entry, suggested_object_id="robot")
    reg.async_get_or_create("sensor", "dreame_vacuum", f"{MAC}_battery_level", config_entry=old_entry, suggested_object_id="robot_battery")
    reg.async_update_entity("sensor.robot_battery", name="Batterie aspi", icon="mdi:battery")
    reg.async_get_or_create("vacuum", DOMAIN, f"{MAC}_{DOMAIN}", config_entry=new_entry, suggested_object_id="robot_2")
    reg.async_get_or_create("sensor", DOMAIN, f"{MAC}_battery_level", config_entry=new_entry, suggested_object_id="robot_battery_2")
    return old_entry, new_entry


def _coordinator():
    return SimpleNamespace(device=SimpleNamespace(mac=MAC))


async def test_plan_matches_entities(hass):
    _, new_entry = await _setup(hass)
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        plan = migration._plan(hass, new_entry.entry_id)
    assert plan["available"]
    assert {(r["from"], r["to"]) for r in plan["renames"]} == {
        ("vacuum.robot_2", "vacuum.robot"),
        ("sensor.robot_battery_2", "sensor.robot_battery"),
    }


async def test_run_renames_and_keeps_customizations(hass, hass_ws_client):
    old_entry, new_entry = await _setup(hass)
    migration.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert msg["result"]["renamed"] == 2
    reg = er.async_get(hass)
    battery = reg.async_get("sensor.robot_battery")
    assert battery.platform == DOMAIN
    assert battery.name == "Batterie aspi"
    assert battery.icon == "mdi:battery"
    assert reg.async_get("vacuum.robot").platform == DOMAIN
    assert hass.config_entries.async_get_entry(old_entry.entry_id) is None


async def test_run_resumes_after_interruption(hass, hass_ws_client):
    old_entry, new_entry = await _setup(hass)
    migration.register(hass)
    client = await hass_ws_client(hass)
    real_apply = migration._apply
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        # Arrêt brutal juste après la suppression de Dreame Vacuum.
        with patch.object(migration, "_apply", side_effect=RuntimeError("stop")):
            await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
            assert not (await client.receive_json())["success"]
        assert hass.config_entries.async_get_entry(old_entry.entry_id) is None
        await client.send_json({"id": 2, "type": "dreame_control/migration/plan", "entry_id": new_entry.entry_id})
        plan = (await client.receive_json())["result"]
        assert plan["available"] and plan["resume"]
        with patch.object(migration, "_apply", side_effect=real_apply):
            await client.send_json({"id": 3, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
            msg = await client.receive_json()
    assert msg["success"], msg
    battery = er.async_get(hass).async_get("sensor.robot_battery")
    assert battery.platform == DOMAIN
    assert battery.name == "Batterie aspi"
