"""Historique des zones et murs."""

from types import SimpleNamespace

from custom_components.dreame_control.control.history import History, current_restrictions


def _area(x0, y0, x1, y1):
    return SimpleNamespace(x0=x0, y0=y0, x1=x1, y1=y0, x2=x1, y2=y1, x3=x0, y3=y1)


def test_current_restrictions():
    map_data = SimpleNamespace(
        virtual_walls=[SimpleNamespace(x0=1, y0=2, x1=3, y1=4)],
        no_go_areas=[_area(10, 20, 30, 40)],
        no_mopping_areas=[],
    )
    device = SimpleNamespace(status=SimpleNamespace(current_map=map_data))
    assert current_restrictions(device) == {"walls": [[1, 2, 3, 4]], "zones": [[10, 20, 30, 40]], "no_mops": []}


async def test_history_dedupes_and_limits(hass):
    history = History(hass, "entry")
    data = {"walls": [], "zones": [[0, 0, 1, 1]], "no_mops": []}
    await history.async_add(1, data, "edit")
    await history.async_add(1, data, "edit")
    assert len(await history.async_list()) == 1
    for i in range(40):
        await history.async_add(1, {"walls": [[i, 0, 0, 0]], "zones": [], "no_mops": []}, "edit")
    items = await history.async_list()
    assert len(items) == 30
    assert items[0]["data"]["walls"] == [[39, 0, 0, 0]]


async def test_history_import_merges_without_duplicates(hass):
    history = History(hass, "entry")
    await history.async_add(1, {"walls": [[1, 1, 2, 2]], "zones": [], "no_mops": []}, "edit")
    current = (await history.async_list())[0]
    old = {"id": "abc123", "ts": current["ts"] - 100, "map_id": 1, "reason": "edit", "data": {"walls": [], "zones": [], "no_mops": []}}
    assert await history.async_import([old, dict(current)]) == 1
    items = await history.async_list()
    assert [s["id"] for s in items] == [current["id"], "abc123"]
    # Deuxième import du même fichier : rien de nouveau.
    assert await history.async_import([old]) == 0


async def test_history_import_keeps_one_copy_of_a_repeated_version(hass):
    """Même version deux fois dans le fichier (fusion à la main, ré-export) : ajoutée une fois."""
    history = History(hass, "entry")
    old = {"id": "abc123", "ts": 1_700_000_000, "map_id": 1, "reason": "edit", "data": {"walls": [], "zones": [], "no_mops": []}}
    assert await history.async_import([old, dict(old)]) == 1
    assert [s["id"] for s in await history.async_list()] == ["abc123"]


def test_no_restrictions_without_map():
    """Carte pas encore chargée : zones actuelles inconnues (None), pas une liste vide."""
    assert current_restrictions(SimpleNamespace(status=SimpleNamespace(current_map=None))) is None
