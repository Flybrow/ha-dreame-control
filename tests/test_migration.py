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


async def test_partial_failure_keeps_resume_plan(hass, hass_ws_client):
    old_entry, new_entry = await _setup(hass)
    migration.register(hass)
    client = await hass_ws_client(hass)
    reg = er.async_get(hass)
    real_update = reg.async_update_entity

    def update(entity_id, **kwargs):
        # Identifiant visé encore occupé (Dreame Vacuum mal déchargé) : échec pour la batterie.
        if kwargs.get("new_entity_id") == "sensor.robot_battery":
            raise ValueError("Entity with this ID is already registered")
        return real_update(entity_id, **kwargs)

    with patch.object(migration, "get_coordinator", return_value=_coordinator()), patch.object(
        reg, "async_update_entity", side_effect=update
    ):
        await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert msg["result"]["renamed"] == 1 and len(msg["result"]["failed"]) == 1
    # Le plan reste, réduit à l'entité restante : la bascule pourra être terminée plus tard.
    pending = await migration._store(hass, new_entry.entry_id).async_load()
    assert [r["to"] for r in pending["renames"]] == ["sensor.robot_battery"]
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        await client.send_json({"id": 2, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"] and not msg["result"]["failed"]
    assert await migration._store(hass, new_entry.entry_id).async_load() is None
    assert reg.async_get("sensor.robot_battery").platform == DOMAIN


async def test_run_keeps_aliases_and_assist_exposure(hass, hass_ws_client):
    old_entry, new_entry = await _setup(hass)
    reg = er.async_get(hass)
    reg.async_update_entity("vacuum.robot", aliases=["aspirateur"])
    reg.async_update_entity_options("vacuum.robot", "conversation", {"should_expose": True})
    migration.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    vacuum = reg.async_get("vacuum.robot")
    assert vacuum.platform == DOMAIN
    assert "aspirateur" in vacuum.aliases
    assert vacuum.options.get("conversation", {}).get("should_expose") is True


async def test_resume_reapplies_options_after_failure(hass, hass_ws_client):
    # 1er essai : le renommage réussit mais l'exposition à Assist échoue. À la reprise,
    # l'entité est déjà renommée : ses options doivent quand même être appliquées.
    old_entry, new_entry = await _setup(hass)
    reg = er.async_get(hass)
    reg.async_update_entity_options("vacuum.robot", "conversation", {"should_expose": True})
    migration.register(hass)
    client = await hass_ws_client(hass)
    real_options = reg.async_update_entity_options
    with patch.object(migration, "get_coordinator", return_value=_coordinator()), patch.object(
        reg, "async_update_entity_options", side_effect=OSError("panne passagère")
    ):
        await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert any(f["entity"] == "vacuum.robot_2" for f in msg["result"]["failed"])
    assert reg.async_get("vacuum.robot").platform == DOMAIN
    with patch.object(migration, "get_coordinator", return_value=_coordinator()), patch.object(
        reg, "async_update_entity_options", side_effect=real_options
    ):
        await client.send_json({"id": 2, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"] and not msg["result"]["failed"], msg
    assert reg.async_get("vacuum.robot").options.get("conversation", {}).get("should_expose") is True
    assert await migration._store(hass, new_entry.entry_id).async_load() is None


async def test_run_keeps_only_user_choices_for_disabled_and_hidden(hass, hass_ws_client):
    """Désactivée parce que Dreame Vacuum l'était : ne doit pas le rester après la bascule."""
    old_entry, new_entry = await _setup(hass)
    reg = er.async_get(hass)
    reg.async_update_entity("vacuum.robot", disabled_by=er.RegistryEntryDisabler.CONFIG_ENTRY)
    reg.async_update_entity("sensor.robot_battery", disabled_by=er.RegistryEntryDisabler.USER, hidden_by=er.RegistryEntryHider.USER)
    migration.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert reg.async_get("vacuum.robot").disabled_by is None
    battery = reg.async_get("sensor.robot_battery")
    assert battery.disabled_by is er.RegistryEntryDisabler.USER
    assert battery.hidden_by is er.RegistryEntryHider.USER


async def test_run_enables_entity_the_user_had_enabled(hass, hass_ws_client):
    """Capteur désactivé par défaut, activé par l'utilisateur sous Dreame Vacuum : la
    nouvelle entité (désactivée par défaut par l'intégration) est réactivée. Classe
    « Afficher comme » et catégories reprises."""
    old_entry, new_entry = await _setup(hass)
    reg = er.async_get(hass)
    reg.async_update_entity("sensor.robot_battery_2", disabled_by=er.RegistryEntryDisabler.INTEGRATION)
    reg.async_update_entity("sensor.robot_battery", device_class="power_factor", categories={"helpers": "cat1"})
    # Désactivée par l'intégration des deux côtés (jamais activée) : reste désactivée.
    reg.async_update_entity("vacuum.robot", disabled_by=er.RegistryEntryDisabler.INTEGRATION)
    reg.async_update_entity("vacuum.robot_2", disabled_by=er.RegistryEntryDisabler.INTEGRATION)
    migration.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    battery = reg.async_get("sensor.robot_battery")
    assert battery.platform == DOMAIN
    assert battery.disabled_by is None
    assert battery.device_class == "power_factor"
    assert battery.categories == {"helpers": "cat1"}
    assert reg.async_get("vacuum.robot").disabled_by is er.RegistryEntryDisabler.INTEGRATION


async def test_double_run_reports_already_running(hass, hass_ws_client):
    _, new_entry = await _setup(hass)
    hass.data.setdefault(migration.DATA_RUNNING, set()).add(new_entry.entry_id)
    migration.register(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
    msg = await client.receive_json()
    # Code dédié : « busy » était traduit par « une autre modification de carte est en cours ».
    assert msg["error"]["code"] == "already_running"


async def test_plan_matches_by_platform_and_suffix(hass):
    # Même suffixe sur deux plateformes (self_clean en bouton ET en interrupteur) :
    # chacune doit être reprise ; le suffixe seul en écraserait une.
    old_entry, new_entry = await _setup(hass)
    reg = er.async_get(hass)
    for platform in ("button", "switch"):
        reg.async_get_or_create(platform, "dreame_vacuum", f"{MAC}_self_clean", config_entry=old_entry, suggested_object_id=f"robot_self_clean_{platform}")
        reg.async_get_or_create(platform, DOMAIN, f"{MAC}_self_clean", config_entry=new_entry, suggested_object_id=f"robot_self_clean_{platform}_2")
    # Sans équivalent : listé par son identifiant d'entité.
    reg.async_get_or_create("number", "dreame_vacuum", f"{MAC}_drying_time", config_entry=old_entry, suggested_object_id="robot_drying")
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        plan = migration._plan(hass, new_entry.entry_id)
    pairs = {(r["from"], r["to"]) for r in plan["renames"]}
    assert ("button.robot_self_clean_button_2", "button.robot_self_clean_button") in pairs
    assert ("switch.robot_self_clean_switch_2", "switch.robot_self_clean_switch") in pairs
    assert plan["unmatched"] == ["number.robot_drying"]


async def test_device_customization_failure_is_reported_not_raised(hass):
    """Personnalisation de l'appareil refusée : rendue dans le compte rendu (comme une entité),
    sans interrompre la bascule ni empêcher l'enregistrement du plan de reprise."""
    from homeassistant.helpers import device_registry as dr

    _old, new_entry = await _setup(hass)
    devices = dr.async_get(hass)
    devices.async_get_or_create(config_entry_id=new_entry.entry_id, identifiers={(DOMAIN, MAC)}, name="D10 Plus")
    pending = {"renames": [], "custom": {"entities": {}, "device": {"name_by_user": "Aspi"}}}
    with patch.object(devices, "async_update_device", side_effect=ValueError("refusé")):
        done, failed = migration._apply(hass, new_entry.entry_id, pending)
    assert done == []
    assert failed == [{"entity": "D10 Plus", "error": "refusé"}]


async def test_pending_switch_resumed_without_dreame_vacuum(hass, hass_ws_client, hass_storage):
    """Dreame Vacuum déjà supprimé (HA arrêté au milieu de la bascule) : le plan enregistré
    est proposé en reprise puis appliqué ; terminé, il est effacé."""
    new_entry = MockConfigEntry(domain=DOMAIN, unique_id=MAC.lower(), title="DreameBot D10 Plus")
    new_entry.add_to_hass(hass)
    reg = er.async_get(hass)
    reg.async_get_or_create("sensor", DOMAIN, f"{MAC}_battery_level", config_entry=new_entry, suggested_object_id="robot_battery_2")
    pending = {
        "source_title": "Dreame D10 Plus",
        "renames": [{"key": "sensor.battery_level", "from": "sensor.robot_battery_2", "to": "sensor.robot_battery"}],
        "custom": {"entities": {"sensor.robot_battery": {"name": "Batterie aspi", "icon": "mdi:battery"}}, "device": None},
    }
    await migration._store(hass, new_entry.entry_id).async_save(pending)
    migration.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        await client.send_json({"id": 1, "type": "dreame_control/migration/plan", "entry_id": new_entry.entry_id})
        plan = (await client.receive_json())["result"]
        assert plan["available"] and plan["resume"]
        assert plan["source_title"] == "Dreame D10 Plus"
        assert plan["renames"] == pending["renames"]
        await client.send_json({"id": 2, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    assert msg["result"] == {"renamed": 1, "failed": []}
    battery = reg.async_get("sensor.robot_battery")
    assert battery.platform == DOMAIN
    assert battery.name == "Batterie aspi"
    assert f"{DOMAIN}.migration.{new_entry.entry_id}" not in hass_storage


async def test_nothing_pending_without_dreame_vacuum(hass, hass_ws_client):
    """Ni Dreame Vacuum ni bascule en attente : plan indisponible, lancement refusé
    (not_found) sans rien renommer."""
    new_entry = MockConfigEntry(domain=DOMAIN, unique_id=MAC.lower(), title="DreameBot D10 Plus")
    new_entry.add_to_hass(hass)
    reg = er.async_get(hass)
    reg.async_get_or_create("sensor", DOMAIN, f"{MAC}_battery_level", config_entry=new_entry, suggested_object_id="robot_battery_2")
    migration.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        await client.send_json({"id": 1, "type": "dreame_control/migration/plan", "entry_id": new_entry.entry_id})
        plan = (await client.receive_json())["result"]
        assert plan == {"available": False}
        await client.send_json({"id": 2, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"
    assert reg.async_get("sensor.robot_battery_2") is not None
    assert migration.DATA_RUNNING not in hass.data or new_entry.entry_id not in hass.data[migration.DATA_RUNNING]


# --- Robot inconnu, valeurs des personnalisations ---------------------------------


async def test_plan_and_run_for_unknown_device(hass, hass_ws_client):
    """Robot non chargé : not_found pour le plan comme pour la bascule, rien supprimé, et la
    bascule ne reste pas marquée « en cours »."""
    old_entry, _new_entry = await _setup(hass)
    migration.register(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/migration/plan", "entry_id": "absent"})
    msg = await client.receive_json()
    assert msg["error"] == {"code": "not_found", "message": "Unknown device"}
    await client.send_json({"id": 2, "type": "dreame_control/migration/run", "entry_id": "absent"})
    msg = await client.receive_json()
    assert msg["error"] == {"code": "not_found", "message": "Unknown device"}
    assert hass.config_entries.async_get_entry(old_entry.entry_id) is not None
    assert "absent" not in hass.data[migration.DATA_RUNNING]


def test_changes_keep_only_set_values_in_registry_types():
    """Valeurs vides ignorées ; étiquettes en ensemble, masquage et désactivation en énumérations."""
    changes = migration._changes(
        {
            "name": "Batterie",
            "icon": None,
            "labels": ["cuisine", "robot"],
            "hidden_by": "user",
            "disabled_by": "user",
            "categories": {},
            "aliases": [],
            "options": {"sensor": {"precision": 1}},
            "enabled": False,
        }
    )
    assert changes == {
        "name": "Batterie",
        "labels": {"cuisine", "robot"},
        "hidden_by": er.RegistryEntryHider.USER,
        "disabled_by": er.RegistryEntryDisabler.USER,
    }


async def test_customizations_skip_entities_already_gone(hass):
    """Entité d'origine déjà absente du registre : rien à reprendre pour elle (pas d'erreur)."""
    old_entry, new_entry = await _setup(hass)
    plan = {"renames": [{"from": "sensor.robot_battery_2", "to": "sensor.disparue"}], "source_entry_id": old_entry.entry_id}
    assert migration._customizations(hass, plan) == {"entities": {}, "device": None}


async def test_device_labels_taken_over(hass, hass_ws_client):
    """Étiquettes et pièce de l'appareil Dreame Vacuum reprises sur celui de Dreame Control."""
    from homeassistant.helpers import device_registry as dr

    old_entry, new_entry = await _setup(hass)
    devices = dr.async_get(hass)
    old_device = devices.async_get_or_create(config_entry_id=old_entry.entry_id, identifiers={("dreame_vacuum", MAC)})
    devices.async_update_device(old_device.id, labels={"etage"}, name_by_user="Aspi")
    new_device = devices.async_get_or_create(config_entry_id=new_entry.entry_id, identifiers={(DOMAIN, MAC)})
    migration.register(hass)
    client = await hass_ws_client(hass)
    with patch.object(migration, "get_coordinator", return_value=_coordinator()):
        await client.send_json({"id": 1, "type": "dreame_control/migration/run", "entry_id": new_entry.entry_id})
        msg = await client.receive_json()
    assert msg["success"], msg
    updated = devices.async_get(new_device.id)
    assert updated.labels == {"etage"}
    assert updated.name_by_user == "Aspi"
