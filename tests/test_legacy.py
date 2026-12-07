"""Programmations de la bêta 0.9 : signalées une fois, conservées tant que l'appareil existe."""

from homeassistant.helpers.storage import Store

from custom_components.dreame_control.control import legacy
from custom_components.dreame_control.control.settings import async_load_settings

OLD = [
    {"id": "1", "name": "Matin", "enabled": True, "time": "09:30", "days": [0, 2], "mode": "rooms", "rooms": [3, 4], "zones": []},
    {"id": "2", "enabled": False, "time": "18:00", "days": [], "mode": "all"},
]


async def test_legacy_schedules_notified_once(hass):
    hass.config.language = "fr"
    store = Store(hass, 1, "dreame_control.schedules.entry")
    await store.async_save(OLD)
    settings = await async_load_settings(hass, "entry")
    created = []

    def create(_hass, message, title=None, notification_id=None):
        created.append((title, message, notification_id))

    from unittest.mock import patch

    with patch.object(legacy.persistent_notification, "async_create", create):
        await legacy.async_notify_legacy_schedules(hass, "entry", settings)
        await legacy.async_notify_legacy_schedules(hass, "entry", settings)
    assert len(created) == 1
    title, message, _ = created[0]
    assert "bêta" in title and "09:30 · lun., mer. · pièces 3, 4 — Matin" in message
    assert "18:00 · une fois · nettoyage complet (désactivée)" in message
    # Données conservées.
    assert await store.async_load() == OLD


async def test_no_notification_without_legacy_store(hass):
    settings = await async_load_settings(hass, "other")
    from unittest.mock import patch

    with patch.object(legacy.persistent_notification, "async_create") as create:
        await legacy.async_notify_legacy_schedules(hass, "other", settings)
    create.assert_not_called()


def test_notification_has_everything_to_recreate():
    from custom_components.dreame_control.control.legacy import describe

    _, message = describe(
        [
            {"time": "09:00", "days": [0, 2], "mode": "zone", "zones": [[100, 200, 900, 1200]], "repeats": 2, "suction": "turbo", "only_when_away": True, "enabled": True},
            {"time": "18:30", "days": [], "mode": "rooms", "rooms": [3, 4], "repeats": 1, "enabled": False, "name": "Soir"},
        ],
        "fr",
    )
    assert "2 passages" in message
    assert "aspiration turbo" in message
    assert "seulement si personne" in message
    assert "100 200 900 1200" in message
    assert "pièces 3, 4" in message and "Soir" in message and "désactivée" in message
    # 1 passage : pas de mention superflue.
    assert message.count("passages") == 1


async def test_malformed_beta_data_never_breaks_anything(hass):
    # Mode avec accolades (format), zones et pièces qui ne sont pas des listes.
    bad = [
        {"time": "08:00", "days": [1], "mode": "{boom}", "rooms": 5, "zones": 7},
        {"time": "09:00", "days": 3, "mode": "zone", "zones": 7},
    ]
    title, message = legacy.describe(bad, "en")
    assert "{boom}" in message and "09:00" in message
    # Et même si la description échouait : l'appareil se charge, sans notification.
    await Store(hass, 1, "dreame_control.schedules.bad").async_save(bad)
    settings = await async_load_settings(hass, "bad")
    from unittest.mock import patch

    with patch.object(legacy, "describe", side_effect=KeyError("x")), patch.object(
        legacy.persistent_notification, "async_create"
    ) as create:
        await legacy.async_notify_legacy_schedules(hass, "bad", settings)
    create.assert_not_called()


async def test_legacy_store_removed_with_the_device(hass):
    store = Store(hass, 1, "dreame_control.schedules.gone")
    await store.async_save(OLD)
    await legacy.async_remove_legacy(hass, "gone")
    assert await Store(hass, 1, "dreame_control.schedules.gone").async_load() is None


async def test_removing_the_device_removes_its_beta_schedules(hass):
    # Le point d'accroche de suppression de l'appareil passe bien par async_remove_legacy.
    from types import SimpleNamespace

    from custom_components.dreame_control import control

    await Store(hass, 1, "dreame_control.schedules.dev1").async_save(OLD)
    await control.async_remove_entry_control(hass, SimpleNamespace(entry_id="dev1"))
    assert await Store(hass, 1, "dreame_control.schedules.dev1").async_load() is None
