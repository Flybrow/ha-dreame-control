"""Zones de nettoyage nommées : reprise des anciens meubles, rectangle nettoyé, action par
nom, un bouton par zone."""

import re
from pathlib import Path
from types import SimpleNamespace

import pytest
import voluptuous as vol
from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er

from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control import cleaning_zones, local_map, zone_buttons
from custom_components.dreame_control.control.legacy_names import LEGACY_NAMES, LEGACY_OTHER

ROOT = Path(__file__).resolve().parents[1]
SOFA = {"id": "a1b2c3", "name": "Canapé", "x": 1000, "y": -500, "width": 1500, "height": 900, "angle": 0, "show_name": False}
TABLE = {**SOFA, "id": "d4e5f6", "name": "Table à manger", "x": -2000}


def test_legacy_names_match_the_interface():
    """Libellés repris = ceux qu'affichait l'interface (i18n des types de meubles)."""
    types = (ROOT / "frontend/src/map/furniture-types.ts").read_text(encoding="utf-8")
    keys = {int(t): k for t, k in re.findall(r'type: (\d+), label: "(\w+)"', types)}
    for lang, names in LEGACY_NAMES.items():
        source = (ROOT / f"frontend/src/i18n/{lang}.ts").read_text(encoding="utf-8")

        def text(key: str, source: str = source) -> str:
            return re.search(rf'^\s+{key}: "([^"]*)"', source, re.M).group(1)

        assert names == {t: text(k) for t, k in keys.items()}, lang
        assert LEGACY_OTHER[lang] == text("object_furniture")


def test_from_legacy_keeps_the_label_and_numbers_repeats():
    old = {"type": 6, "x": -2831.5, "y": -3697.0, "width": 2729.0, "height": 2312.0, "angle": 0.0}
    floors = {
        "3": {"furnitures": [old, {**old, "x": 0}, {**old, "type": 999}]},
        "4": {"furnitures": []},
        "5": {"background": {"image_id": "a" * 32}},
    }
    assert cleaning_zones.from_legacy(floors, "fr")
    zones = floors["3"]["zones"]
    assert [z["name"] for z in zones] == ["Table à manger", "Table à manger 2", "Meuble"]
    assert zones[0] == {**{k: old[k] for k in ("x", "y", "width", "height", "angle")}, "id": zones[0]["id"], "name": "Table à manger", "show_name": False}
    assert len({z["id"] for z in zones}) == 3
    assert cleaning_zones.ZONES(zones) == zones
    assert "furnitures" not in floors["3"] and "4" not in floors and floors["5"]
    # Rien à reprendre : rien ne change.
    assert not cleaning_zones.from_legacy(floors, "fr")
    # Langue sans traduction : anglais.
    other = {"1": {"furnitures": [old]}}
    cleaning_zones.from_legacy(other, "pt-BR")
    assert other["1"]["zones"][0]["name"] == "Dining table"


async def test_legacy_furniture_taken_over_once_on_load(hass):
    """Anciens meubles enregistrés : repris en zones au premier chargement et enregistrés
    aussitôt (mêmes identifiants après un redémarrage, pour les boutons)."""
    hass.config.language = "fr"
    store = local_map.get_local_map(hass, "e")._store
    await store.async_save({"floors": {"3": {"furnitures": [{"type": 6, "x": 0, "y": 0, "width": 900, "height": 900, "angle": 0}]}}})
    floors = await local_map.get_local_map(hass, "e").async_floors()
    assert [z["name"] for z in floors["3"]["zones"]] == ["Table à manger"]
    hass.data.pop(local_map.DATA_LOCAL_MAPS)
    again = await local_map.get_local_map(hass, "e").async_floors()
    assert again == floors


def test_zone_rect_matches_the_clean_tab():
    """Même rectangle que l'onglet Nettoyage (object-zone.ts) : droit, arrondi au mm,
    agrandi jusqu'à 400 mm, tourné : sa boîte englobante. Mêmes valeurs dans
    frontend/test/object-zone.test.ts (« le même que le serveur »)."""
    assert cleaning_zones.zone_rect(SOFA) == [250, -950, 1750, -50]
    assert cleaning_zones.zone_rect({**SOFA, "angle": 90}) == [550, -1250, 1450, 250]
    assert cleaning_zones.zone_rect({**SOFA, "width": 100, "height": 100}) == [800, -700, 1200, -300]
    # Moitiés arrondies vers le haut (Math.round), pas à l'entier pair.
    assert cleaning_zones.zone_rect({**SOFA, "x": 0.5, "width": 1000})[0] == -499


def test_names_unique_across_floors():
    floors = {"3": {"zones": [SOFA]}, "4": {"zones": [TABLE]}}
    cleaning_zones.check_names(floors, 3, [SOFA, {**TABLE, "id": "x1x2x3", "name": "Fauteuil"}])
    with pytest.raises(cleaning_zones.DuplicateName):
        cleaning_zones.check_names(floors, 3, [SOFA, {**SOFA, "id": "x1x2x3", "name": "TABLE A MANGER"}])
    # Sa propre ancienne liste ne compte pas : renommer ou garder un nom est permis.
    cleaning_zones.check_names(floors, 4, [{**TABLE, "name": "Canape 2"}])
    # Même identifiant sur deux étages : un seul bouton pour deux zones, refusé.
    with pytest.raises(vol.Invalid):
        cleaning_zones.check_names(floors, 3, [{**SOFA, "id": TABLE["id"]}])


def _device(selected: int | None = 3):
    return SimpleNamespace(
        mac="aa:bb",
        device_connected=True,
        status=SimpleNamespace(selected_map=SimpleNamespace(map_id=selected) if selected is not None else None),
    )


async def _setup(hass, device):
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    er.async_get(hass).async_get_or_create("vacuum", DOMAIN, "aa:bb", config_entry=entry, suggested_object_id="robot")
    local = local_map.get_local_map(hass, entry.entry_id)
    await local.async_set_zones(3, [SOFA])
    await local.async_set_zones(4, [TABLE])
    calls = []

    async def clean_zone(call):
        calls.append(dict(call.data))

    hass.services.async_register(DOMAIN, "vacuum_clean_zone", clean_zone)
    cleaning_zones.register_service(hass)
    return entry, calls


async def test_clean_named_zone_action(hass, monkeypatch):
    device = _device()
    monkeypatch.setattr(cleaning_zones, "get_coordinator", lambda _hass, _entry: SimpleNamespace(device=device))
    entry, calls = await _setup(hass, device)

    await hass.services.async_call(DOMAIN, "vacuum_clean_named_zone", {"entity_id": "vacuum.robot", "zone": "canape", "repeats": 2}, blocking=True)
    assert calls == [{"entity_id": "vacuum.robot", "zone": [[250, -950, 1750, -50]], "repeats": 2}]

    # Zone d'un autre étage : refusée (le robot nettoierait cet endroit sur sa carte actuelle).
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "vacuum_clean_named_zone", {"entity_id": "vacuum.robot", "zone": ["Canapé", "Table à manger"]}, blocking=True)
    assert err.value.translation_key == "zone_other_floor"
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "vacuum_clean_named_zone", {"entity_id": "vacuum.robot", "zone": "Cuisine"}, blocking=True)
    assert err.value.translation_key == "zone_not_found"
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "vacuum_clean_named_zone", {"entity_id": "vacuum.other", "zone": "Canapé"}, blocking=True)
    assert err.value.translation_key == "zone_no_vacuum"
    assert len(calls) == 1

    # Cible « appareil » (proposée par l'éditeur d'actions de HA) : son aspirateur.
    from homeassistant.helpers import device_registry as dr

    device_entry = dr.async_get(hass).async_get_or_create(config_entry_id=entry.entry_id, identifiers={(DOMAIN, "aa:bb")})
    er.async_get(hass).async_update_entity("vacuum.robot", device_id=device_entry.id)
    # L'appareil a aussi d'autres entités (boutons de zone…) : ignorées.
    button = er.async_get(hass).async_get_or_create("button", DOMAIN, "aa:bb_cleaning_zone_a1b2c3", config_entry=entry, device_id=device_entry.id)
    hass.states.async_set(button.entity_id, "unknown")
    await hass.services.async_call(DOMAIN, "vacuum_clean_named_zone", {"zone": "Canapé"}, target={"device_id": device_entry.id}, blocking=True)
    assert calls[-1] == {"entity_id": "vacuum.robot", "zone": [[250, -950, 1750, -50]], "repeats": 1}
    assert len(calls) == 2
    # Un appareil sans aspirateur Dreame Control : refusé, rien n'est lancé.
    other = dr.async_get(hass).async_get_or_create(config_entry_id=entry.entry_id, identifiers={(DOMAIN, "cc:dd")})
    sensor = er.async_get(hass).async_get_or_create("sensor", DOMAIN, "cc:dd_battery", config_entry=entry, device_id=other.id)
    hass.states.async_set(sensor.entity_id, "80")
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "vacuum_clean_named_zone", {"zone": "Canapé"}, target={"device_id": other.id}, blocking=True)
    assert err.value.translation_key == "zone_no_vacuum"
    assert len(calls) == 2
    # « all » : tous les aspirateurs Dreame Control.
    await hass.services.async_call(DOMAIN, "vacuum_clean_named_zone", {"entity_id": "all", "zone": "Canapé"}, blocking=True)
    assert calls[-1]["entity_id"] == "vacuum.robot" and len(calls) == 3


class FakeCoordinator:
    """Assez pour CoordinatorEntity : appareil et écouteurs."""

    def __init__(self, device) -> None:
        self.device = device
        self.last_update_success = True

    def async_add_listener(self, _update, _context=None):
        return lambda: None


async def test_one_button_per_zone_follows_the_zones(hass, monkeypatch):
    device = _device()
    monkeypatch.setattr(cleaning_zones, "get_coordinator", lambda _hass, _entry: SimpleNamespace(device=device))
    entry, calls = await _setup(hass, device)
    added = []
    registry = er.async_get(hass)

    def add(entities):
        for entity in entities:
            entity.hass = hass
            entity.entity_id = f"button.zone_{entity.zone_id}"
            registry.async_get_or_create("button", DOMAIN, entity.unique_id, config_entry=entry, suggested_object_id=f"zone_{entity.zone_id}")
        added.extend(entities)

    await zone_buttons.async_setup_zone_buttons(hass, entry, FakeCoordinator(device), add)
    by_id = {b.zone_id: b for b in added}
    assert set(by_id) == {SOFA["id"], TABLE["id"]}
    assert by_id[SOFA["id"]].translation_placeholders == {"name": "Canapé"}
    # Bouton d'une zone d'un autre étage : indisponible.
    assert by_id[SOFA["id"]].available and not by_id[TABLE["id"]].available

    await by_id[SOFA["id"]].async_press()
    assert calls[-1]["zone"] == [[250, -950, 1750, -50]]

    # Renommée : même entité, nouveau nom ; supprimée : retirée du registre ; nouvelle : ajoutée.
    local = local_map.get_local_map(hass, entry.entry_id)
    by_id[SOFA["id"]].async_write_ha_state = lambda: None
    await local.async_set_zones(3, [{**SOFA, "name": "Sofa"}, {**SOFA, "id": "f0f0f0", "name": "Fauteuil"}])
    await local.async_set_zones(4, [])
    await hass.async_block_till_done()
    assert by_id[SOFA["id"]].translation_placeholders == {"name": "Sofa"}
    assert [b.zone_id for b in added] == [SOFA["id"], TABLE["id"], "f0f0f0"]
    assert registry.async_get_entity_id("button", DOMAIN, f"aa:bb_cleaning_zone_{TABLE['id']}") is None
    assert registry.async_get_entity_id("button", DOMAIN, f"aa:bb_cleaning_zone_{SOFA['id']}")


def test_own_action_declared_and_translated():
    """L'action propre a son entrée dans services.yaml (cibles, champs) et ses textes."""
    import json

    import yaml

    services = yaml.safe_load((ROOT / "custom_components/dreame_control/services.yaml").read_text(encoding="utf-8"))
    assert set(services[cleaning_zones.SERVICE_CLEAN_NAMED_ZONE]["fields"]) == {"zone", "repeats"}
    for lang in ("en", "fr"):
        strings = json.loads((ROOT / f"custom_components/dreame_control/translations/{lang}.json").read_text(encoding="utf-8"))
        assert set(strings["services"]["vacuum_clean_named_zone"]["fields"]) == {"zone", "repeats"}
        assert {"zone_not_found", "zone_other_floor", "zone_no_vacuum"} <= set(strings["exceptions"])
        assert "{name}" in strings["entity"]["button"]["cleaning_zone"]["name"]


# --- Aspirateur absent, robot non chargé, boutons ---------------------------------------


async def test_zone_without_vacuum_entity_refused(hass, monkeypatch):
    """Zone trouvée mais aspirateur de l'appareil retiré du registre : zone_no_vacuum, rien lancé."""
    device = _device()
    monkeypatch.setattr(cleaning_zones, "get_coordinator", lambda _hass, _entry: SimpleNamespace(device=device))
    entry, calls = await _setup(hass, device)
    er.async_get(hass).async_remove("vacuum.robot")
    with pytest.raises(ServiceValidationError) as err:
        await cleaning_zones.async_clean_zones(hass, entry.entry_id, ["Canapé"])
    assert err.value.translation_key == "zone_no_vacuum"
    assert calls == []


async def test_named_zone_action_on_unloaded_robot(hass):
    """Aspirateur Dreame Control dont l'appareil n'est pas chargé (robot injoignable au
    démarrage) : erreur zone_no_vacuum compréhensible, pas une exception interne."""
    entry, calls = await _setup(hass, _device())
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "vacuum_clean_named_zone", {"entity_id": "vacuum.robot", "zone": "Canapé"}, blocking=True)
    assert err.value.translation_key == "zone_no_vacuum"
    assert calls == []


async def test_target_entities_with_both_home_assistant_signatures(hass):
    """async_extract_entity_ids avec ou sans `hass` selon la version de HA : appelée correctement."""
    from unittest.mock import patch

    received = []

    async def without_hass(call):
        received.append(("call", call))
        return {"vacuum.robot"}

    async def with_hass(hass, call):  # même nom que le paramètre de HA
        received.append((hass, call))
        return {"vacuum.autre"}

    call = SimpleNamespace(data={})
    with patch.object(cleaning_zones, "async_extract_entity_ids", without_hass):
        assert await cleaning_zones._target_entities(hass, call) == {"vacuum.robot"}
    with patch.object(cleaning_zones, "async_extract_entity_ids", with_hass):
        assert await cleaning_zones._target_entities(hass, call) == {"vacuum.autre"}
    assert received == [("call", call), (hass, call)]


async def test_zone_button_unavailable_while_robot_offline(hass):
    device = _device()
    button = zone_buttons.CleaningZoneButton(FakeCoordinator(device), "e", 3, SOFA)
    assert button.available
    device.device_connected = False
    assert not button.available
    # Étage inconnu : disponible (la vérification se fera au lancement).
    device.device_connected = True
    device.status.selected_map = None
    assert button.available


async def test_unreadable_zones_create_no_button(hass, caplog):
    """Zones illisibles : erreur journalisée, aucun bouton, et la mise en place ne lève pas
    (les autres entités du robot restent)."""
    from unittest.mock import patch

    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    added = []

    async def broken():
        raise OSError("fichier illisible")

    local = local_map.get_local_map(hass, entry.entry_id)
    with patch.object(local, "async_floors", broken):
        await zone_buttons.async_setup_zone_buttons(hass, entry, FakeCoordinator(_device()), added.extend)
    assert added == []
    assert "boutons des zones de nettoyage non créés" in caplog.text
