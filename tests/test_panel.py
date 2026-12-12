"""Panneau latéral : présent dès qu'un appareil est configuré, même non chargé."""

from unittest.mock import AsyncMock, patch

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dreame_control import control
from custom_components.dreame_control.const import DOMAIN
from custom_components.dreame_control.control import panel


async def _fake_setup_panel(hass):
    hass.data[panel.DATA_MODULE_URL] = "/dreame_control_static/dreame-control.js?v=test"


def _patches(register):
    return (
        patch.object(control, "async_setup_panel", _fake_setup_panel),
        patch.object(control, "async_setup_websocket"),
        patch.object(control.settings_api, "register"),
        patch.object(panel.panel_custom, "async_register_panel", register),
    )


async def test_panel_shown_for_configured_entry_even_if_not_loaded(hass):
    # Entrée existante mais jamais chargée (robot injoignable au démarrage).
    MockConfigEntry(domain=DOMAIN, unique_id="aa:bb:cc:dd:ee:01").add_to_hass(hass)
    register = AsyncMock()
    p1, p2, p3, p4 = _patches(register)
    with p1, p2, p3, p4:
        await control.async_setup_control(hass)
    assert register.await_count == 1


async def test_panel_absent_without_entry_then_added_with_entry(hass):
    register = AsyncMock()
    p1, p2, p3, p4 = _patches(register)
    with p1, p2, p3, p4:
        await control.async_setup_control(hass)
        assert register.await_count == 0
        # Nouvelle entrée : le panneau apparaît avant même le chargement de l'appareil.
        entry = MockConfigEntry(domain=DOMAIN, unique_id="aa:bb:cc:dd:ee:02")
        with patch.object(hass.config_entries, "async_setup", AsyncMock(return_value=False)):
            await hass.config_entries.async_add(entry)
        await hass.async_block_till_done()
    assert register.await_count == 1


# --- Bundle et morceaux à la demande -------------------------------------------------

import re  # noqa: E402

from homeassistant.setup import async_setup_component  # noqa: E402

from custom_components.dreame_control.control.const import WWW_DIR  # noqa: E402


async def _client(hass, hass_client_no_auth):
    await async_setup_component(hass, "http", {})
    hass.http.register_view(panel.BundleView())
    hass.http.register_view(panel.ChunkView(hass))
    return await hass_client_no_auth()


def _a_chunk() -> str:
    return sorted(p.name for p in (WWW_DIR / "chunks").glob("*.js"))[0]


async def test_module_url_has_fingerprint_in_path(hass):
    # Empreinte dans le CHEMIN : les morceaux importent ../dreame-control.js, même adresse
    # que le module chargé par HA (une empreinte en paramètre ?v= le chargerait deux fois).
    with patch.object(panel, "add_extra_js_url") as add:
        await async_setup_component(hass, "http", {})
        await panel.async_setup_panel(hass)
    url = hass.data[panel.DATA_MODULE_URL]
    assert re.fullmatch(r"/dreame_control_static/[0-9a-f]{12}/dreame-control\.js", url)
    add.assert_called_once_with(hass, url)


async def test_bundle_served_with_and_without_fingerprint(hass, hass_client_no_auth):
    client = await _client(hass, hass_client_no_auth)
    for url in ("/dreame_control_static/dreame-control.js", "/dreame_control_static/abc123/dreame-control.js"):
        resp = await client.get(url)
        assert resp.status == 200, url
        assert resp.headers["Cache-Control"] == "no-cache"
        assert "customElements" in await resp.text()


async def test_chunk_served_immutable_under_both_addresses(hass, hass_client_no_auth):
    client = await _client(hass, hass_client_no_auth)
    name = _a_chunk()
    for url in (f"/dreame_control_static/chunks/{name}", f"/dreame_control_static/abc123/chunks/{name}"):
        resp = await client.get(url)
        assert resp.status == 200, url
        assert "immutable" in resp.headers["Cache-Control"]
        assert resp.headers["Content-Type"].endswith("javascript")


async def test_chunk_refuses_other_files_and_missing_ones(hass, hass_client_no_auth):
    client = await _client(hass, hass_client_no_auth)
    for name in ("absent-0000.js", "..%2Fdreame-control.js", "..%2F..%2Fpanel.py", "x.py", "%2E%2E"):
        resp = await client.get(f"/dreame_control_static/abc123/chunks/{name}")
        # 400 : filtre de sécurité de HA (chemin piégé) ; 404 : refusé par la vue.
        assert resp.status in (400, 404), name
    resp = await client.get("/dreame_control_static/abc123/chunks/absent-0000.js")
    assert resp.status == 404
    assert resp.headers["Cache-Control"] == "no-store"
    # Contrôle propre à la vue, même si le filtre de HA laissait passer : aucun chemin.
    view = panel.ChunkView(hass)
    names = ("../dreame-control.js", "../../panel.py", "x.py", "sub/x.js", "..", "x.js\n", r"x.js\..\y.js")
    for name in names:
        resp = await view.get(None, name)
        assert resp.status == 404, name


def test_bundle_chunks_all_shipped_and_import_the_entry_relatively():
    # Chaque import à la demande du bundle désigne un fichier livré ; les morceaux
    # n'importent que le point d'entrée (adresse relative) ou d'autres morceaux livrés.
    bundle = (WWW_DIR / "dreame-control.js").read_text(encoding="utf-8")
    lazy = re.findall(r'import\("\./chunks/([^"]+)"\)', bundle)
    assert len(lazy) >= 9
    shipped = {p.name for p in (WWW_DIR / "chunks").glob("*.js")}
    assert set(lazy) <= shipped
    for name in shipped:
        text = (WWW_DIR / "chunks" / name).read_text(encoding="utf-8")
        for target in re.findall(r'from"([^"]+)"|import\("([^"]+)"\)', text):
            target = target[0] or target[1]
            assert target == "../dreame-control.js" or target.removeprefix("./") in shipped, (name, target)


# --- Cas limites du panneau ----------------------------------------------------------


def test_bundle_fingerprint_without_bundle(tmp_path):
    """Bundle absent (installation incomplète) : empreinte « missing », pas d'erreur au démarrage."""
    with patch.object(panel, "WWW_DIR", tmp_path):
        assert panel._bundle_hash() == "missing"
    (tmp_path / panel.BUNDLE_NAME).write_bytes(b"x")
    with patch.object(panel, "WWW_DIR", tmp_path):
        assert re.fullmatch(r"[0-9a-f]{12}", panel._bundle_hash())


async def test_show_panel_needs_the_bundle_and_registers_once(hass):
    """Panneau demandé avant l'inscription du bundle : rien (pas de panneau sans module) ;
    déjà affiché : pas de seconde inscription. Masqué sans être affiché : rien à retirer."""
    register = AsyncMock()
    with patch.object(panel.panel_custom, "async_register_panel", register), patch.object(
        panel.frontend, "async_remove_panel"
    ) as remove:
        await panel.async_show_panel(hass)
        assert register.await_count == 0
        assert panel.DATA_PANEL_SHOWN not in hass.data
        panel.async_hide_panel(hass)
        remove.assert_not_called()
        hass.data[panel.DATA_MODULE_URL] = "/dreame_control_static/abc/dreame-control.js"
        await panel.async_show_panel(hass)
        await panel.async_show_panel(hass)
        assert register.await_count == 1
        assert register.await_args.kwargs["module_url"] == "/dreame_control_static/abc/dreame-control.js"
        panel.async_hide_panel(hass)
        remove.assert_called_once_with(hass, panel.PANEL_URL_PATH)
