"""Programmations de la bêta 0.9 : signalées une fois, jamais supprimées."""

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
