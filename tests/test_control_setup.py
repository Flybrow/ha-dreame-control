"""Préparation par appareil de Dreame Control : une erreur ne fait pas échouer l'entrée."""

from types import SimpleNamespace
from unittest.mock import patch

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control import control
from custom_components.dreame_control.const import DOMAIN


def _entry(hass):
    entry = MockConfigEntry(domain=DOMAIN, title="D10 Plus")
    entry.add_to_hass(hass)
    return entry


async def test_unreadable_settings_do_not_fail_the_entry(hass, caplog):
    """Appelée une fois le robot connecté : lever ici laisserait l'entrée en erreur, robot
    connecté et entités chargées, sans déchargement."""
    entry = _entry(hass)
    with patch.object(control, "async_load_settings", side_effect=ValueError("fichier illisible")):
        await control.async_setup_entry_control(hass, entry)
    assert "notifications non préparées" in caplog.text


async def test_notifier_failure_does_not_prevent_assist(hass):
    entry = _entry(hass)
    unregister = object()
    with patch.object(control, "async_load_settings", side_effect=ValueError("fichier illisible")), patch.object(
        control, "async_setup_assist", return_value=unregister
    ):
        await control.async_setup_entry_control(hass, entry)
    assert hass.data[control.DATA_ASSIST] is unregister


async def test_half_started_notifier_is_stopped_at_unload(hass):
    entry = _entry(hass)
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = SimpleNamespace()
    stopped = []

    class HalfStarted:
        """Notifier dont le démarrage échoue après avoir posé une écoute."""

        def __init__(self, *_args):
            pass

        def start(self, _coordinator):
            raise RuntimeError("bus indisponible")

        def stop(self):
            stopped.append(True)

    with patch.object(control, "Notifier", HalfStarted), patch.object(control, "async_setup_assist", return_value=lambda: None):
        await control.async_setup_entry_control(hass, entry)
    control.async_unload_entry_control(hass, entry)
    # Ses écoutes déjà posées sont retirées au déchargement.
    assert stopped == [True]


# --- Suppression d'un appareil ------------------------------------------------------


def _stored_keys(entry_id):
    """Fichiers .storage propres à un appareil."""
    return [f"{DOMAIN}.{kind}.{entry_id}" for kind in ("settings", "history", "migration", "local_map")]


async def test_removed_device_forgets_its_storage_and_hides_panel(hass, hass_storage):
    """Dernier appareil supprimé : réglages, historique, bascule et ajouts de carte effacés ;
    panneau latéral retiré et phrases Assist désinscrites."""
    from custom_components.dreame_control.control import panel

    entry = _entry(hass)
    for key in _stored_keys(entry.entry_id):
        hass_storage[key] = {"version": 1, "minor_version": 1, "key": key, "data": {}}
    hass.data[panel.DATA_PANEL_SHOWN] = True
    unregistered = []
    hass.data[control.DATA_ASSIST] = lambda: unregistered.append(True)
    with patch.object(panel.frontend, "async_remove_panel") as remove_panel:
        # Appelée par HA alors que l'entrée figure encore dans la liste : elle ne compte pas.
        await control.async_remove_entry_control(hass, entry)
    for key in _stored_keys(entry.entry_id):
        assert key not in hass_storage, key
    remove_panel.assert_called_once_with(hass, panel.PANEL_URL_PATH)
    assert unregistered == [True]
    assert control.DATA_ASSIST not in hass.data
    assert panel.DATA_PANEL_SHOWN not in hass.data


async def test_removed_device_keeps_panel_while_another_remains(hass, hass_storage):
    """Un autre appareil reste : panneau et Assist gardés ; ses fichiers à lui intacts."""
    from custom_components.dreame_control.control import panel

    entry = _entry(hass)
    other = MockConfigEntry(domain=DOMAIN, title="L10s")
    other.add_to_hass(hass)
    for key in _stored_keys(entry.entry_id) + _stored_keys(other.entry_id):
        hass_storage[key] = {"version": 1, "minor_version": 1, "key": key, "data": {}}
    hass.data[panel.DATA_PANEL_SHOWN] = True
    unregistered = []
    hass.data[control.DATA_ASSIST] = lambda: unregistered.append(True)
    with patch.object(panel.frontend, "async_remove_panel") as remove_panel:
        await control.async_remove_entry_control(hass, entry)
    for key in _stored_keys(entry.entry_id):
        assert key not in hass_storage, key
    for key in _stored_keys(other.entry_id):
        assert key in hass_storage, key
    remove_panel.assert_not_called()
    assert not unregistered
    assert hass.data[panel.DATA_PANEL_SHOWN] is True


async def test_removed_device_drops_loaded_settings_and_maps(hass, hass_storage):
    """Réglages et ajouts de carte déjà chargés en mémoire : oubliés aussi (un appareil
    recréé avec le même identifiant ne retrouverait pas les anciens)."""
    from custom_components.dreame_control.control import local_map, settings as settings_api

    entry = _entry(hass)
    settings = await settings_api.async_load_settings(hass, entry.entry_id)
    settings.data["consumable_threshold"] = 30
    await settings.async_save()
    local_map.get_local_map(hass, entry.entry_id)
    with patch.object(control, "async_hide_panel"):
        await control.async_remove_entry_control(hass, entry)
    assert settings_api.get_settings(hass, entry.entry_id) is None
    assert entry.entry_id not in hass.data.get(local_map.DATA_LOCAL_MAPS, {})
    assert f"{DOMAIN}.settings.{entry.entry_id}" not in hass_storage


# --- Mise en place unique et phrases Assist ---------------------------------------


async def test_setup_control_runs_only_once(hass):
    """Deuxième appareil chargé : commandes, panneau et action pas réinscrits (HA refuserait
    une seconde inscription de la même commande WebSocket)."""
    hass.data[control.DATA_CONTROL] = True
    with patch.object(control, "async_setup_websocket") as setup_ws, patch.object(control, "async_setup_panel") as setup_panel:
        await control.async_setup_control(hass)
    setup_ws.assert_not_called()
    setup_panel.assert_not_called()


async def test_assist_failure_does_not_fail_the_entry(hass, caplog):
    """Phrases Assist impossibles à préparer : journalisé, l'entrée reste utilisable et les
    notifications sont quand même prêtes."""
    entry = _entry(hass)
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = SimpleNamespace(
        device=SimpleNamespace(mac="aa:bb"), async_add_listener=lambda _cb: lambda: None
    )
    with patch.object(control, "async_setup_assist", side_effect=RuntimeError("conversation absente")):
        await control.async_setup_entry_control(hass, entry)
    assert "phrases Assist non préparées" in caplog.text
    assert "conversation absente" in caplog.text
    assert control.DATA_ASSIST not in hass.data
    assert entry.entry_id in hass.data[control.DATA_NOTIFIERS]
    control.async_unload_entry_control(hass, entry)


async def test_assist_registered_once_for_all_devices(hass):
    """Phrases déjà inscrites (autre appareil) : pas de seconde inscription."""
    entry = _entry(hass)
    already = object()
    hass.data[control.DATA_ASSIST] = already
    with patch.object(control, "async_load_settings", side_effect=ValueError("illisible")), patch.object(
        control, "async_setup_assist"
    ) as setup_assist:
        await control.async_setup_entry_control(hass, entry)
    setup_assist.assert_not_called()
    assert hass.data[control.DATA_ASSIST] is already
