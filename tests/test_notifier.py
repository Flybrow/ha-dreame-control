"""Notifications : fin de nettoyage et consommables vers la liste « À faire »."""

from types import SimpleNamespace

from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control.notifier import EVENT_TASK, Notifier
from custom_components.dreame_control.control.settings import Settings

MAC = "AA:BB:CC:DD:EE:01"


async def _setup(hass):
    entry = MockConfigEntry(domain=DOMAIN, unique_id=MAC.lower())
    entry.add_to_hass(hass)
    reg = er.async_get(hass)
    reg.async_get_or_create("vacuum", DOMAIN, f"{MAC}_{DOMAIN}", config_entry=entry, suggested_object_id="robot")
    reg.async_get_or_create("sensor", DOMAIN, f"{MAC}_cleaned_area", config_entry=entry, suggested_object_id="robot_area")
    reg.async_get_or_create("sensor", DOMAIN, f"{MAC}_filter_left", config_entry=entry, suggested_object_id="robot_filter")
    reg.async_get_or_create("sensor", DOMAIN, f"{MAC}_drying_left", config_entry=entry, suggested_object_id="robot_drying")
    reg.async_get_or_create("sensor", DOMAIN, f"{MAC}_error", config_entry=entry, suggested_object_id="robot_error")
    settings = Settings(hass, entry.entry_id)
    settings.data.update({"notify_targets": ["mobile_app_phone"], "todo_entity": "todo.courses"})
    listeners = []
    coordinator = SimpleNamespace(
        device=SimpleNamespace(mac=MAC),
        async_add_listener=lambda cb: listeners.append(cb) or (lambda: None),
    )
    notifier = Notifier(hass, entry.entry_id, settings)
    notifier.start(coordinator)
    return notifier, listeners


async def test_finished_notification_only_when_task_completed(hass):
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, _ = await _setup(hass)
    # Début de tâche, ou autre robot : rien.
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": False})
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.other", "completed": True})
    await hass.async_block_till_done()
    assert not notify
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 42, "cleaning_time": 30})
    await hass.async_block_till_done()
    assert len(notify) == 1
    assert "42" in notify[0].data["message"]
    notifier.stop()


async def test_no_finished_notification_when_a_cleaning_starts(hass):
    # Cas réel (journal des actions de HA) : au départ, le robot renvoie encore un moment
    # « tâche terminée » ; l'amont émet alors sa fin de tâche avec durée et surface remises
    # à zéro, trois fois. Avant : trois « Nettoyage terminé : 0 m² en 0 min » par téléphone.
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, _ = await _setup(hass)
    for _ in range(3):
        hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 0, "cleaning_time": 0})
    await hass.async_block_till_done()
    assert not notify
    notifier.stop()


async def test_finished_notification_sent_once_per_cleaning(hass):
    # Cas réel : à la vraie fin, la même fin de tâche arrive deux fois (même seconde).
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, _ = await _setup(hass)
    done = {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 39, "cleaning_time": 40}
    hass.bus.async_fire(EVENT_TASK, done)
    hass.bus.async_fire(EVENT_TASK, dict(done))
    await hass.async_block_till_done()
    assert len(notify) == 1
    # Nettoyage suivant (autres valeurs) : notifié.
    hass.bus.async_fire(EVENT_TASK, {**done, "cleaned_area": 12, "cleaning_time": 9})
    await hass.async_block_till_done()
    assert len(notify) == 2
    notifier.stop()


async def test_identical_cleanings_in_a_row_both_notified(hass):
    # Deux nettoyages localisés d'affilée (même surface, même durée) : le départ du second
    # (fin de tâche à zéro, ou tâche non terminée) réarme la notification.
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, _ = await _setup(hass)
    spot = {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 2, "cleaning_time": 3}
    hass.bus.async_fire(EVENT_TASK, spot)
    hass.bus.async_fire(EVENT_TASK, {**spot, "cleaned_area": 0, "cleaning_time": 0})
    hass.bus.async_fire(EVENT_TASK, dict(spot))
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": False})
    hass.bus.async_fire(EVENT_TASK, dict(spot))
    await hass.async_block_till_done()
    assert len(notify) == 3
    notifier.stop()


async def test_finished_values_read_as_text_or_from_sensors(hass):
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, _ = await _setup(hass)
    # Zéro écrit en texte : départ, rien.
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": "0", "cleaning_time": "0.0"})
    await hass.async_block_till_done()
    assert not notify
    # Surface nulle mais durée réelle : un vrai nettoyage, notifié.
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 0, "cleaning_time": 4})
    await hass.async_block_till_done()
    assert len(notify) == 1
    # Valeurs absentes : lues sur les capteurs.
    hass.states.async_set("sensor.robot_area", "17")
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaning_time": 12})
    await hass.async_block_till_done()
    assert len(notify) == 2
    assert "17" in notify[1].data["message"]
    notifier.stop()


async def test_consumable_added_once_to_todo(hass):
    async_mock_service(hass, "notify", "mobile_app_phone")
    todo = async_mock_service(hass, "todo", "add_item")
    notifier, listeners = await _setup(hass)
    hass.states.async_set("vacuum.robot", "docked")
    hass.states.async_set("sensor.robot_filter", "8", {"friendly_name": "Filtre", "unit_of_measurement": "%"})
    # Minutes de séchage restantes : pas un consommable.
    hass.states.async_set("sensor.robot_drying", "0", {"friendly_name": "Séchage", "unit_of_measurement": "min"})
    listeners[0]()
    listeners[0]()
    await hass.async_block_till_done()
    assert len(todo) == 1
    assert "Filtre" in todo[0].data["item"]
    notifier.stop()


async def test_consumable_retried_when_nothing_was_delivered(hass):
    """Téléphone et liste introuvables (appli réinstallée, liste supprimée) : le consommable n'est
    pas marqué « prévenu » ; une fois la cible réparée, l'alerte part au passage suivant."""
    notifier, listeners = await _setup(hass)
    hass.states.async_set("vacuum.robot", "docked")
    hass.states.async_set("sensor.robot_filter", "8", {"friendly_name": "Filtre", "unit_of_measurement": "%"})
    listeners[0]()
    await hass.async_block_till_done()
    assert "filter_left" not in notifier._settings.notified
    phone = async_mock_service(hass, "notify", "mobile_app_phone")
    todo = async_mock_service(hass, "todo", "add_item")
    # Nouvel essai au plus une fois par heure (pas à chaque mise à jour du robot).
    notifier._retry_at["filter_left"] = 0
    listeners[0]()
    await hass.async_block_till_done()
    assert len(phone) == 1 and len(todo) == 1
    assert "filter_left" in notifier._settings.notified
    # Prévenu : plus rien ensuite.
    listeners[0]()
    await hass.async_block_till_done()
    assert len(phone) == 1 and len(todo) == 1
    notifier.stop()


async def test_error_notified_once_and_not_at_startup(hass):
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, listeners = await _setup(hass)
    # Erreur déjà présente au démarrage : pas de notification.
    hass.states.async_set("sensor.robot_error", "wheel_stuck")
    listeners[0]()
    # Indisponibilité passagère puis retour de la même erreur : toujours rien.
    hass.states.async_set("sensor.robot_error", "unavailable")
    listeners[0]()
    hass.states.async_set("sensor.robot_error", "wheel_stuck")
    listeners[0]()
    await hass.async_block_till_done()
    assert not notify
    # Erreur réglée, puis nouvelle erreur : une notification.
    hass.states.async_set("sensor.robot_error", "no_error")
    listeners[0]()
    hass.states.async_set("sensor.robot_error", "bin_full")
    listeners[0]()
    listeners[0]()
    await hass.async_block_till_done()
    assert len(notify) == 1
    notifier.stop()


# --- Actions de la notification d'erreur ------------------------------------------


async def test_error_actions_resume_and_dock_the_robot(hass):
    """Boutons « Reprendre » et « Base » de la notification d'erreur : commande envoyée à
    l'aspirateur de CET appareil ; une action d'une autre entrée ou étrangère est ignorée."""
    from custom_components.dreame_control.control.notifier import ACTION_PREFIX, EVENT_ACTION

    start = async_mock_service(hass, "vacuum", "start")
    dock = async_mock_service(hass, "vacuum", "return_to_base")
    notifier, _ = await _setup(hass)
    entry_id = notifier._entry_id
    hass.bus.async_fire(EVENT_ACTION, {"action": f"{ACTION_PREFIX}_RESUME_{entry_id}"})
    await hass.async_block_till_done()
    assert [c.data["entity_id"] for c in start] == ["vacuum.robot"]
    assert not dock
    hass.bus.async_fire(EVENT_ACTION, {"action": f"{ACTION_PREFIX}_DOCK_{entry_id}"})
    await hass.async_block_till_done()
    assert [c.data["entity_id"] for c in dock] == ["vacuum.robot"]
    # Autre appareil, autre intégration, action vide : rien.
    hass.bus.async_fire(EVENT_ACTION, {"action": f"{ACTION_PREFIX}_RESUME_01AUTREENTREE"})
    hass.bus.async_fire(EVENT_ACTION, {"action": f"OTHER_RESUME_{entry_id}"})
    hass.bus.async_fire(EVENT_ACTION, {})
    await hass.async_block_till_done()
    assert len(start) == 1 and len(dock) == 1
    # Arrêté (appareil déchargé) : plus aucune action prise en compte.
    notifier.stop()
    hass.bus.async_fire(EVENT_ACTION, {"action": f"{ACTION_PREFIX}_DOCK_{entry_id}"})
    await hass.async_block_till_done()
    assert len(dock) == 1


async def test_error_notification_carries_actions_of_this_entry(hass):
    """La notification d'erreur porte les actions attendues par _on_action (même format)."""
    from custom_components.dreame_control.control.notifier import ACTION_PREFIX

    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, listeners = await _setup(hass)
    hass.states.async_set("sensor.robot_error", "no_error")
    listeners[0]()
    hass.states.async_set("sensor.robot_error", "bin_full", {"description": "Bac plein"})
    listeners[0]()
    await hass.async_block_till_done()
    assert len(notify) == 1
    assert notify[0].data["message"] == "Bac plein"
    actions = [a["action"] for a in notify[0].data["data"]["actions"]]
    assert actions == [f"{ACTION_PREFIX}_RESUME_{notifier._entry_id}", f"{ACTION_PREFIX}_DOCK_{notifier._entry_id}"]
    notifier.stop()


# --- Consommables : réarmement et échecs d'envoi ------------------------------------


async def test_consumable_rearmed_after_replacement(hass, hass_storage):
    """Sous le seuil : une alerte ; remis à neuf (au-dessus) : oubli enregistré ; de
    nouveau usé : nouvelle alerte."""
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    todo = async_mock_service(hass, "todo", "add_item")
    notifier, listeners = await _setup(hass)
    key = f"{DOMAIN}.settings.{notifier._entry_id}"
    attrs = {"friendly_name": "Filtre", "unit_of_measurement": "%"}
    hass.states.async_set("sensor.robot_filter", "8", attrs)
    listeners[0]()
    await hass.async_block_till_done()
    assert len(notify) == 1 and len(todo) == 1
    assert "8" in notify[0].data["title"]
    assert hass_storage[key]["data"]["notified"] == ["filter_left"]
    # Pièce remplacée : 100 %, plus d'alerte en cours, oubli enregistré.
    hass.states.async_set("sensor.robot_filter", "100", attrs)
    listeners[0]()
    await hass.async_block_till_done()
    assert "filter_left" not in notifier._settings.notified
    assert hass_storage[key]["data"]["notified"] == []
    assert len(notify) == 1
    # Pile au seuil (10 % par défaut) : de nouveau usée, nouvelle alerte.
    hass.states.async_set("sensor.robot_filter", "10", attrs)
    listeners[0]()
    await hass.async_block_till_done()
    assert len(notify) == 2 and len(todo) == 2
    assert hass_storage[key]["data"]["notified"] == ["filter_left"]
    notifier.stop()


async def test_failing_notify_service_breaks_nothing(hass, caplog):
    """Service notify qui lève : rien ne remonte (mise à jour du robot intacte), échec
    journalisé ; la liste « À faire » reçoit quand même l'élément, consommable prévenu."""
    from homeassistant.exceptions import HomeAssistantError

    async def broken(_call):
        raise HomeAssistantError("téléphone injoignable")

    hass.services.async_register("notify", "mobile_app_phone", broken)
    todo = async_mock_service(hass, "todo", "add_item")
    notifier, listeners = await _setup(hass)
    hass.states.async_set("sensor.robot_filter", "5", {"friendly_name": "Filtre", "unit_of_measurement": "%"})
    listeners[0]()
    await hass.async_block_till_done()
    assert "téléphone injoignable" in caplog.text
    assert len(todo) == 1
    assert "filter_left" in notifier._settings.notified
    # Fin de nettoyage et erreur : même service en panne, toujours rien qui remonte.
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 5, "cleaning_time": 6})
    await hass.async_block_till_done()
    notifier.stop()


async def test_consumable_not_marked_when_only_target_raises(hass):
    """Seule cible (téléphone) en panne et pas de liste « À faire » : pas « prévenu »."""

    async def broken(_call):
        raise RuntimeError("panne")

    hass.services.async_register("notify", "mobile_app_phone", broken)
    notifier, listeners = await _setup(hass)
    notifier._settings.data["todo_entity"] = None
    hass.states.async_set("sensor.robot_filter", "5", {"friendly_name": "Filtre", "unit_of_measurement": "%"})
    listeners[0]()
    await hass.async_block_till_done()
    assert "filter_left" not in notifier._settings.notified
    assert not notifier._sending
    notifier.stop()


async def test_dead_target_not_retried_on_every_update(hass, caplog):
    """Cible introuvable (ancien téléphone) : un essai, puis plus rien avant une heure, au lieu
    d'un essai (et d'un avertissement) à chaque mise à jour du robot."""
    from unittest.mock import patch

    from custom_components.dreame_control.control import notifier as notifier_module

    calls = []

    async def broken(call):
        calls.append(call)
        raise RuntimeError("appareil retiré")

    hass.services.async_register("notify", "mobile_app_phone", broken)
    notifier, listeners = await _setup(hass)
    notifier._settings.data["todo_entity"] = None
    hass.states.async_set("sensor.robot_filter", "5", {"friendly_name": "Filtre", "unit_of_measurement": "%"})
    now = 1000.0
    with patch.object(notifier_module, "_monotonic", lambda: now):
        for _ in range(5):
            listeners[0]()
            await hass.async_block_till_done()
        assert len(calls) == 1
        now += notifier_module.RETRY_S + 1
        listeners[0]()
        await hass.async_block_till_done()
    assert len(calls) == 2
    notifier.stop()


# --- Réglages coupés, valeurs illisibles, entités changées --------------------------


async def test_finished_notification_can_be_turned_off(hass):
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, _ = await _setup(hass)
    notifier._settings.data["notify_finished"] = False
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 42, "cleaning_time": 30})
    await hass.async_block_till_done()
    assert not notify
    notifier.stop()


async def test_finished_duration_read_from_sensor_added_later(hass):
    """Durée absente de l'événement et pas de capteur : « ? » ; capteur ajouté ensuite (le
    registre change) : sa valeur est lue."""
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, _ = await _setup(hass)
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 10})
    await hass.async_block_till_done()
    assert notify[-1].data["message"] == "10 m² in ? min."
    entry_id = notifier._entry_id
    er.async_get(hass).async_get_or_create(
        "sensor", DOMAIN, f"{MAC}_cleaning_time", config_entry=hass.config_entries.async_get_entry(entry_id), suggested_object_id="robot_time"
    )
    await hass.async_block_till_done()
    hass.states.async_set("sensor.robot_time", "25")
    hass.bus.async_fire(EVENT_TASK, {"entity_id": "vacuum.robot", "completed": True, "cleaned_area": 11})
    await hass.async_block_till_done()
    assert len(notify) == 2
    assert notify[-1].data["message"] == "11 m² in 25 min."
    notifier.stop()


async def test_unreadable_consumable_value_is_ignored(hass):
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    todo = async_mock_service(hass, "todo", "add_item")
    notifier, listeners = await _setup(hass)
    hass.states.async_set("sensor.robot_filter", "illisible", {"friendly_name": "Filtre", "unit_of_measurement": "%"})
    listeners[0]()
    await hass.async_block_till_done()
    assert not notify and not todo
    assert "filter_left" not in notifier._settings.notified
    notifier.stop()


async def test_consumable_alerts_off_marks_without_sending(hass, hass_storage):
    """Alertes et liste « À faire » coupées : rien n'est envoyé, le consommable est noté
    (et enregistré) pour ne pas réessayer à chaque mise à jour."""
    notify = async_mock_service(hass, "notify", "mobile_app_phone")
    notifier, listeners = await _setup(hass)
    notifier._settings.data.update({"notify_consumable": False, "todo_entity": None})
    hass.states.async_set("sensor.robot_filter", "5", {"friendly_name": "Filtre", "unit_of_measurement": "%"})
    listeners[0]()
    await hass.async_block_till_done()
    assert not notify
    assert "filter_left" in notifier._settings.notified
    assert "filter_left" in hass_storage[f"{DOMAIN}.settings.{notifier._entry_id}"]["data"]["notified"]
    notifier.stop()


async def test_action_ignored_without_vacuum_entity(hass):
    """Bouton de notification d'un appareil sans entité aspirateur (retirée) : rien n'est lancé."""
    from custom_components.dreame_control.control.notifier import ACTION_PREFIX, EVENT_ACTION

    start = async_mock_service(hass, "vacuum", "start")
    entry = MockConfigEntry(domain=DOMAIN, unique_id="aa:bb:cc:dd:ee:09")
    entry.add_to_hass(hass)
    notifier = Notifier(hass, entry.entry_id, Settings(hass, entry.entry_id))
    notifier.start(SimpleNamespace(device=SimpleNamespace(mac="AA:BB:CC:DD:EE:09"), async_add_listener=lambda _cb: lambda: None))
    hass.bus.async_fire(EVENT_ACTION, {"action": f"{ACTION_PREFIX}_RESUME_{entry.entry_id}"})
    await hass.async_block_till_done()
    assert not start
    notifier.stop()
