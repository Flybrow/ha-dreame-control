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


async def test_failed_save_leaves_settings_unchanged(hass, hass_ws_client):
    """Erreur qui sort de Store.async_save (HA 2026.10 : OSError de os.makedirs, non
    convertie en WriteError). Un disque plein (WriteError) est intercepté par HA lui-même
    et n'arrive jamais ici : ce cas n'est pas testable ni détectable par l'intégration."""
    settings_api.register(hass)
    settings = await settings_api.async_load_settings(hass, "entry")

    async def fail():
        raise PermissionError("cannot create .storage directory")

    settings.async_save = fail
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/settings/set", "entry_id": "entry", "settings": {"consumable_threshold": 20}})
    msg = await client.receive_json()
    assert not msg["success"]
    assert settings.data["consumable_threshold"] == 10


async def test_invalid_settings_refused_and_storage_unchanged(hass, hass_ws_client, hass_storage):
    """Réglages invalides (seuil hors plage, type faux, clé inconnue) : invalid_format,
    rien de modifié ni en mémoire ni sur le disque."""
    from custom_components.dreame_control.const import DOMAIN

    settings_api.register(hass)
    settings = await settings_api.async_load_settings(hass, "entry")
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/settings/set", "entry_id": "entry", "settings": {"consumable_threshold": 12}})
    assert (await client.receive_json())["success"]
    key = f"{DOMAIN}.settings.entry"
    saved = hass_storage[key]["data"]
    before = dict(settings.data)
    invalid = (
        {"consumable_threshold": 99},
        {"consumable_threshold": 20, "notify_error": "oui"},
        {"notify_targets": "mobile_app_phone"},
        {"inconnu": True},
    )
    for msg_id, changes in enumerate(invalid, 2):
        await client.send_json({"id": msg_id, "type": "dreame_control/settings/set", "entry_id": "entry", "settings": changes})
        msg = await client.receive_json()
        assert msg["error"]["code"] == "invalid_format", changes
    assert settings.data == before
    # Aucune écriture : le même contenu enregistré, pas une copie réécrite.
    assert hass_storage[key]["data"] is saved
    assert saved["settings"]["consumable_threshold"] == 12


async def test_settings_unknown_device(hass, hass_ws_client):
    settings_api.register(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/settings/set", "entry_id": "absent", "settings": {}})
    msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"


async def test_settings_get_unknown_device(hass, hass_ws_client):
    settings_api.register(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/settings/get", "entry_id": "absent"})
    msg = await client.receive_json()
    assert msg["error"] == {"code": "not_found", "message": "Unknown device"}
