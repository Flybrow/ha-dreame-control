"""Historique des zones et murs : sauvegarde avant chaque modification.

Le robot remplace toutes ses zones et murs à chaque envoi : on garde dans HA
les états précédents (par appareil) pour pouvoir revenir en arrière.
"""

from __future__ import annotations

import asyncio
import time
import uuid
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from ..const import DOMAIN

STORAGE_VERSION = 1
MAX_SNAPSHOTS = 30

Restrictions = dict[str, list[list[int]]]

# Marqueur des instantanés dont map_id est une clé d'étage (voir async_add).
FLOOR_KEY = "floor_key"


def _rect(area) -> list[int]:
    xs = [area.x0, area.x1, area.x2, area.x3]
    ys = [area.y0, area.y1, area.y2, area.y3]
    return [round(min(xs)), round(min(ys)), round(max(xs)), round(max(ys))]


def current_restrictions(device) -> Restrictions | None:
    """Zones interdites, zones sans serpillière et murs de la carte actuelle."""
    map_data = device.status.current_map
    if map_data is None:
        return None
    return {
        "walls": [
            [round(w.x0), round(w.y0), round(w.x1), round(w.y1)] for w in (map_data.virtual_walls or [])
        ],
        "zones": [_rect(a) for a in (map_data.no_go_areas or [])],
        "no_mops": [_rect(a) for a in (map_data.no_mopping_areas or [])],
    }


class History:
    """Instantanés par appareil, du plus récent au plus ancien."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._store: Store[list[dict[str, Any]]] = Store(hass, STORAGE_VERSION, f"{DOMAIN}.history.{entry_id}")
        self._items: list[dict[str, Any]] | None = None
        self._lock = asyncio.Lock()

    async def _load(self) -> list[dict[str, Any]]:
        # Verrou : deux premiers appels simultanés ne doivent pas charger deux listes.
        async with self._lock:
            if self._items is None:
                self._items = await self._store.async_load() or []
        return self._items

    async def async_remove(self) -> None:
        await self._store.async_remove()

    async def async_list(self) -> list[dict[str, Any]]:
        return list(await self._load())

    async def async_get(self, snapshot_id: str) -> dict[str, Any] | None:
        return next((s for s in await self._load() if s["id"] == snapshot_id), None)

    async def async_add(self, map_id: int | None, data: Restrictions, reason: str) -> None:
        items = await self._load()
        # Inutile d'empiler deux fois le même état.
        if items and items[0]["data"] == data and items[0]["map_id"] == map_id:
            return
        items.insert(
            0,
            {
                "id": uuid.uuid4().hex[:12],
                "ts": time.time(),
                "map_id": map_id,
                # map_id est une clé d'étage (floor_key) : la restauration la compare strictement.
                # Sans ce marqueur (anciens instantanés), il peut s'agir de l'identifiant de la
                # carte en direct, accepté aussi (same_floor legacy).
                FLOOR_KEY: True,
                "reason": reason,
                "data": data,
            },
        )
        del items[MAX_SNAPSHOTS:]
        await self._store.async_save(items)

    async def async_import(self, snapshots: list[dict[str, Any]]) -> int:
        """Ajoute des versions venues d'un fichier de sauvegarde (déjà validées).

        Une version déjà présente (même identifiant) ou sans étage n'est pas ajoutée ; l'ensemble
        reste trié du plus récent au plus ancien et limité à MAX_SNAPSHOTS.
        Renvoie le nombre de versions ajoutées.
        """
        items = await self._load()
        known = {s["id"] for s in items}
        new = []
        for s in snapshots:
            # Sans étage noté, une version se restaurerait sur n'importe quel étage : ignorée.
            # Même identifiant (déjà là, ou répété dans le fichier) : une seule copie.
            if s["id"] in known or s.get("map_id") is None:
                continue
            known.add(s["id"])
            new.append(dict(s))
        if not new:
            return 0
        items.extend(new)
        items.sort(key=lambda s: s["ts"], reverse=True)
        del items[MAX_SNAPSHOTS:]
        await self._store.async_save(items)
        return sum(1 for s in new if s in items)


async def async_remove_history(hass: HomeAssistant, entry_id: str) -> None:
    history = hass.data.get(f"{DOMAIN}_history", {}).pop(entry_id, None) or History(hass, entry_id)
    await history.async_remove()


def get_history(hass: HomeAssistant, entry_id: str) -> History:
    key = f"{DOMAIN}_history"
    histories: dict[str, History] = hass.data.setdefault(key, {})
    if entry_id not in histories:
        histories[entry_id] = History(hass, entry_id)
    return histories[entry_id]
