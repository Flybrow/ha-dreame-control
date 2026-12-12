"""Commandes WebSocket générales (control/websocket_api.py) et accès aux appareils chargés
(control/devices.py) : appareil introuvable, liste des appareils, erreur en cours."""

from types import SimpleNamespace
from unittest.mock import patch

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control import websocket_api as ws
from custom_components.dreame_control.control.const import DATA_MAP_STREAMS, DATA_STREAMS
from custom_components.dreame_control.control.devices import (
    DeviceNotFound,
    floor_id,
    floor_key,
    get_coordinator,
    loaded_coordinators,
)
from tests.helpers import serving

MAC = "AA:BB:CC:DD:EE:01"


def _robot(mac: str = MAC):
    """Appareil factice assez complet pour describe_devices et ws_error_info."""
    return SimpleNamespace(
        mac=mac,
        name="Robot",
        info=SimpleNamespace(model="dreame.vacuum.p2028", firmware_version="4.3.9_1234"),
        capability=SimpleNamespace(backup_map=True, wifi_map=False),
        status=SimpleNamespace(error=None, error_name="no_error", error_image=None),
    )


def _loaded_entry(hass, device, title="D10 Plus", unique_id=None, state=ConfigEntryState.LOADED):
    """Entrée Dreame Control dans l'état `state`, son coordinateur rangé comme le fait
    l'intégration (hass.data[DOMAIN][entry_id])."""
    entry = MockConfigEntry(domain=DOMAIN, title=title, unique_id=unique_id or (device.mac.lower() if device else None))
    entry.add_to_hass(hass)
    entry.mock_state(hass, state)
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = SimpleNamespace(device=device)
    return entry


# --- Appareils chargés ----------------------------------------------------------


async def test_only_loaded_devices_are_served(hass):
    """Seuls les appareils chargés (entrée LOADED, appareil présent) sont servis : pas une
    entrée en échec, ni un coordinateur sans appareil, ni un reste d'entrée supprimée."""
    loaded = _loaded_entry(hass, _robot())
    failed = _loaded_entry(hass, _robot("AA:BB:CC:DD:EE:02"), state=ConfigEntryState.SETUP_RETRY)
    without_device = _loaded_entry(hass, None, unique_id="aa:bb:cc:dd:ee:03")
    hass.data[DOMAIN]["supprimee"] = SimpleNamespace(device=_robot("AA:BB:CC:DD:EE:04"))

    assert list(loaded_coordinators(hass)) == [loaded.entry_id]
    assert get_coordinator(hass, loaded.entry_id).device.mac == MAC
    for entry_id in (failed.entry_id, without_device.entry_id, "supprimee", "absente"):
        with pytest.raises(DeviceNotFound):
            get_coordinator(hass, entry_id)


async def test_devices_command_describes_loaded_devices(hass, hass_ws_client):
    entry = _loaded_entry(hass, _robot())
    er.async_get(hass).async_get_or_create("vacuum", DOMAIN, f"{MAC}_{DOMAIN}", config_entry=entry, suggested_object_id="robot")
    _loaded_entry(hass, _robot("AA:BB:CC:DD:EE:02"), state=ConfigEntryState.NOT_LOADED)
    ws.async_setup_websocket(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/devices"})
    msg = await client.receive_json()
    assert msg["success"], msg
    [device] = msg["result"]
    assert device["entry_id"] == entry.entry_id
    assert device["name"] == "D10 Plus"
    assert device["model"] == "dreame.vacuum.p2028"
    assert device["firmware"] == "4.3.9_1234"
    assert device["entities"] == {"vacuum": {DOMAIN: "vacuum.robot"}}
    assert device["capabilities"]["backup_map"] is True
    assert device["capabilities"]["wifi_map"] is False
    # Capacité absente de l'appareil : fausse (pas d'erreur).
    assert device["capabilities"]["camera_streaming"] is False
    assert len(device["robot_id"]) == 16


def test_floor_helpers_without_map():
    """Sans carte : pas d'étage (et pas d'erreur)."""
    assert floor_id(None) is None
    assert floor_key(None) is None
    assert floor_key(SimpleNamespace(map_id=17, saved_map_id=None)) == 17
    assert floor_key(SimpleNamespace(map_id=17, saved_map_id=3)) == 3


# --- Appareil introuvable ----------------------------------------------------------


@pytest.mark.parametrize(
    "command",
    [
        {"type": "dreame_control/map/subscribe"},
        {"type": "dreame_control/map/native/subscribe"},
        {"type": "dreame_control/map/history", "index": 1},
        {"type": "dreame_control/error"},
    ],
)
async def test_unknown_device_is_reported(hass, hass_ws_client, command):
    """Appareil inconnu ou non chargé : réponse « not_found » immédiate, aucun flux ouvert
    (sinon l'interface attendrait une réponse qui n'arrive jamais)."""
    _loaded_entry(hass, _robot(), state=ConfigEntryState.SETUP_RETRY)
    ws.async_setup_websocket(hass)
    client = await hass_ws_client(hass)
    entry_id = next(iter(hass.data[DOMAIN]))
    await client.send_json({"id": 1, "entry_id": entry_id, **command})
    msg = await client.receive_json()
    assert msg["success"] is False
    assert msg["error"] == {"code": "not_found", "message": "Unknown device"}
    assert not hass.data.get(DATA_STREAMS)
    assert not hass.data.get(DATA_MAP_STREAMS)


# --- Carte numérotée illisible ----------------------------------------------------


async def test_unreadable_numbered_map_is_unknown(hass, hass_ws_client):
    """Carte n° 2 dont la lecture lève : traitée comme inexistante (« Unknown map »), sans
    abonnement fantôme."""
    listeners = []

    def get_map(_index):
        raise RuntimeError("carte en cours de décodage")

    device = SimpleNamespace(get_map=get_map, status=SimpleNamespace(robot_status=0, station_status=0))
    coordinator = SimpleNamespace(device=device, async_add_listener=lambda cb: listeners.append(cb) or (lambda: None))
    ws.async_setup_websocket(hass)
    client = await hass_ws_client(hass)
    with patch.object(ws, "get_coordinator", return_value=coordinator):
        await client.send_json({"id": 1, "type": "dreame_control/map/subscribe", "entry_id": "e", "map_index": 2})
        msg = await client.receive_json()
    assert msg["error"] == {"code": "not_found", "message": "Unknown map"}
    assert not listeners
    assert not hass.data.get(DATA_STREAMS)


# --- Erreur en cours ----------------------------------------------------------------


async def test_error_info_gives_code_name_and_image(hass, hass_ws_client):
    device = _robot()
    device.status = SimpleNamespace(error=SimpleNamespace(value=12), error_name="bin_full", error_image="iVBORw0KGgo=")
    ws.async_setup_websocket(hass)
    client = await hass_ws_client(hass)
    with serving(ws, device):
        await client.send_json({"id": 1, "type": "dreame_control/error", "entry_id": "e"})
        msg = await client.receive_json()
        assert msg["result"] == {"code": 12, "name": "bin_full", "image": "iVBORw0KGgo="}
        # Aucune erreur : code 0.
        device.status = SimpleNamespace(error=None, error_name="no_error", error_image=None)
        await client.send_json({"id": 2, "type": "dreame_control/error", "entry_id": "e"})
        msg = await client.receive_json()
    assert msg["result"] == {"code": 0, "name": "no_error", "image": None}
