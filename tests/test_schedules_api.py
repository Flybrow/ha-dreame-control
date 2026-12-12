"""Programmations en lecture seule pour un utilisateur non administrateur."""

from types import SimpleNamespace
from unittest.mock import patch

import pytest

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
        "triggers": [{"trigger": "time", "at": "07:30:00"}],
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


# Déclencheur horaire de la programmation : HA garde sa minuterie jusqu'à l'arrêt.
@pytest.mark.parametrize("expected_lingering_timers", [True])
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
    # Elle nettoie, mais sans heure fixe : vue d'agenda sans déclencheur, et sans sa cible.
    assert automations["automation.par_appareil"]["agenda"] == {"triggers": [], "conditions": [], "actions": [{"action": "vacuum.start"}]}
    assert "agenda" not in automations["automation.matin"]


async def test_unknown_robot(hass, hass_ws_client):
    schedules_api.register(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/schedules/list", "entry_id": "nope"})
    msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"


def test_only_pure_dreame_control_schedules_are_detailed():
    from custom_components.dreame_control.control.schedules_api import is_schedule

    clean = {"alias": "dc:clean", "action": "vacuum.start"}
    at = {"triggers": [{"trigger": "time", "at": "10:00:00"}]}
    assert is_schedule({**at, "actions": [clean], "conditions": [{"alias": "dc:map", "condition": "template"}]})
    # Complétée dans HA (notification) : plus une programmation simple, pas détaillée.
    assert not is_schedule({**at, "actions": [clean, {"action": "notify.mobile_app_x", "data": {"message": "x"}}]})
    assert not is_schedule({**at, "actions": [{"action": "light.turn_on"}]})
    assert not is_schedule({**at, "actions": []})
    assert not is_schedule(None)
    # Déclencheur remplacé (webhook secret, entité…) ou plusieurs déclencheurs : pas détaillée.
    assert not is_schedule({"triggers": [{"trigger": "webhook", "webhook_id": "secret"}], "actions": [clean]})
    assert not is_schedule({"triggers": [{"trigger": "time", "at": "input_datetime.x"}], "actions": [clean]})
    assert not is_schedule({"triggers": [at["triggers"][0], at["triggers"][0]], "actions": [clean]})
    # Plus de déclencheurs et de conditions du Planning : détaillée.
    more = {
        "triggers": [
            {"trigger": "time", "at": ["10:00:00", "15:00:00"]},
            {"id": "dc:away", "trigger": "template", "value_template": "{{ states('zone.home') | int(-1) == 0 }}", "for": {"minutes": 10}},
            {"id": "dc:state:2", "trigger": "state", "entity_id": "alarm_control_panel.maison", "to": "armed_away"},
        ],
        "conditions": [{"alias": "dc:days", "condition": "time", "weekday": ["mon"]}, {"alias": "dc:if:numeric:0", "condition": "numeric_state"}],
        "actions": [clean],
    }
    assert is_schedule(more)
    # Sans heure fixe : seulement les déclencheurs du Planning.
    assert is_schedule({**more, "triggers": more["triggers"][1:]})
    # Webhook (identifiant secret) déguisé en déclencheur « dc: » : pas détaillé.
    assert not is_schedule({**at, "triggers": [{"id": "dc:away", "trigger": "webhook", "webhook_id": "secret"}], "actions": [clean]})
    assert not is_schedule({**at, "triggers": [{"id": "dc:state:0", "trigger": "state", "entity_id": "x.y", "webhook_id": "s"}], "actions": [clean]})
    # « Tout le monde part » sur des entités choisies : détaillée ; autre gabarit : non.
    entities_away = "{{ ['person.alex', 'binary_sensor.salon'] | map('states') | select('in', ['home', 'on', 'unknown', 'unavailable']) | list | count == 0 }}"
    away = {"id": "dc:away", "trigger": "template", "value_template": entities_away}
    assert is_schedule({**more, "triggers": [away]})
    assert not is_schedule({**more, "triggers": [{**away, "value_template": "{{ states('input_text.secret') == 'x' }}"}]})


def test_agenda_view_of_a_custom_schedule():
    """Programmation complétée dans HA (configuration réelle) : seules ses heures, ses jours, ses
    plages horaires en clair et son étage sont gardés ; aucune entité, cible ou donnée."""
    raw = {
        "id": "dreame_control_mxcazdzr",
        "alias": "Nettoyage quotidien",
        "triggers": [
            {"trigger": "time", "at": "10:00:00", "weekday": ["mon", "tue", "wed", "thu", "fri"]},
            {"trigger": "time", "at": "input_datetime.reveil"},
            {"trigger": "state", "entity_id": "person.moi"},
        ],
        "conditions": [
            {"alias": "dc:map", "condition": "template", "value_template": "{{ state_attr('vacuum.dreamebot_d10_plus', 'selected_map_id') | int(-1) == 3 }}"},
            {"condition": "cover.shutter_is_open", "target": {"entity_id": "cover.chambre_parental"}, "options": {"for": "00:00:00"}},
            {"condition": "and", "conditions": [{"condition": "time", "after": "input_datetime.debut", "before": "12:00", "weekday": "mon"}]},
            {"condition": "time", "weekday": "tue", "enabled": False},
        ],
        "actions": [
            {"alias": "dc:suction", "action": "select.select_option", "target": {"entity_id": "select.dreame_d10_plus_suction_level"}, "data": {"option": "turbo"}},
            {"choose": [{"conditions": [], "sequence": [{"action": "dreame_control.vacuum_clean_segment", "data": {"segments": [1, 2]}}]}]},
            {"action": "notify.mobile_app_pixel", "data": {"message": "secret"}},
        ],
    }
    assert schedules_api.agenda_view(raw) == {
        "triggers": [{"trigger": "time", "at": ["10:00:00"], "weekday": ["mon", "tue", "wed", "thu", "fri"]}],
        "conditions": [
            {"alias": "dc:map", "condition": "template", "value_template": "== 3"},
            {"condition": "time", "weekday": ["mon"], "before": "12:00"},
        ],
        "actions": [{"action": "dreame_control.vacuum_clean_segment"}],
    }


def test_agenda_view_needs_a_cleaning():
    reminder = {"triggers": [{"trigger": "time", "at": "20:00"}], "actions": [{"action": "notify.notify", "data": {"message": "x"}}]}
    assert schedules_api.agenda_view(reminder) is None
    disabled = {"triggers": [{"trigger": "time", "at": "20:00"}], "actions": [{"action": "vacuum.start", "enabled": False}]}
    assert schedules_api.agenda_view(disabled) is None


def test_schedule_without_usable_trigger_is_not_detailed():
    from custom_components.dreame_control.control.schedules_api import is_schedule

    clean = {"alias": "dc:clean", "action": "vacuum.start"}
    assert not is_schedule({"triggers": [], "actions": [clean]})
    assert not is_schedule({"triggers": ["10:00"], "actions": [clean]})


def test_agenda_view_reads_and_shorthand_conditions():
    """Bloc « and » abrégé (and: [...]) : ses conditions comptent comme celles du haut."""
    raw = {
        "triggers": [{"trigger": "time", "at": "08:00"}],
        "conditions": [{"and": [{"condition": "time", "weekday": ["sat", "sun"], "after": "07:00"}]}],
        "actions": [{"action": "vacuum.start"}],
    }
    assert schedules_api.agenda_view(raw)["conditions"] == [{"condition": "time", "weekday": ["sat", "sun"], "after": "07:00"}]


async def test_automation_without_entity_is_skipped(hass):
    """Automatisation citée mais absente du composant (en cours de rechargement) : ignorée."""
    entry = MockConfigEntry(domain=DOMAIN, unique_id=MAC.lower(), title="Robot")
    entry.add_to_hass(hass)
    dr.async_get(hass).async_get_or_create(config_entry_id=entry.entry_id, identifiers={(DOMAIN, MAC)})
    with patch("homeassistant.components.automation.automations_with_device", return_value=["automation.fantome"]):
        assert schedules_api.robot_automations(hass, entry.entry_id, MAC) == []
