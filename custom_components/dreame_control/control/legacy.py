"""Programmations de la bêta 0.9 (stockage `dreame_control.schedules.<entrée>`).

La 1.0 les a remplacées par de vraies automatisations HA : elles ne s'exécutent plus. Au
démarrage, s'il en reste, une seule notification les liste pour qu'elles soient recréées
dans le Planning. Les données sont conservées tant que l'appareil existe, et supprimées
avec lui. Une donnée malformée ne doit jamais empêcher le chargement de l'appareil.
"""

from __future__ import annotations

from typing import Any

from homeassistant.components import persistent_notification
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from ..const import DOMAIN, LOGGER
from .settings import Settings

STORAGE_VERSION = 1
# Repère dans les réglages : notification déjà affichée (une seule fois).
NOTIFIED_KEY = "legacy_schedules"

TEXTS = {
    "en": {
        "title": "Dreame Control: schedules from the beta",
        "intro": "These schedules were created with version 0.9. Schedules are now Home Assistant automations: recreate them in the Schedules tab of Dreame Control.",
        "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        "once": "once",
        "mode": {"all": "full clean", "rooms": "rooms {rooms}", "zone": "{count} zone(s)"},
        "off": "disabled",
        "repeats": "{count} passes",
        "suction": "suction {value}",
        "away": "only when nobody is home",
        "zones": "zones (mm, x1 y1 x2 y2): {zones}",
    },
    "fr": {
        "title": "Dreame Control : programmations de la bêta",
        "intro": "Ces programmations ont été créées avec la version 0.9. Les programmations sont désormais des automatisations Home Assistant : recréez-les dans l'onglet Planning de Dreame Control.",
        "days": ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."],
        "once": "une fois",
        "mode": {"all": "nettoyage complet", "rooms": "pièces {rooms}", "zone": "{count} zone(s)"},
        "off": "désactivée",
        "repeats": "{count} passages",
        "suction": "aspiration {value}",
        "away": "seulement si personne n'est à la maison",
        "zones": "zones (mm, x1 y1 x2 y2) : {zones}",
    },
}


def _as_list(value: Any) -> list:
    return list(value) if isinstance(value, (list, tuple)) else []


def describe(schedules: list[dict[str, Any]], language: str | None) -> tuple[str, str]:
    """Titre et texte (Markdown) de la notification."""
    t = TEXTS["fr"] if (language or "").startswith("fr") else TEXTS["en"]
    lines = [t["intro"], ""]
    for s in schedules:
        days = _as_list(s.get("days"))
        when = ", ".join(t["days"][d] for d in days if isinstance(d, int) and 0 <= d <= 6) or t["once"]
        mode = s.get("mode", "all")
        template = t["mode"].get(mode) if isinstance(mode, str) else None
        # Mode inconnu (donnée de bêta inattendue) : affiché tel quel, jamais passé à format().
        what = (
            template.format(rooms=", ".join(str(r) for r in _as_list(s.get("rooms"))), count=len(_as_list(s.get("zones"))))
            if template
            else str(mode)
        )
        # Tout ce qu'il faut pour la recréer à l'identique dans le Planning.
        details = [what]
        if (repeats := s.get("repeats")) and repeats != 1:
            details.append(t["repeats"].format(count=repeats))
        if s.get("suction"):
            details.append(t["suction"].format(value=s["suction"]))
        if s.get("only_when_away"):
            details.append(t["away"])
        if mode == "zone" and _as_list(s.get("zones")):
            zones = "; ".join(" ".join(str(v) for v in z) for z in _as_list(s.get("zones")) if isinstance(z, (list, tuple)))
            details.append(t["zones"].format(zones=zones))
        name = f" — {s['name']}" if s.get("name") else ""
        off = "" if s.get("enabled", True) else f" ({t['off']})"
        lines.append(f"- {s.get('time', '?')} · {when} · {' · '.join(details)}{name}{off}")
    return t["title"], "\n".join(lines)


async def async_notify_legacy_schedules(hass: HomeAssistant, entry_id: str, settings: Settings) -> None:
    if NOTIFIED_KEY in settings.notified:
        return
    schedules = await Store(hass, STORAGE_VERSION, f"{DOMAIN}.schedules.{entry_id}").async_load()
    if not schedules or not isinstance(schedules, list):
        return
    try:
        title, message = describe([s for s in schedules if isinstance(s, dict)], hass.config.language)
    except Exception as err:  # noqa: BLE001 - donnée de bêta inattendue : ne pas bloquer l'appareil
        LOGGER.warning("Dreame Control : anciennes programmations 0.9 illisibles : %s", err)
        return
    persistent_notification.async_create(
        hass, message, title=title, notification_id=f"{DOMAIN}_legacy_schedules_{entry_id}"
    )
    settings.notified.add(NOTIFIED_KEY)
    await settings.async_save_quietly()


async def async_remove_legacy(hass: HomeAssistant, entry_id: str) -> None:
    """Appareil supprimé : ses anciennes programmations 0.9 aussi."""
    await Store(hass, STORAGE_VERSION, f"{DOMAIN}.schedules.{entry_id}").async_remove()
