"""Listes et gabarits écrits des deux côtés (serveur Python, interface TypeScript).

Ils ne peuvent pas être partagés par du code : ce test lit les sources de l'interface et
échoue dès qu'un côté change sans l'autre.
"""

import re
from pathlib import Path

from custom_components.dreame_control.control import local_map, schedules_api

FRONTEND = Path(__file__).parents[1] / "frontend" / "src"


def _source(path: str) -> str:
    return (FRONTEND / path).read_text(encoding="utf-8")


def _strings(path: str, pattern: str) -> list[str]:
    """Chaînes entre guillemets du bloc capturé par `pattern` (premier groupe)."""
    m = re.search(pattern, _source(path), re.S)
    assert m, f"motif introuvable dans {path} : {pattern}"
    return re.findall(r'"([^"]*)"', m.group(1))


def test_clean_services():
    ui = _strings("views/automations.ts", r"export const CLEAN_SERVICES = new Set\(\[(.*?)\]\)")
    assert set(ui) == set(schedules_api.CLEAN_SERVICES)


def test_weekdays():
    for path in ("views/automations.ts", "views/automation-describe.ts"):
        assert tuple(_strings(path, r"const WEEKDAYS = \[(.*?)\]")) == schedules_api.WEEKDAYS, path


def test_image_prefix():
    assert _strings("api.ts", r"export const IMAGE_PREFIX = (\"[^\"]*\")") == [local_map.IMAGE_PREFIX]


def test_zone_away_template():
    ui = _strings("views/presence-rules.ts", r"export const ZONE_AWAY_TEMPLATE = (\"[^\"]*\")")
    assert ui == [schedules_api.ZONE_AWAY]


def test_entities_away_template_matches_the_ui_states():
    """Gabarit « maison vide » d'après des entités, construit comme l'interface (awayTemplate)
    avec ses états de présence : le serveur le reconnaît (lecture seule d'un non-administrateur)."""
    m = re.search(r"const PRESENT_STATES = \[(.*?)\]", _source("views/presence-rules.ts"))
    assert m
    states = ", ".join(f"'{s}'" for s in re.findall(r'"([^"]*)"', m.group(1)))
    template = f"{{{{ ['person.a', 'binary_sensor.b'] | map('states') | select('in', [{states}]) | list | count == 0 }}}}"
    assert schedules_api.ENTITIES_AWAY.fullmatch(template)
