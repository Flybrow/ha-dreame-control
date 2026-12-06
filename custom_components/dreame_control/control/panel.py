"""Service du bundle JS, panneau latéral et carte Lovelace."""

from __future__ import annotations

import hashlib

from aiohttp import web

from homeassistant.components import panel_custom
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant

from ..const import LOGGER
from .const import (
    BUNDLE_NAME,
    PANEL_COMPONENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    STATIC_URL,
    WWW_DIR,
)


def _bundle_hash() -> str:
    """Empreinte du bundle : force le navigateur à recharger après une mise à jour."""
    path = WWW_DIR / BUNDLE_NAME
    if not path.exists():
        return "missing"
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


class BundleView(HomeAssistantView):
    """Sert le bundle avec « no-cache » : le navigateur revalide à chaque chargement,
    une mise à jour de l'interface ne demande donc ni redémarrage ni vidage de cache."""

    url = f"{STATIC_URL}/{BUNDLE_NAME}"
    name = "dreame_control:bundle"
    requires_auth = False

    async def get(self, request: web.Request) -> web.FileResponse:
        return web.FileResponse(WWW_DIR / BUNDLE_NAME, headers={"Cache-Control": "no-cache"})


async def async_setup_panel(hass: HomeAssistant) -> None:
    version = await hass.async_add_executor_job(_bundle_hash)
    hass.http.register_view(BundleView())
    module_url = f"{STATIC_URL}/{BUNDLE_NAME}?v={version}"

    # Le même bundle définit le panneau et la carte Lovelace.
    add_extra_js_url(hass, module_url)

    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL_PATH,
        webcomponent_name=PANEL_COMPONENT,
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        module_url=module_url,
        embed_iframe=False,
        require_admin=False,
    )
    LOGGER.debug("Dreame Control : panneau inscrit (%s)", module_url)
