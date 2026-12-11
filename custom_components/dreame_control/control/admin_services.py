"""Actions de l'aspirateur réservées aux administrateurs.

Home Assistant laisse un utilisateur non administrateur appeler toute action d'entité qu'il peut
commander. Les actions ci-dessous modifient la carte ou le robot en profondeur (supprimer ou
restaurer une carte, fusionner des pièces, zones interdites, propriétés brutes…) : appelées
directement, elles contourneraient les protections de l'interface (verrou, étage, sauvegarde),
réservée aux administrateurs. Elles exigent donc un administrateur quand un utilisateur les
appelle ; les automatisations (contexte sans utilisateur) restent permises, et les actions de
tous les jours (nettoyer, pièces, aller à un point, réglages de nettoyage) ne changent pas.

Branché dans `vacuum.py` (généré) par `scripts/sync_upstream.py` : chaque action y est
enregistrée avec `guarded(nom, méthode)`, et `vacuum.send_command` (commande brute, équivalent
de `vacuum_set_property` / `vacuum_call_action`) passe par `check_admin`.

Les entités (listes de choix, boutons) restent commandables par tous, comme toute entité.
"""

from __future__ import annotations

import inspect
from collections.abc import Callable
from typing import Any

from homeassistant.core import Context, HomeAssistant, ServiceCall
from homeassistant.exceptions import Unauthorized, UnknownUser
from homeassistant.helpers.service import remove_entity_service_fields

ADMIN_SERVICES = frozenset(
    {
        "vacuum_backup_map",
        "vacuum_call_action",
        "vacuum_delete_map",
        "vacuum_delete_shortcut",
        "vacuum_discard_temporary_map",
        "vacuum_install_voice_pack",
        "vacuum_merge_segments",
        "vacuum_rename_map",
        "vacuum_rename_segment",
        "vacuum_rename_shortcut",
        "vacuum_replace_temporary_map",
        "vacuum_restore_map",
        "vacuum_restore_map_from_file",
        "vacuum_save_temporary_map",
        "vacuum_set_carpet_area",
        "vacuum_set_carpet_type",
        "vacuum_set_curtain",
        "vacuum_set_floor_material",
        "vacuum_set_furniture",
        "vacuum_set_hidden_segments",
        "vacuum_set_low_lying_area",
        "vacuum_set_predefined_points",
        "vacuum_set_property",
        "vacuum_set_restricted_zone",
        "vacuum_set_router_position",
        "vacuum_set_threshold",
        "vacuum_set_virtual_threshold",
        "vacuum_set_walls",
        "vacuum_split_segments",
    }
)


async def check_admin(hass: HomeAssistant, context: Context | None) -> None:
    """Refuse (Unauthorized) un utilisateur non administrateur ; sans utilisateur
    (automatisation, intégration), rien à vérifier."""
    if context is None or not context.user_id:
        return
    user = await hass.auth.async_get_user(context.user_id)
    if user is None:
        raise UnknownUser(context=context, user_id=context.user_id)
    if not user.is_admin:
        raise Unauthorized(context=context, user_id=user.id)


def admin_only(method: str) -> Callable[[Any, ServiceCall], Any]:
    """Appelle la méthode `method` de l'entité, après avoir vérifié que l'utilisateur qui
    appelle (s'il y en a un) est administrateur."""

    async def handler(entity: Any, call: ServiceCall) -> Any:
        await check_admin(entity.hass, call.context)
        result = getattr(entity, method)(**remove_entity_service_fields(call))
        return await result if inspect.isawaitable(result) else result

    handler.__name__ = method
    return handler


def guarded(service: str, method: str) -> str | Callable[[Any, ServiceCall], Any]:
    """Méthode à enregistrer pour l'action `service` : telle quelle, ou réservée aux
    administrateurs si l'action est dans ADMIN_SERVICES."""
    return admin_only(method) if service in ADMIN_SERVICES else method
