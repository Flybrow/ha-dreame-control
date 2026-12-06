"""Programmations gérées par Home Assistant."""

from datetime import timedelta

from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control.schedules import ScheduleManager

VACUUM = "vacuum.robot"


async def _manager(hass):
    entry = MockConfigEntry(domain=DOMAIN, unique_id="aa")
    entry.add_to_hass(hass)
    reg = er.async_get(hass)
    reg.async_get_or_create("vacuum", DOMAIN, "aa_dreame_control", config_entry=entry, suggested_object_id="robot")
    reg.async_get_or_create("select", DOMAIN, "aa_suction_level", config_entry=entry, suggested_object_id="suction")
    hass.states.async_set(VACUUM, "docked")
    manager = ScheduleManager(hass, entry.entry_id)
    await manager.async_load()
    return manager


def _next(hour: int, minute: int):
    now = dt_util.now()
    target = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
    return target if target > now else target + timedelta(days=1)


async def test_rooms_schedule_runs_at_time(hass):
    manager = await _manager(hass)
    clean = async_mock_service(hass, DOMAIN, "vacuum_clean_segment")
    suction = async_mock_service(hass, "select", "select_option")
    target = _next(10, 30)
    await manager.async_save(
        {"enabled": True, "time": "10:30", "days": [target.weekday()], "mode": "rooms", "rooms": [2, 1], "repeats": 2, "suction": "turbo"}
    )
    async_fire_time_changed(hass, target)
    await hass.async_block_till_done()
    assert len(clean) == 1
    assert clean[0].data["segments"] == [2, 1]
    assert clean[0].data["repeats"] == 2
    assert suction[0].data["option"] == "turbo"


async def test_wrong_day_does_not_run(hass):
    manager = await _manager(hass)
    start = async_mock_service(hass, "vacuum", "start")
    target = _next(9, 0)
    await manager.async_save({"enabled": True, "time": "09:00", "days": [(target.weekday() + 1) % 7], "mode": "all"})
    async_fire_time_changed(hass, target)
    await hass.async_block_till_done()
    assert not start


async def test_only_when_away_skips(hass):
    manager = await _manager(hass)
    start = async_mock_service(hass, "vacuum", "start")
    events = []
    hass.bus.async_listen(f"{DOMAIN}_schedule", lambda e: events.append(e.data))
    hass.states.async_set("zone.home", "1")
    target = _next(8, 15)
    await manager.async_save({"enabled": True, "time": "08:15", "days": [], "mode": "all", "only_when_away": True})
    async_fire_time_changed(hass, target)
    await hass.async_block_till_done()
    assert not start
    assert events[0]["result"] == "skipped_someone_home"


async def test_once_disables_after_run(hass):
    manager = await _manager(hass)
    start = async_mock_service(hass, "vacuum", "start")
    target = _next(7, 45)
    saved = await manager.async_save({"enabled": True, "time": "07:45", "days": [], "mode": "all"})
    async_fire_time_changed(hass, target)
    await hass.async_block_till_done()
    assert len(start) == 1
    assert next(s for s in manager.items if s["id"] == saved["id"])["enabled"] is False


async def test_delete(hass):
    manager = await _manager(hass)
    saved = await manager.async_save({"enabled": True, "time": "07:45", "days": [0], "mode": "all"})
    await manager.async_delete(saved["id"])
    assert manager.items == []
