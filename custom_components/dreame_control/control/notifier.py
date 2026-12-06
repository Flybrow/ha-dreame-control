"""Notifications téléphone et liste « À faire ».

- Nettoyage terminé : surface, durée et image de la carte.
- Erreur : explication et boutons d'action (Reprendre, Base) sur l'appli mobile.
- Consommable usé : notification et ajout à la liste « À faire » (une seule fois
  par usure ; réarmé quand la pièce est remise à zéro).
"""

from __future__ import annotations

from typing import Any

from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from ..const import DOMAIN, LOGGER
from .settings import Settings

ACTION_PREFIX = "DREAME_CONTROL"
EVENT_ACTION = "mobile_app_notification_action"

TEXTS = {
    "en": {
        "finished": "Cleaning finished",
        "finished_body": "{area} m² in {time} min.",
        "error": "Robot vacuum: problem",
        "consumable": "{name}: {value} % left",
        "consumable_body": "Time to replace it.",
        "todo": "Replace: {name}",
        "resume": "Resume",
        "dock": "Dock",
    },
    "fr": {
        "finished": "Nettoyage terminé",
        "finished_body": "{area} m² en {time} min.",
        "error": "Aspirateur : problème",
        "consumable": "{name} : {value} % restants",
        "consumable_body": "Il est temps de le remplacer.",
        "todo": "Remplacer : {name}",
        "resume": "Reprendre",
        "dock": "Base",
    },
}

CLEANING_STATES = ("cleaning", "returning", "paused")


class Notifier:
    def __init__(self, hass: HomeAssistant, entry_id: str, settings: Settings) -> None:
        self._hass = hass
        self._entry_id = entry_id
        self._settings = settings
        self._unsubs: list[CALLBACK_TYPE] = []
        self._last_state: str | None = None
        self._last_error: str | None = None

    def _texts(self) -> dict[str, str]:
        return TEXTS.get((self._hass.config.language or "en").split("-")[0], TEXTS["en"])

    def _entities(self) -> dict[str, dict[str, str]]:
        registry = er.async_get(self._hass)
        out: dict[str, dict[str, str]] = {}
        for item in er.async_entries_for_config_entry(registry, self._entry_id):
            key = item.unique_id.split("_", 1)[1] if item.unique_id.count(":") >= 5 else item.unique_id
            out.setdefault(item.domain, {})[key] = item.entity_id
        return out

    @callback
    def start(self, coordinator) -> None:
        self._unsubs.append(coordinator.async_add_listener(self._on_update))
        self._unsubs.append(self._hass.bus.async_listen(EVENT_ACTION, self._on_action))

    @callback
    def stop(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()

    # --- Détection ----------------------------------------------------------

    @callback
    def _on_update(self) -> None:
        ents = self._entities()
        vacuum = next(iter(ents.get("vacuum", {}).values()), None)
        state = self._hass.states.get(vacuum) if vacuum else None
        if state is None:
            return
        data = self._settings.data

        # Fin de nettoyage : on quitte un état actif pour la base.
        if self._last_state in CLEANING_STATES and state.state == "docked" and data["notify_finished"]:
            area = self._value(ents, "cleaned_area")
            time = self._value(ents, "cleaning_time")
            camera = ents.get("camera", {}).get("map_map")
            self._notify(
                self._texts()["finished"],
                self._texts()["finished_body"].format(area=area or "?", time=time or "?"),
                {"image": f"/api/camera_proxy/{camera}"} if camera else {},
            )
        self._last_state = state.state

        # Erreur : nouvelle erreur signalée par le capteur « error ».
        error_id = ents.get("sensor", {}).get("error")
        error = self._hass.states.get(error_id) if error_id else None
        error_key = error.state if error and error.state not in ("no_error", "unavailable", "unknown") else None
        if error_key and error_key != self._last_error and data["notify_error"]:
            t = self._texts()
            self._notify(
                t["error"],
                error.attributes.get("description") or error_key,
                {
                    "actions": [
                        {"action": f"{ACTION_PREFIX}_RESUME_{self._entry_id}", "title": t["resume"]},
                        {"action": f"{ACTION_PREFIX}_DOCK_{self._entry_id}", "title": t["dock"]},
                    ]
                },
            )
        self._last_error = error_key

        self._check_consumables(ents)

    def _value(self, ents: dict[str, dict[str, str]], key: str) -> str | None:
        entity_id = ents.get("sensor", {}).get(key)
        state = self._hass.states.get(entity_id) if entity_id else None
        return state.state if state and state.state not in ("unknown", "unavailable") else None

    @callback
    def _check_consumables(self, ents: dict[str, dict[str, str]]) -> None:
        data = self._settings.data
        threshold = data["consumable_threshold"]
        changed = False
        for key, entity_id in ents.get("sensor", {}).items():
            if not key.endswith("_left") or key.endswith("_time_left"):
                continue
            state = self._hass.states.get(entity_id)
            try:
                value = float(state.state) if state else None
            except ValueError:
                value = None
            if value is None:
                continue
            if value > threshold:
                if key in self._settings.notified:
                    self._settings.notified.discard(key)
                    changed = True
                continue
            if key in self._settings.notified:
                continue
            self._settings.notified.add(key)
            changed = True
            name = state.attributes.get("friendly_name", key)
            t = self._texts()
            if data["notify_consumable"]:
                self._notify(t["consumable"].format(name=name, value=int(value)), t["consumable_body"], {})
            if data["todo_entity"]:
                self._hass.async_create_task(
                    self._hass.services.async_call(
                        "todo", "add_item", {"entity_id": data["todo_entity"], "item": t["todo"].format(name=name)}
                    )
                )
        if changed:
            self._hass.async_create_task(self._settings.async_save())

    # --- Envoi et actions ---------------------------------------------------

    @callback
    def _notify(self, title: str, message: str, extra: dict[str, Any]) -> None:
        for target in self._settings.data["notify_targets"]:
            payload = {"title": title, "message": message}
            if extra:
                payload["data"] = {"tag": f"{DOMAIN}_{self._entry_id}", **extra}
            self._hass.async_create_task(self._safe_call("notify", target, payload))

    async def _safe_call(self, domain: str, service: str, data: dict[str, Any]) -> None:
        try:
            await self._hass.services.async_call(domain, service, data, blocking=True)
        except Exception as err:  # noqa: BLE001 - une notification ratée ne doit rien casser
            LOGGER.warning("Dreame Control : %s.%s a échoué : %s", domain, service, err)

    @callback
    def _on_action(self, event: Event) -> None:
        action = str(event.data.get("action", ""))
        if not action.startswith(f"{ACTION_PREFIX}_") or not action.endswith(self._entry_id):
            return
        vacuum = next(iter(self._entities().get("vacuum", {}).values()), None)
        if not vacuum:
            return
        service = "start" if "_RESUME_" in action else "return_to_base" if "_DOCK_" in action else None
        if service:
            self._hass.async_create_task(self._safe_call("vacuum", service, {"entity_id": vacuum}))
