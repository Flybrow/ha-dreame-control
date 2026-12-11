"""Commandes WebSocket de l'éditeur de carte.

- Zones et murs : instantané de l'état actuel dans l'historique, puis envoi.
- Pièces (fusion, division) : sauvegarde de la carte par le robot quand le
  modèle le permet ; le robot garde aussi ses propres cartes de récupération.
- Robot hors ligne refusé, une modification à la fois, réponse du robot vérifiée
  (voir robot_ops) ; modifications de structure refusées pendant un nettoyage.
- Zones : confirmées seulement si le robot accuse réception (rappel de l'envoi amont).
- Tapis, seuils, meubles, rideaux (map_objects/save) : verrou, étage vérifié, refus
  pendant un nettoyage s'il y a des tapis, sauvegarde du robot avant (modèles
  compatibles), application dans l'ordre. « appliqué » veut dire envoyé : l'amont les
  envoie sans accusé de réception, et l'écriture partielle ne couvre que les erreurs
  levées avant l'envoi, pas un refus du robot.
"""

from __future__ import annotations

import functools
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from ..const import LOGGER
from .devices import DeviceNotFound, floor_id, floor_key, get_coordinator, same_floor
from .history import FLOOR_KEY, Restrictions, current_restrictions, get_history
from .robot_ops import NAME, RobotError, backup_map, check_response, ensure_current, map_change, send_acknowledged

RECT = vol.All([vol.Coerce(int)], vol.Length(min=4, max=4))
RESTRICTIONS = {
    vol.Required("walls"): [RECT],
    vol.Required("zones"): [RECT],
    vol.Required("no_mops"): [RECT],
}


def register(hass: HomeAssistant) -> None:
    for handler in (
        ws_save_restrictions,
        ws_history_list,
        ws_history_restore,
        ws_history_import,
        ws_rooms_edit,
        ws_room_settings,
        ws_map_objects_save,
    ):
        websocket_api.async_register_command(hass, handler)


# Attente de l'accusé de réception du robot après l'envoi des zones ou d'un nom (s).
CONFIRM_TIMEOUT = 15


async def _apply(
    hass: HomeAssistant, entry_id: str, data: Restrictions, reason: str, map_id: int | None, *, legacy: bool = False
) -> bool:
    """Sauvegarde l'état actuel puis envoie le nouvel état au robot.

    Renvoie True si le robot a accusé réception. L'éditeur amont applique les zones
    localement AVANT l'envoi : relire la carte ne prouverait rien. Seul le rappel de
    l'envoi asynchrone (appelé par l'amont uniquement sur une réponse « code 0 ») le prouve.
    Sous le verrou : étage revérifié (il a pu changer avant la prise du verrou), jamais
    d'écriture sans instantané (zones actuelles inconnues), étage revérifié après
    l'enregistrement de l'instantané (attente du stockage).
    """
    device = get_coordinator(hass, entry_id).device
    async with map_change(hass, entry_id, device):
        _check_floor(device, map_id, legacy=legacy)
        previous = current_restrictions(device)
        if previous is None:
            raise RobotError("map_unavailable", MAP_UNAVAILABLE)
        # Clé que same_floor accepte à la restauration (carte temporaire comprise).
        key = floor_key(device.status.current_map)
        await get_history(hass, entry_id).async_add(key, previous, reason)
        if floor_key(device.status.current_map) != key:
            raise RobotError("other_map", OTHER_MAP)
        # Rechargement pendant l'enregistrement de l'instantané : rien n'est envoyé.
        ensure_current(device)
        return await send_acknowledged(
            hass, device.set_restricted_zone, data["walls"], data["zones"], data["no_mops"], wait=CONFIRM_TIMEOUT
        )


def _guard(handler):
    """Erreurs remontées au client sous une forme lisible."""

    @functools.wraps(handler)
    async def wrapper(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        try:
            await handler(hass, connection, msg)
        except DeviceNotFound:
            connection.send_error(msg["id"], "not_found", "Unknown device")
        except RobotError as err:
            connection.send_error(msg["id"], err.code, str(err))
        except Exception as err:  # noqa: BLE001 - message transmis à l'interface
            LOGGER.warning("Dreame Control : %s a échoué : %s", msg["type"], err)
            connection.send_error(msg["id"], "failed", str(err) or type(err).__name__)

    return wrapper


OTHER_MAP = "The map changed while editing: reload it and try again."
NOT_WHILE_RUNNING = "Not available while the robot is cleaning"
MAP_UNAVAILABLE = "The robot's map is not loaded yet: try again in a moment."


def _check_floor(device, map_id: int | None, *, legacy: bool = False) -> None:
    """Avant d'écrire sur la carte : carte chargée et même étage que celui de l'utilisateur.

    Sans carte chargée (démarrage de HA, carte pas encore reçue du cloud), l'étage ne peut
    pas être vérifié, les zones actuelles ne peuvent pas être sauvegardées et l'amont
    viserait la carte sélectionnée du robot, quelle qu'elle soit : refus.
    """
    if device.status.current_map is None:
        raise RobotError("map_unavailable", MAP_UNAVAILABLE)
    if not same_floor(device.status.current_map, map_id, device, legacy=legacy):
        raise RobotError("other_map", OTHER_MAP)


def _recheck(device, floor: int | None, *, running: bool = True) -> None:
    """Revérifie l'état après une attente (sauvegarde du robot : jusqu'à ~110 s), sous le
    verrou, juste avant d'écrire : un nettoyage a pu démarrer, l'étage a pu changer."""
    if running and device.status.started:
        raise RobotError("running", NOT_WHILE_RUNNING)
    _check_floor(device, floor)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/restrictions/save",
        vol.Required("entry_id"): str,
        # Carte sur laquelle l'utilisateur a dessiné (absent : anciennes interfaces).
        vol.Optional("map_id"): vol.Any(None, int),
        **RESTRICTIONS,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_save_restrictions(hass, connection, msg) -> None:
    device = get_coordinator(hass, msg["entry_id"]).device
    # La carte a changé pendant l'édition : ne pas écrire ces zones sur un autre étage.
    _check_floor(device, msg.get("map_id"))
    data = {k: msg[k] for k in ("walls", "zones", "no_mops")}
    confirmed = await _apply(hass, msg["entry_id"], data, "edit", msg.get("map_id"))
    connection.send_result(msg["id"], {"confirmed": confirmed})


@websocket_api.websocket_command({vol.Required("type"): "dreame_control/history/list", vol.Required("entry_id"): str})
@websocket_api.async_response
@_guard
async def ws_history_list(hass, connection, msg) -> None:
    get_coordinator(hass, msg["entry_id"])
    connection.send_result(msg["id"], await get_history(hass, msg["entry_id"]).async_list())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/history/restore",
        vol.Required("entry_id"): str,
        vol.Required("snapshot_id"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_history_restore(hass, connection, msg) -> None:
    device = get_coordinator(hass, msg["entry_id"]).device
    snapshot = await get_history(hass, msg["entry_id"]).async_get(msg["snapshot_id"])
    if snapshot is None:
        connection.send_error(msg["id"], "not_found", "Unknown snapshot")
        return
    # Anciens instantanés (sans marqueur) : ils notaient parfois l'identifiant de la carte en
    # direct (legacy). Les nouveaux notent une clé d'étage : comparaison stricte, car
    # l'identifiant en direct d'un étage peut valoir l'identifiant enregistré d'un autre.
    # Sans étage noté (fichier importé ancien) : refus, l'étage ne peut pas être vérifié.
    map_id = snapshot.get("map_id")
    legacy = not snapshot.get(FLOOR_KEY)
    if device.status.current_map is None:
        # Étage impossible à vérifier, zones actuelles impossibles à sauvegarder.
        raise RobotError("map_unavailable", MAP_UNAVAILABLE)
    if map_id is None or not same_floor(device.status.current_map, map_id, device, legacy=legacy):
        # Les zones d'un étage ne doivent pas être écrites sur un autre.
        # Code distinct de « other_map » (carte changée pendant l'édition).
        connection.send_error(msg["id"], "other_floor", "This version belongs to another floor: select that floor on the robot first.")
        return
    try:
        confirmed = await _apply(hass, msg["entry_id"], snapshot["data"], "restore", map_id, legacy=legacy)
    except RobotError as err:
        if err.code != "other_map":
            raise
        # Étage changé entre la vérification et la prise du verrou.
        raise RobotError("other_floor", "This version belongs to another floor: select that floor on the robot first.") from err
    connection.send_result(msg["id"], {"confirmed": confirmed})


SNAPSHOT = vol.Schema(
    {
        vol.Required("id"): vol.All(str, vol.Match(r"^[0-9a-f]{1,32}$")),
        # Date finie et plausible : NaN ou une date lointaine fausseraient le tri de l'historique.
        vol.Required("ts"): vol.All(vol.Coerce(float), vol.Range(min=0, max=4102444800)),
        # Nul accepté par le schéma (anciens fichiers) mais ignoré à l'import (étage inconnu).
        vol.Required("map_id"): vol.Any(None, int),
        vol.Optional(FLOOR_KEY): bool,
        vol.Required("reason"): vol.In(["edit", "restore"]),
        vol.Required("data"): RESTRICTIONS,
    },
    extra=vol.REMOVE_EXTRA,
)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/history/import",
        vol.Required("entry_id"): str,
        vol.Required("snapshots"): vol.All([SNAPSHOT], vol.Length(max=100)),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_history_import(hass, connection, msg) -> None:
    """Versions de zones d'un fichier de sauvegarde, ajoutées à l'historique du robot."""
    get_coordinator(hass, msg["entry_id"])
    added = await get_history(hass, msg["entry_id"]).async_import(msg["snapshots"])
    connection.send_result(msg["id"], {"added": added})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/rooms/edit",
        vol.Required("entry_id"): str,
        # Type de pièce : entité « select » de la pièce (format amont propre), pas ici.
        vol.Required("op"): vol.In(["merge", "split", "rename"]),
        vol.Optional("segments"): [vol.Coerce(int)],
        vol.Optional("segment"): vol.Coerce(int),
        vol.Optional("line"): RECT,
        vol.Optional("name"): NAME,
        # Étage sur lequel l'utilisateur a choisi les pièces (absent : anciennes interfaces).
        vol.Optional("map_id"): vol.Any(None, int),
        # Continuer même si la sauvegarde échoue (confirmé par l'utilisateur).
        vol.Optional("skip_backup", default=False): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_rooms_edit(hass, connection, msg) -> None:
    device = get_coordinator(hass, msg["entry_id"]).device
    op = msg["op"]
    required = {"merge": "segments", "split": "segment", "rename": "segment"}[op]
    missing = [k for k in (required, *{"split": ["line"], "rename": ["name"]}.get(op, [])) if k not in msg]
    if missing or (op == "merge" and len(msg["segments"]) != 2):
        connection.send_error(msg["id"], "invalid_format", f"Missing or invalid: {', '.join(missing) or 'segments (2 rooms)'}")
        return
    if device.status.started:
        # L'amont ne refuse pas une fusion ou une division en plein nettoyage.
        connection.send_error(msg["id"], "running", NOT_WHILE_RUNNING)
        return
    # Les numéros de pièce sont propres à chaque étage : ne pas fusionner ceux d'un autre.
    _check_floor(device, msg.get("map_id"))
    async with map_change(hass, msg["entry_id"], device):
        # Étage revérifié sous le verrou (il a pu changer pendant l'attente du verrou).
        _check_floor(device, msg.get("map_id"))
        # Identifiant de la carte enregistrée : celui qu'attendent fusion, division, type et
        # sauvegarde (avec celui de la carte en direct, l'amont lève « carte introuvable »).
        map_id = floor_id(device.status.current_map, device)
        key = floor_key(device.status.current_map)

        # Les modifications de structure passent d'abord par une sauvegarde du robot.
        if op in ("merge", "split") and device.capability.backup_map and not msg["skip_backup"]:
            await backup_map(hass, device, map_id)
            _recheck(device, key)

        # Fusion et division attendent la réponse du robot ; le nom part en envoi asynchrone
        # côté amont : confirmé seulement par l'accusé de réception du robot.
        result = None
        if op == "merge":
            response = await hass.async_add_executor_job(device.merge_segments, map_id, msg["segments"])
            check_response(response, "merge rooms")
        elif op == "split":
            response = await hass.async_add_executor_job(
                device.split_segments, map_id, msg["segment"], msg["line"]
            )
            check_response(response, "split room")
        elif op == "rename":
            segments = getattr(device.status.current_map, "segments", None) or {}
            segment = segments.get(msg["segment"])
            if segment is None:
                # Pièce absente de la carte (fusionnée dans l'appli, carte pas encore reçue) :
                # l'amont n'enverrait rien et le rappel ne viendrait jamais.
                raise RobotError("not_found", "Room not found on the current map")
            if segment.type == 0 and segment.custom_name == msg["name"]:
                # Nom inchangé : l'amont n'envoie rien (ni accusé de réception) ; ne pas
                # garder le verrou 15 s pour répondre « non confirmé ».
                result = {"confirmed": True}
            else:
                confirmed = await send_acknowledged(
                    hass, device.set_segment_name, msg["segment"], 0, msg["name"], wait=CONFIRM_TIMEOUT
                )
                result = {"confirmed": confirmed}
    connection.send_result(msg["id"], result)


# Réglages de pièces et de tapis : (méthode de l'appareil, paramètres exigés, étage passé).
ROOM_SETTINGS = {
    "hidden_segments": ("set_hidden_segments", ("segments",), True),
    "floor_material": ("set_floor_material", ("material",), True),
    "carpet_type": ("set_carpet_type", ("carpet_id", "object_type", "value"), False),
    "carpet_cleaning": ("set_custom_carpet_cleaning", ("carpet_id", "object_type", "value"), False),
    # Ordre de nettoyage : toutes les pièces, dans l'ordre (l'amont vise l'étage sélectionné).
    "cleaning_sequence": ("set_cleaning_sequence", ("segments",), False),
}


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/rooms/settings",
        vol.Required("entry_id"): str,
        vol.Required("setting"): vol.In(list(ROOM_SETTINGS)),
        # Étage affiché quand l'utilisateur a choisi (absent : rien à comparer).
        vol.Optional("map_id"): vol.Any(None, int),
        vol.Optional("segments"): [vol.Coerce(int)],
        # Type de sol par pièce : {"<pièce>": [matériau, sens]} (comme vacuum_set_floor_material).
        vol.Optional("material"): {str: vol.All([vol.Coerce(int)], vol.Length(min=2, max=2))},
        # Tapis : identifiant (« id » est pris par le message WebSocket), origine, valeur.
        vol.Optional("carpet_id"): vol.Coerce(int),
        vol.Optional("object_type"): vol.All(vol.Coerce(int), vol.In([0, 1, 2])),
        vol.Optional("value"): vol.Coerce(int),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_room_settings(hass, connection, msg) -> None:
    """Pièces masquées, type de sol, ordre de nettoyage, type et nettoyage des tapis.

    Comme les autres modifications de carte : robot joignable, une à la fois, étage vérifié
    (les actions amont visent l'étage sélectionné ; un autre map_id ferait changer le robot
    d'étage). Pas de sauvegarde du robot : réglages réversibles d'un clic, et une sauvegarde
    (jusqu'à 90 s) prendrait une place de version de récupération à chaque clic. Envoi
    asynchrone côté amont : « envoyé », la carte reflète ensuite le réglage.
    """
    device = get_coordinator(hass, msg["entry_id"]).device
    method, required, with_floor = ROOM_SETTINGS[msg["setting"]]
    missing = [k for k in required if k not in msg]
    if missing:
        connection.send_error(msg["id"], "invalid_format", f"Missing: {', '.join(missing)}")
        return
    _check_floor(device, msg.get("map_id"))
    async with map_change(hass, msg["entry_id"], device):
        _check_floor(device, msg.get("map_id"))
        args = [msg[k] for k in required]
        if with_floor:
            args.append(floor_id(device.status.current_map, device))
        await hass.async_add_executor_job(getattr(device, method), *args)
    connection.send_result(msg["id"])


def _numbers(width: int, floats: tuple[int, ...] = (), nullable: tuple[int, ...] = ()):
    """Liste de lignes de `width` nombres (comme les schémas des actions amont)."""

    def item(index: int):
        if index in floats:
            return vol.Coerce(float)
        if index in nullable:
            return vol.Any(None, vol.Coerce(int))
        return vol.Coerce(int)

    return vol.All(list, [vol.ExactSequence([item(i) for i in range(width)])])


def _uniform_lists(widths, optional_from: int | None = None):
    """Liste d'éléments de même longueur (une des `widths`), comme le schéma amont :
    4 coordonnées entières, puis (à partir de `optional_from`) entiers ou None."""

    def item(width: int):
        return vol.ExactSequence(
            [
                vol.Any(vol.Coerce(int), None) if optional_from is not None and i >= optional_from else vol.Coerce(int)
                for i in range(width)
            ]
        )

    return vol.Any(*(vol.All(list, [item(w)]) for w in widths))


# Tapis (comme vacuum_set_carpet_area) : 4 coordonnées entières, puis 0 à 3 valeurs
# entières ou nulles ; tapis supprimés : 4 ou 5 entiers. Même longueur pour tous.
CARPET = _uniform_lists((4, 5, 6, 7), optional_from=4)
DELETED_CARPET = _uniform_lists((4, 5))


def normalize_carpets(carpets: list[list]) -> list[list]:
    """Identifiant nul (5e valeur) → -1, « nouveau tapis » : l'éditeur amont compare cet
    identifiant à 0 (`carpet[4] < 0`) et lèverait TypeError sur None."""
    return [[*c[:4], -1, *c[5:]] if len(c) > 4 and c[4] is None else c for c in carpets]


# Éléments de carte : clé du message → (méthode de l'appareil, libellé du compte rendu).
MAP_OBJECTS = (
    ("carpets", "set_carpet_area", "carpets"),
    ("virtual_thresholds", "set_virtual_threshold", "thresholds"),
    ("furnitures", "set_furniture", "furniture"),
    ("curtains", "set_curtain", "curtains"),
)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dreame_control/map_objects/save",
        vol.Required("entry_id"): str,
        # Étage sur lequel l'utilisateur a dessiné (absent : rien à comparer).
        vol.Optional("map_id"): vol.Any(None, int),
        # Continuer même si la sauvegarde échoue (confirmé par l'utilisateur).
        vol.Optional("skip_backup", default=False): bool,
        vol.Optional("carpets"): CARPET,
        vol.Optional("deleted_carpets"): DELETED_CARPET,
        vol.Optional("virtual_thresholds"): _numbers(4),
        # Meubles : 11 valeurs, la 9e est un facteur d'échelle (comme vacuum_set_furniture).
        vol.Optional("furnitures"): _numbers(11, floats=(8,)),
        vol.Optional("curtains"): _numbers(4),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_map_objects_save(hass, connection, msg) -> None:
    """Tapis, seuils, meubles et rideaux : verrou, étage, sauvegarde, application dans l'ordre."""
    device = get_coordinator(hass, msg["entry_id"]).device
    steps = [(key, method, label) for key, method, label in MAP_OBJECTS if key in msg]
    if "deleted_carpets" in msg and "carpets" not in msg:
        # L'amont remplace toute la liste des tapis : sans `carpets`, tous les tapis
        # manuels seraient effacés. L'interface envoie toujours les deux.
        connection.send_error(msg["id"], "invalid_format", "deleted_carpets requires carpets (the full list)")
        return
    if not steps:
        connection.send_result(msg["id"], {"applied": []})
        return
    # L'amont refuse les tapis pendant un nettoyage (set_carpet_area) : refus d'avance,
    # sans sauvegarde du robot inutile (elle prendrait une place de version de récupération).
    if "carpets" in msg and device.status.started:
        connection.send_error(msg["id"], "running", NOT_WHILE_RUNNING)
        return
    _check_floor(device, msg.get("map_id"))
    applied: list[str] = []
    async with map_change(hass, msg["entry_id"], device):
        _check_floor(device, msg.get("map_id"))
        if device.capability.backup_map and not msg["skip_backup"]:
            key = floor_key(device.status.current_map)
            await backup_map(hass, device, floor_id(device.status.current_map, device))
            # Seuls les tapis sont refusés pendant un nettoyage (comme l'amont).
            _recheck(device, key, running="carpets" in msg)
        for key, method, label in steps:
            if key == "carpets":
                args = (normalize_carpets(msg["carpets"]), msg.get("deleted_carpets", []))
            else:
                args = (msg[key],)
            try:
                # Rechargement entre deux étapes : la suite n'est pas envoyée (« partial »).
                ensure_current(device)
                await hass.async_add_executor_job(getattr(device, method), *args)
            except Exception as err:
                if not applied:
                    raise
                # Une partie est déjà écrite : le dire précisément plutôt qu'un échec global.
                raise RobotError(
                    "partial", f"Applied: {', '.join(applied)}. Failed: {label} ({str(err) or type(err).__name__})"
                ) from err
            applied.append(label)
    connection.send_result(msg["id"], {"applied": applied})
