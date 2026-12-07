"""Service du bundle JS, panneau latéral et carte Lovelace."""

from __future__ import annotations

import hashlib

from aiohttp import web

from homeassistant.components import frontend, panel_custom
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant, callback

from ..const import DOMAIN, LOGGER
from .const import (
    BUNDLE_NAME,
    PANEL_COMPONENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    STATIC_URL,
    WWW_DIR,
)

DATA_MODULE_URL = f"{DOMAIN}_module_url"
DATA_PANEL_SHOWN = f"{DOMAIN}_panel_shown"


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
    """Bundle servi et chargé sur toutes les pages (une seule fois) ; le panneau latéral
    n'apparaît qu'avec au moins un appareil (async_show_panel)."""
    version = await hass.async_add_executor_job(_bundle_hash)
    hass.http.register_view(BundleView())
    module_url = f"{STATIC_URL}/{BUNDLE_NAME}?v={version}"
    hass.data[DATA_MODULE_URL] = module_url

    # Le même bundle définit le panneau et la carte Lovelace.
    add_extra_js_url(hass, module_url)


async def async_show_panel(hass: HomeAssistant) -> None:
    """Panneau latéral « Dreame Control » (sans effet s'il est déjà là)."""
    if hass.data.get(DATA_PANEL_SHOWN) or DATA_MODULE_URL not in hass.data:
        return
    hass.data[DATA_PANEL_SHOWN] = True
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL_PATH,
        webcomponent_name=PANEL_COMPONENT,
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        module_url=hass.data[DATA_MODULE_URL],
        embed_iframe=False,
        require_admin=False,
    )
    LOGGER.debug("Dreame Control : panneau inscrit (%s)", hass.data[DATA_MODULE_URL])


@callback
def async_hide_panel(hass: HomeAssistant) -> None:
    """Dernier appareil supprimé : plus d'entrée vide dans la barre latérale."""
    if hass.data.pop(DATA_PANEL_SHOWN, False):
        frontend.async_remove_panel(hass, PANEL_URL_PATH)
