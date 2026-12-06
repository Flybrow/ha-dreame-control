"""Service du bundle JS, panneau latéral et carte Lovelace."""

from __future__ import annotations

import hashlib

from homeassistant.components import panel_custom
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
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


async def async_setup_panel(hass: HomeAssistant) -> None:
    version = await hass.async_add_executor_job(_bundle_hash)
    # Sans cache longue durée : une mise à jour de l'interface ne demande
    # qu'un rafraîchissement de la page, pas de redémarrage.
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(WWW_DIR), cache_headers=False)]
    )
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
