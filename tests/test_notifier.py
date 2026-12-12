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
