"""Constantes de la couche Dreame Control (panneau, API WebSocket)."""

from __future__ import annotations

from pathlib import Path
from typing import Final

from ..const import DOMAIN

PANEL_URL_PATH: Final = "dreame-control"
PANEL_COMPONENT: Final = "dreame-control-panel"
PANEL_TITLE: Final = "Dreame Control"
PANEL_ICON: Final = "mdi:robot-vacuum"

WWW_DIR: Final = Path(__file__).parent / "www"
BUNDLE_NAME: Final = "dreame-control.js"
STATIC_URL: Final = f"/{DOMAIN}_static"

DATA_CONTROL: Final = f"{DOMAIN}_control"
# Flux de carte ouverts, par appareil (prévenus quand l'appareil est rechargé).
DATA_STREAMS: Final = f"{DOMAIN}_streams"
# Flux de carte partagés, par (appareil, carte, jeu d'icônes).
DATA_MAP_STREAMS: Final = f"{DOMAIN}_map_streams"

# Délai entre deux demandes de carte tant qu'un client regarde la carte (s).
MAP_KEEPALIVE: Final = 60
