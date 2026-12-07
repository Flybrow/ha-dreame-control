"""Outils communs aux commandes qui modifient le robot (cartes, pièces, zones).

- Robot hors ligne : refus immédiat, avec un message clair.
- Réponse du robot vérifiée : une commande refusée n'est plus annoncée réussie.
- Un seul changement de carte à la fois par robot (double envoi, deux onglets).
- Sauvegarde de la carte par le robot, attendue jusqu'à son vrai succès.
"""

from __future__ import annotations

import asyncio
import functools
import time
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

from homeassistant.core import HomeAssistant

from ..const import DOMAIN
from ..dreame.types import DreameVacuumMapBackupStatus, RecoveryMapType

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


# Attente de l'accusé de réception du robot après un envoi asynchrone (s).
ACK_TIMEOUT = 15


async def send_acknowledged(hass: HomeAssistant, fn, *args, wait: float | None = None) -> bool:
    """Envoi asynchrone amont (`fn(*args, cb=…)`) ; True si le robot a accusé réception.

    L'amont n'appelle le rappel que sur une réponse « code 0 » du robot (refus et absence de
    réponse : seulement un journal). Sans accusé dans le délai : False (envoyé, non confirmé).
    """
    accepted = asyncio.Event()

    def on_accepted() -> None:
        # Appelé dans un fil de l'amont : retour dans la boucle de HA.
        hass.loop.call_soon_threadsafe(accepted.set)

    await hass.async_add_executor_job(functools.partial(fn, *args, cb=on_accepted))
    try:
        await asyncio.wait_for(accepted.wait(), ACK_TIMEOUT if wait is None else wait)
    except TimeoutError:
        return False
    return True


def edit_lock(hass: HomeAssistant, entry_id: str) -> asyncio.Lock:
    """Verrou par robot pour les modifications de carte."""
    locks: dict[str, asyncio.Lock] = hass.data.setdefault(f"{DOMAIN}_edit_locks", {})
    return locks.setdefault(entry_id, asyncio.Lock())


def forget_edit_lock(hass: HomeAssistant, entry_id: str) -> None:
    """Appareil déchargé (rechargement) : verrou oublié. Une tâche de l'ancien appareil qui le
    tiendrait encore (sauvegarde en attente) ne bloque plus le nouvel appareil (« busy »)."""
    hass.data.get(f"{DOMAIN}_edit_locks", {}).pop(entry_id, None)


@asynccontextmanager
async def map_change(hass: HomeAssistant, entry_id: str, device) -> AsyncIterator[None]:
    """Modification de carte : robot joignable, une seule à la fois (sinon refus « busy »)."""
    ensure_connected(device)
    lock = edit_lock(hass, entry_id)
    if lock.locked():
        raise RobotError("busy", "Another map change is in progress")
    async with lock:
        yield


def recovery_names(device, map_id) -> set[str] | None:
    """Fichiers des versions de récupération d'une carte enregistrée ; None si la liste
    n'est pas encore chargée."""
    map_data = (device.status.map_data_list or {}).get(map_id)
    if map_data is None or map_data.recovery_map_list is None:
        return None
    return {info.object_name for info in map_data.recovery_map_list if info.object_name}


# Après une preuve par l'état : attente (relectures) que la liste de récupération soit
# relue, pour que la sauvegarde y figure avant toute suite (restauration, sauvegarde
# suivante dont la liste « avant » doit déjà la contenir).
RECOVERY_REFRESH_TIMEOUT = 20

# Écart toléré entre l'horloge du robot (date des versions) et celle de Home Assistant (s).
CLOCK_MARGIN = 120


def new_backup_version(device, map_id, before: set[str], sent_at: float) -> bool:
    """Une version de type SAUVEGARDE, absente avant l'envoi et datée d'après l'envoi.

    Les versions « modifiée » que le robot crée lui-même après une fusion ou une division
    ne comptent pas : seule une vraie sauvegarde prouve que celle-ci a réussi.
    """
    map_data = (device.status.map_data_list or {}).get(map_id)
    for info in (map_data.recovery_map_list or []) if map_data else []:
        if not info.object_name or info.object_name in before:
            continue
        if getattr(info, "map_type", None) != RecoveryMapType.BACKUP:
            continue
        date = getattr(info, "date", None)
        if date is not None and date.timestamp() >= sent_at - CLOCK_MARGIN:
            return True
    return False


async def backup_map(hass: HomeAssistant, device, map_id) -> str:
    """Sauvegarde de la carte par le robot ; réussie seulement sur une preuve réelle.

    L'amont pose lui-même « en cours » avant l'envoi, puis relit l'état du robot. Preuves :
    - « version » : une version de type SAUVEGARDE apparaît, datée d'après l'envoi ;
    - « status » : l'état relu vaut « réussi » alors qu'il ne valait pas « réussi » avant
      l'envoi ; s'il valait déjà « réussi » (sauvegarde précédente) ou n'avait jamais été
      lu, il faut un vrai cycle (autre état, puis « en cours », puis « réussi »).
    Échec : « échec » relu, sauf s'il valait déjà « échec » avant l'envoi (alors seulement
    après un vrai cycle) ; ou aucune preuve en BACKUP_TIMEOUT relectures (l'interface
    propose alors de continuer sans sauvegarde).
    `map_id` : identifiant de la carte enregistrée (clé de map_data_list).
    Renvoie la preuve obtenue : "version" ou "status".
    """
    if map_id is None and device.status.selected_map:
        map_id = device.status.selected_map.map_id
    before = recovery_names(device, map_id) or set()
    initial = device.status.map_backup_status
    sent_at = time.time()
    try:
        await hass.async_add_executor_job(device.backup_map, map_id)
    except Exception as err:  # noqa: BLE001 - motif transmis à l'interface
        raise RobotError("backup_failed", str(err) or type(err).__name__) from err
    running = DreameVacuumMapBackupStatus.RUNNING.value
    success = DreameVacuumMapBackupStatus.SUCCESS.value
    failed = DreameVacuumMapBackupStatus.FAIL.value
    seen_other = False  # un état autre que « en cours » a été relu depuis l'envoi
    cycle = False  # puis « en cours » de nouveau : un vrai cycle a été observé
    # État d'avant l'envoi inconnu (jamais lu) : un « réussi » ou un « échec » relu ensuite
    # peut dater d'une sauvegarde précédente ; seuls un vrai cycle ou une version comptent.
    unknown = initial is None
    polls = 0
    while True:
        if new_backup_version(device, map_id, before, sent_at):
            return "version"
        status = device.status.map_backup_status
        if status == running:
            cycle = cycle or seen_other
        elif status == success and ((initial != success and not unknown) or cycle):
            await _wait_list_refresh(device, map_id, recovery_names(device, map_id))
            return "status"
        elif status == failed and ((initial != failed and not unknown) or cycle):
            raise RobotError("backup_failed", "The robot could not back up its map")
        else:
            # Repos, ou « réussi » / « échec » déjà présent avant l'envoi : rien de prouvé.
            seen_other = True
        if polls >= BACKUP_TIMEOUT:
            raise RobotError("backup_failed", "The robot did not confirm the map backup in time")
        polls += 1
        await asyncio.sleep(1)


async def _wait_list_refresh(device, map_id, current: set[str] | None) -> None:
    """Attend (borné) que la liste de récupération change ; sans effet si elle ne change pas."""
    for _ in range(RECOVERY_REFRESH_TIMEOUT):
        if recovery_names(device, map_id) != current:
            return
        await asyncio.sleep(1)
