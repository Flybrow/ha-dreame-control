"""Outils communs aux commandes qui modifient le robot (cartes, pièces, zones).

- Robot hors ligne : refus immédiat, avec un message clair.
- Réponse du robot vérifiée : une commande refusée n'est plus annoncée réussie.
- Un seul changement de carte à la fois par robot (double envoi, deux onglets).
- Sauvegarde de la carte par le robot, attendue jusqu'à son vrai succès.
"""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

from homeassistant.core import HomeAssistant

from ..const import DOMAIN
from ..dreame.types import DreameVacuumMapBackupStatus

# Attente de la fin de la sauvegarde de carte par le robot (s).
BACKUP_TIMEOUT = 90


class RobotError(Exception):
    """Commande refusée ou robot injoignable : message transmis à l'interface."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def ensure_connected(device) -> None:
    if not device.device_connected:
        raise RobotError("offline", "The robot is offline")


def check_response(response: Any, what: str) -> None:
    """Réponse d'une commande synchrone : absente ou code ≠ 0 = refusée par le robot."""
    if response is None:
        raise RobotError("refused", f"The robot did not accept the command ({what})")
    for item in response if isinstance(response, list) else [response]:
        if isinstance(item, dict) and item.get("code", 0) != 0:
            raise RobotError("refused", f"The robot refused the command ({what}): code {item.get('code')}")


def edit_lock(hass: HomeAssistant, entry_id: str) -> asyncio.Lock:
    """Verrou par robot pour les modifications de carte."""
    locks: dict[str, asyncio.Lock] = hass.data.setdefault(f"{DOMAIN}_edit_locks", {})
    return locks.setdefault(entry_id, asyncio.Lock())


@asynccontextmanager
async def map_change(hass: HomeAssistant, entry_id: str, device) -> AsyncIterator[None]:
    """Modification de carte : robot joignable, une seule à la fois (sinon refus « busy »)."""
    ensure_connected(device)
    lock = edit_lock(hass, entry_id)
    if lock.locked():
        raise RobotError("busy", "Another map change is in progress")
    async with lock:
        yield


async def backup_map(hass: HomeAssistant, device, map_id) -> None:
    """Sauvegarde de la carte par le robot ; réussie seulement quand le robot l'annonce.

    Le backend passe l'état à « en cours » dès l'envoi ; un ancien état relu entre-temps
    (repos, succès précédent) ne doit pas être pris pour la fin de cette sauvegarde.
    """
    try:
        await hass.async_add_executor_job(device.backup_map, map_id)
    except Exception as err:  # noqa: BLE001 - motif transmis à l'interface
        raise RobotError("backup_failed", str(err) or type(err).__name__) from err
    running = DreameVacuumMapBackupStatus.RUNNING.value
    success = DreameVacuumMapBackupStatus.SUCCESS.value
    failed = DreameVacuumMapBackupStatus.FAIL.value
    loop = asyncio.get_running_loop()
    deadline = loop.time() + BACKUP_TIMEOUT
    seen_running = False
    while True:
        status = device.status.map_backup_status
        if status == running:
            seen_running = True
        elif status == failed:
            raise RobotError("backup_failed", "The robot could not back up its map")
        elif status == success and seen_running:
            return
        if loop.time() > deadline:
            raise RobotError("backup_failed", "Map backup did not finish in time")
        await asyncio.sleep(1)
