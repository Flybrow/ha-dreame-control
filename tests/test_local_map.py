"""Ajouts de carte gardés par HA (image de fond, zones de nettoyage) : lecture pour tous, modification par
les administrateurs, images remplacées supprimées, cartes ouvertes prévenues."""

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control import local_map as local_map_api

IMG_A = "a" * 32
IMG_B = "b" * 32
SOFA = {"id": "a1b2c3", "name": "Canapé", "x": 1000, "y": -500, "width": 1500, "height": 900, "angle": 0, "show_name": False}
TABLE = {**SOFA, "id": "d4e5f6", "name": "Table"}


class FakeImages:
    """Collection image_upload réduite à ce que le module utilise."""

    def __init__(self, *ids: str) -> None:
        self.data = {i: {"id": i, "name": f"dreame_control_plan_{i[0]}.png"} for i in ids}
        self.deleted: list[str] = []

    async def async_delete_item(self, image_id: str) -> None:
        self.deleted.append(image_id)
        del self.data[image_id]


def background(image_id: str = IMG_A, **changes) -> dict:
    return {"image_id": image_id, "width": 800, "height": 600, "x": 100, "y": -200, "scale": 12.5, "angle": 0, "opacity": 0.5, **changes}


async def setup(hass, *ids: str) -> tuple[str, FakeImages]:
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    images = FakeImages(*ids)
    hass.data[local_map_api.IMAGE_UPLOAD] = images
    local_map_api.register(hass)
    return entry.entry_id, images


def zones(entry_id: str, value, floor: int = 3) -> dict:
    return {"type": "dreame_control/local_map/zones", "entry_id": entry_id, "floor": floor, "zones": value}


def set_background(entry_id: str, floor: int, value, msg_id: int) -> dict:
    return {"id": msg_id, "type": "dreame_control/local_map/background", "entry_id": entry_id, "floor": floor, "background": value}


async def test_subscribe_then_set_and_replace(hass, hass_ws_client):
    entry_id, images = await setup(hass, IMG_A, IMG_B)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "dreame_control/local_map/subscribe", "entry_id": entry_id})
    assert (await client.receive_json())["success"]
    assert (await client.receive_json())["event"] == {"floors": {}}

    await client.send_json(set_background(entry_id, 3, background(), 2))
    event = await client.receive_json()
    assert event["event"]["floors"]["3"]["background"]["scale"] == 12.5
    assert (await client.receive_json())["success"]

    # Nouvelle image pour le même étage : l'ancienne est supprimée.
    await client.send_json(set_background(entry_id, 3, background(IMG_B), 3))
    assert (await client.receive_json())["event"]["floors"]["3"]["background"]["image_id"] == IMG_B
    assert (await client.receive_json())["success"]
    assert images.deleted == [IMG_A]

    # Zones de nettoyage : gardées à côté de l'image ; liste vide = retirées, l'image reste.
    await client.send_json({"id": 4, "type": "dreame_control/local_map/zones", "entry_id": entry_id, "floor": 3, "zones": [SOFA]})
    floors = (await client.receive_json())["event"]["floors"]
    assert floors["3"]["zones"] == [{**SOFA, "x": 1000.0, "y": -500.0, "width": 1500.0, "height": 900.0, "angle": 0.0}]
    assert floors["3"]["background"]["image_id"] == IMG_B
    assert (await client.receive_json())["success"]
    await client.send_json({"id": 5, "type": "dreame_control/local_map/zones", "entry_id": entry_id, "floor": 3, "zones": []})
    assert "zones" not in (await client.receive_json())["event"]["floors"]["3"]
    assert (await client.receive_json())["success"]

    # Image retirée : l'étage vide disparaît, l'image est supprimée.
    await client.send_json(set_background(entry_id, 3, None, 6))
    assert (await client.receive_json())["event"]["floors"] == {}
    assert (await client.receive_json())["success"]
    assert images.deleted == [IMG_A, IMG_B]


async def test_image_shared_by_two_floors_is_kept(hass, hass_ws_client):
    entry_id, images = await setup(hass, IMG_A)
    client = await hass_ws_client(hass)
    for floor in (1, 2):
        await client.send_json(set_background(entry_id, floor, background(), floor))
        assert (await client.receive_json())["success"]
    await client.send_json(set_background(entry_id, 1, None, 3))
    assert (await client.receive_json())["success"]
    assert images.deleted == []
    await client.send_json(set_background(entry_id, 2, None, 4))
    assert (await client.receive_json())["success"]
    assert images.deleted == [IMG_A]


async def test_changes_admin_only_reading_allowed(hass, hass_ws_client, hass_read_only_access_token):
    entry_id, _ = await setup(hass, IMG_A)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json(set_background(entry_id, 3, background(), 1))
    assert (await client.receive_json())["error"]["code"] == "unauthorized"
    await client.send_json({"id": 2, "type": "dreame_control/local_map/zones", "entry_id": entry_id, "floor": 3, "zones": [SOFA]})
    assert (await client.receive_json())["error"]["code"] == "unauthorized"
    await client.send_json({"id": 3, "type": "dreame_control/local_map/subscribe", "entry_id": entry_id})
    assert (await client.receive_json())["success"]


async def test_invalid_requests_change_nothing(hass, hass_ws_client):
    entry_id, _ = await setup(hass, IMG_A)
    client = await hass_ws_client(hass)
    cases = [
        (set_background(entry_id, 3, background("c" * 32), 0), "not_found"),  # image inconnue
        (set_background(entry_id, 3, background(opacity=0), 0), "invalid_format"),
        (set_background(entry_id, 3, background(image_id="../x"), 0), "invalid_format"),
        (set_background(entry_id, 3, background(scale=-1), 0), "invalid_format"),
        (set_background("other", 3, background(), 0), "not_found"),
        (zones(entry_id, [{**SOFA, "width": 0}]), "invalid_format"),
        (zones(entry_id, [{**SOFA, "id": f"zone{i:03d}", "name": f"Zone {i}"} for i in range(201)]), "invalid_format"),
        (zones(entry_id, [{**SOFA, "name": "  "}]), "invalid_format"),  # nom vide
        (zones(entry_id, [{**SOFA, "name": "?!"}]), "invalid_format"),  # ni lettre ni chiffre
        (zones(entry_id, [{**SOFA, "name": "x" * 41}]), "invalid_format"),
        (zones(entry_id, [{**SOFA, "id": "../x"}]), "invalid_format"),
        (zones(entry_id, [SOFA, {**TABLE, "id": SOFA["id"]}]), "invalid_format"),  # même identifiant
        (zones(entry_id, [SOFA, {**TABLE, "name": "canape"}]), "duplicate_name"),  # sans accent ni majuscule
        (zones(entry_id, [{k: v for k, v in SOFA.items() if k != "name"}]), "invalid_format"),
    ]
    for i, (msg, code) in enumerate(cases):
        await client.send_json({**msg, "id": i + 1})
        reply = await client.receive_json()
        assert reply["error"]["code"] == code, reply
    assert await local_map_api.get_local_map(hass, entry_id).async_floors() == {}


async def test_failed_save_changes_nothing(hass, hass_ws_client):
    entry_id, images = await setup(hass, IMG_A, IMG_B)
    local = local_map_api.get_local_map(hass, entry_id)
    await local.async_set_background(3, background())

    async def fail(_data):
        raise PermissionError("cannot write")

    local._store.async_save = fail
    client = await hass_ws_client(hass)
    await client.send_json(set_background(entry_id, 3, background(IMG_B), 1))
    assert (await client.receive_json())["error"]["code"] == "failed"
    assert (await local.async_floors())["3"]["background"]["image_id"] == IMG_A
    assert images.deleted == []


async def test_device_removed_deletes_images(hass):
    entry_id, images = await setup(hass, IMG_A, IMG_B)
    local = local_map_api.get_local_map(hass, entry_id)
    await local.async_set_background(1, background())
    await local.async_set_background(2, background(IMG_B))
    await local.async_set_zones(2, [SOFA])
    await local_map_api.async_remove_local_map(hass, entry_id)
    assert sorted(images.deleted) == [IMG_A, IMG_B]
    assert await local_map_api.get_local_map(hass, entry_id).async_floors() == {}


async def test_saved_across_restart(hass):
    entry_id, _ = await setup(hass, IMG_A)
    await local_map_api.get_local_map(hass, entry_id).async_set_background(3, background())
    hass.data.pop(local_map_api.DATA_LOCAL_MAPS)
    floors = await local_map_api.get_local_map(hass, entry_id).async_floors()
    assert floors["3"]["background"]["image_id"] == IMG_A


async def test_concurrent_changes_are_all_kept(hass):
    """Deux écrans enregistrent en même temps (zones et image) : aucun n'efface l'autre,
    et une image remplacée deux fois de suite n'est jamais oubliée."""
    import asyncio

    entry_id, images = await setup(hass, IMG_A, IMG_B, "c" * 32)
    local = local_map_api.get_local_map(hass, entry_id)
    await local.async_set_background(3, background())
    store_save = local._store.async_save

    async def slow_save(data):
        await asyncio.sleep(0.01)
        await store_save(data)

    local._store.async_save = slow_save
    await asyncio.gather(
        local.async_set_zones(3, [SOFA]),
        local.async_set_background(3, background(IMG_B)),
        local.async_set_background(3, background("c" * 32)),
    )
    floors = await local.async_floors()
    assert floors["3"]["zones"]
    assert floors["3"]["background"]["image_id"] == "c" * 32
    assert sorted(images.deleted) == [IMG_A, IMG_B]


async def test_clear_floor_removes_image_and_zones(hass):
    entry_id, images = await setup(hass, IMG_A)
    local = local_map_api.get_local_map(hass, entry_id)
    await local.async_set_background(3, background())
    await local.async_set_zones(3, [SOFA])
    await local.async_set_zones(4, [TABLE])
    await local.async_clear_floor(3)
    await local.async_clear_floor(9)  # étage sans ajout : rien à faire
    assert set(await local.async_floors()) == {"4"}
    assert images.deleted == [IMG_A]


async def test_only_images_sent_by_dreame_control(hass, hass_ws_client):
    """Une photo de profil (autre image de HA) ne peut pas servir de fond : elle ne risque donc
    jamais d'être supprimée en retirant ou remplaçant le fond."""
    entry_id, images = await setup(hass, IMG_A)
    images.data[IMG_B] = {"id": IMG_B, "name": "photo.jpg"}
    client = await hass_ws_client(hass)
    await client.send_json(set_background(entry_id, 3, background(IMG_B), 1))
    assert (await client.receive_json())["error"]["code"] == "not_found"
    await local_map_api.async_delete_image(hass, IMG_B)
    assert IMG_B in images.data and images.deleted == []


async def test_image_used_by_another_robot_is_kept(hass):
    """Même image posée sur deux robots : la retirer de l'un (ou supprimer l'un) la garde pour l'autre."""
    first, images = await setup(hass, IMG_A)
    second = MockConfigEntry(domain=DOMAIN, data={})
    second.add_to_hass(hass)
    await local_map_api.get_local_map(hass, first).async_set_background(1, background())
    await local_map_api.get_local_map(hass, second.entry_id).async_set_background(1, background())
    await local_map_api.get_local_map(hass, first).async_set_background(1, None)
    await local_map_api.async_remove_local_map(hass, first)
    assert images.deleted == []
    # Plus personne : supprimée.
    await local_map_api.async_remove_local_map(hass, second.entry_id)
    assert images.deleted == [IMG_A]


async def test_subscription_closed_during_first_load_leaves_no_listener(hass):
    """Connexion fermée pendant le premier chargement : HA retire alors les abonnements
    inscrits ; celui-ci doit déjà l'être (sinon son écoute resterait pour toujours)."""
    import asyncio
    from types import SimpleNamespace

    entry_id, _images = await setup(hass)
    local = local_map_api.get_local_map(hass, entry_id)
    release = asyncio.Event()
    real_floors = local.async_floors

    async def slow_floors():
        await release.wait()
        return await real_floors()

    local.async_floors = slow_floors
    sent = []
    connection = SimpleNamespace(subscriptions={}, send_result=lambda *a: sent.append(a), send_message=sent.append, send_error=sent.append)
    task = hass.async_create_task(
        local_map_api.ws_subscribe.__wrapped__(hass, connection, {"id": 7, "type": "dreame_control/local_map/subscribe", "entry_id": entry_id})
    )
    await asyncio.sleep(0)
    # Fermeture de la connexion, comme HA : chaque abonnement est retiré.
    for unsub in connection.subscriptions.values():
        unsub()
    connection.subscriptions.clear()
    release.set()
    await task
    assert connection.subscriptions == {}
    signal = local_map_api.SIGNAL_UPDATED.format(entry_id)
    assert not hass.data.get("dispatcher", {}).get(signal)


async def test_unreadable_storage_leaves_no_listener(hass):
    """Ajouts illisibles : le client reçoit une erreur, et aucune écoute ne reste inscrite."""
    from types import SimpleNamespace

    import pytest

    entry_id, _images = await setup(hass)
    local = local_map_api.get_local_map(hass, entry_id)

    async def broken():
        raise ValueError("fichier illisible")

    local.async_floors = broken
    connection = SimpleNamespace(subscriptions={}, send_result=lambda *a: None, send_message=lambda *a: None, send_error=lambda *a: None)
    with pytest.raises(ValueError):
        await local_map_api.ws_subscribe.__wrapped__(hass, connection, {"id": 8, "type": "dreame_control/local_map/subscribe", "entry_id": entry_id})
    assert connection.subscriptions == {}
    assert not hass.data.get("dispatcher", {}).get(local_map_api.SIGNAL_UPDATED.format(entry_id))


# --- Appareil inconnu, suppression d'image ratée --------------------------------------


async def test_unknown_device_refused_for_reading_and_zones(hass, hass_ws_client):
    """Appareil inconnu (ou d'une autre intégration) : not_found, rien d'inscrit ni d'enregistré."""
    await setup(hass)
    other = MockConfigEntry(domain="autre", data={})
    other.add_to_hass(hass)
    client = await hass_ws_client(hass)
    for msg_id, entry_id in ((1, "absent"), (2, other.entry_id)):
        await client.send_json({"id": msg_id, "type": "dreame_control/local_map/subscribe", "entry_id": entry_id})
        msg = await client.receive_json()
        assert msg["error"] == {"code": "not_found", "message": "Unknown device"}
    await client.send_json({"id": 3, **zones("absent", [SOFA])})
    msg = await client.receive_json()
    assert msg["error"] == {"code": "not_found", "message": "Unknown device"}
    assert "absent" not in hass.data.get(local_map_api.DATA_LOCAL_MAPS, {})


async def test_failed_image_deletion_does_not_block(hass, caplog):
    """Image de fond impossible à supprimer : avertissement, l'image est quand même retirée de l'étage."""
    entry_id, images = await setup(hass, IMG_A)

    async def broken(_image_id):
        raise OSError("disque plein")

    images.async_delete_item = broken
    local = local_map_api.get_local_map(hass, entry_id)
    await local.async_set_background(1, background())
    await local.async_set_background(1, None)
    assert await local.async_floors() == {}
    assert f"image de fond {IMG_A} non supprimée : disque plein" in caplog.text
