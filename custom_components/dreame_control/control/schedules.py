"""Programmations gérées par Home Assistant (jamais écrites dans le robot).

Chaque programmation : heure, jours, type de nettoyage (complet, pièces,
zones), puissance d'aspiration, passages, et option « seulement si personne
n'est à la maison ». Un déclencheur horaire par programmation active.
"""

from __future__ import annotations

import uuid
from typing import Any

import voluptuous as vol

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from ..const import DOMAIN, LOGGER

STORAGE_VERSION = 1
EVENT_SCHEDULE = f"{DOMAIN}_schedule"

RECT = vol.All([vol.Coerce(int)], vol.Length(min=4, max=4))
SCHEDULE_SCHEMA = vol.Schema(
    {
        vol.Optional("id"): str,
        vol.Optional("name", default=""): str,
        vol.Required("enabled"): bool,
        vol.Required("time"): vol.Match(r"^([01]\d|2[0-3]):[0-5]\d$"),
        # 0 = lundi … 6 = dimanche ; vide = une seule fois (prochaine occurrence).
        vol.Required("days"): [vol.All(int, vol.Range(min=0, max=6))],
        vol.Required("mode"): vol.In(["all", "rooms", "zone"]),
        vol.Optional("rooms", default=[]): [vol.Coerce(int)],
        vol.Optional("zones", default=[]): [RECT],
        vol.Optional("repeats", default=1): vol.All(int, vol.Range(min=1, max=3)),
        vol.Optional("suction"): vol.Any(None, str),
        vol.Optional("only_when_away", default=False): bool,
    }
)


class ScheduleManager:
    """Programmations d'un appareil : stockage, déclencheurs et exécution."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._hass = hass
        self._entry_id = entry_id
        self._store: Store[list[dict[str, Any]]] = Store(hass, STORAGE_VERSION, f"{DOMAIN}.schedules.{entry_id}")
        self._items: list[dict[str, Any]] = []
        self._unsubs: list[CALLBACK_TYPE] = []

    async def async_load(self) -> None:
        self._items = await self._store.async_load() or []
        self._arm()

    @callback
    def async_unload(self) -> None:
        self._disarm()

    @property
    def items(self) -> list[dict[str, Any]]:
        return list(self._items)

    async def async_save(self, schedule: dict[str, Any]) -> dict[str, Any]:
        schedule = SCHEDULE_SCHEMA(schedule)
        schedule.setdefault("id", uuid.uuid4().hex[:12])
        index = next((i for i, s in enumerate(self._items) if s["id"] == schedule["id"]), None)
        if index is None:
            self._items.append(schedule)
        else:
            self._items[index] = schedule
        await self._persist()
        return schedule

    async def async_delete(self, schedule_id: str) -> None:
        self._items = [s for s in self._items if s["id"] != schedule_id]
        await self._persist()

    async def async_run(self, schedule_id: str) -> None:
        schedule = next((s for s in self._items if s["id"] == schedule_id), None)
        if schedule is not None:
            await self._execute(schedule, manual=True)

    async def _persist(self) -> None:
        await self._store.async_save(self._items)
        self._arm()

    # --- Déclencheurs -------------------------------------------------------

    @callback
    def _disarm(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()

    @callback
    def _arm(self) -> None:
        self._disarm()
        for schedule in self._items:
            if not schedule["enabled"]:
                continue
            hour, minute = (int(v) for v in schedule["time"].split(":"))
            schedule_id = schedule["id"]

            @callback
            def fire(now, schedule_id=schedule_id) -> None:
                current = next((s for s in self._items if s["id"] == schedule_id), None)
                if current is None or not current["enabled"]:
                    return
                if current["days"] and now.weekday() not in current["days"]:
                    return
                self._hass.async_create_task(self._execute(current))

            self._unsubs.append(async_track_time_change(self._hass, fire, hour=hour, minute=minute, second=0))

    # --- Exécution ----------------------------------------------------------

    def _entity(self, platform: str, key: str | None = None) -> str | None:
        registry = er.async_get(self._hass)
        for item in er.async_entries_for_config_entry(registry, self._entry_id):
            if item.domain == platform and (key is None or item.unique_id.endswith(f"_{key}")):
                return item.entity_id
        return None

    def _someone_home(self) -> bool:
        home = self._hass.states.get("zone.home")
        try:
            return home is not None and int(float(home.state)) > 0
        except ValueError:
            return False

    async def _execute(self, schedule: dict[str, Any], manual: bool = False) -> None:
        vacuum = self._entity("vacuum")
        result = "started"
        try:
            if vacuum is None:
                result = "no_vacuum"
            elif not manual and schedule["only_when_away"] and self._someone_home():
                result = "skipped_someone_home"
            elif (state := self._hass.states.get(vacuum)) and state.state == "cleaning":
                result = "skipped_already_cleaning"
            else:
                await self._start(schedule, vacuum)
        except Exception as err:  # noqa: BLE001 - une programmation ratée est signalée, pas fatale
            LOGGER.warning("Dreame Control : programmation %s en échec : %s", schedule["id"], err)
            result = "failed"

        # Une programmation sans jours ne s'exécute qu'une fois.
        if not manual and not schedule["days"] and result != "failed":
            schedule["enabled"] = False
            await self._persist()

        self._hass.bus.async_fire(
            EVENT_SCHEDULE,
            {"entry_id": self._entry_id, "schedule_id": schedule["id"], "name": schedule.get("name"), "result": result},
        )
        LOGGER.info("Dreame Control : programmation %s → %s", schedule["id"], result)

    async def _start(self, schedule: dict[str, Any], vacuum: str) -> None:
        call = self._hass.services.async_call
        suction_entity = self._entity("select", "suction_level")
        if schedule.get("suction") and suction_entity:
            await call("select", "select_option", {"entity_id": suction_entity, "option": schedule["suction"]}, blocking=True)
        repeats = schedule["repeats"]
        if schedule["mode"] == "rooms" and schedule["rooms"]:
            await call(DOMAIN, "vacuum_clean_segment", {"entity_id": vacuum, "segments": schedule["rooms"], "repeats": repeats}, blocking=True)
        elif schedule["mode"] == "zone" and schedule["zones"]:
            await call(DOMAIN, "vacuum_clean_zone", {"entity_id": vacuum, "zone": schedule["zones"], "repeats": repeats}, blocking=True)
        else:
            await call("vacuum", "start", {"entity_id": vacuum}, blocking=True)


def get_schedules(hass: HomeAssistant) -> dict[str, ScheduleManager]:
    return hass.data.setdefault(f"{DOMAIN}_schedules", {})


async def async_setup_schedules(hass: HomeAssistant, entry_id: str) -> None:
    managers = get_schedules(hass)
    if entry_id in managers:
        return
    manager = ScheduleManager(hass, entry_id)
    await manager.async_load()
    managers[entry_id] = manager
    LOGGER.debug("Dreame Control : %d programmation(s) chargée(s) à %s", len(manager.items), dt_util.now())


@callback
def async_unload_schedules(hass: HomeAssistant, entry_id: str) -> None:
    manager = get_schedules(hass).pop(entry_id, None)
    if manager:
        manager.async_unload()
