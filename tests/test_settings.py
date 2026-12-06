"""Réglages Dreame Control : lecture et écriture réservées aux administrateurs."""

from custom_components.dreame_control.control import settings as settings_api


async def test_settings_admin_only(hass, hass_ws_client, hass_read_only_access_token):
    settings_api.register(hass)
    await settings_api.async_load_settings(hass, "entry")

    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json({"id": 1, "type": "dreame_control/settings/get", "entry_id": "entry"})
    msg = await client.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "unauthorized"

    admin = await hass_ws_client(hass)
    await admin.send_json({"id": 1, "type": "dreame_control/settings/set", "entry_id": "entry", "settings": {"consumable_threshold": 15}})
    msg = await admin.receive_json()
    assert msg["success"], msg
    await admin.send_json({"id": 2, "type": "dreame_control/settings/get", "entry_id": "entry"})
    msg = await admin.receive_json()
    assert msg["result"]["settings"]["consumable_threshold"] == 15


async def test_save_quietly_logs_errors(hass, caplog):
    settings = await settings_api.async_load_settings(hass, "entry")

    async def fail():
        raise OSError("disk full")

    settings.async_save = fail
    await settings.async_save_quietly()
    assert "disk full" in caplog.text
