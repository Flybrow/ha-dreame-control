"""Contrat interface ↔ serveur : tout ce que l'interface appelle doit exister côté serveur.

Un renommage d'un seul côté (commande WebSocket, action dreame_control.*) casserait
l'interface sans aucune erreur visible avant l'utilisation : ce test le détecte.
Toute chaîne « vacuum_… » ou « dreame_control/… » du code de l'interface compte, même
transmise par une fonction intermédiaire (_vacuumCall, _shortcutCall…).
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "frontend" / "src"
INTEGRATION = ROOT / "custom_components" / "dreame_control"

# Chaîne littérale (guillemets, apostrophes ou gabarit) qui nomme une action amont.
SERVICE_LITERAL = re.compile(r"""["'`](?:dreame_control\.)?(vacuum_[a-z_]+)["'`]""")
# Commande WebSocket (pas une route HTTP /api/dreame_control/…, vérifiée à part).
COMMAND_LITERAL = re.compile(r"""(?:\$\{DOMAIN\}|(?<!/api/)dreame_control)/([a-z_]+(?:/[a-z_]+)*)""")
HTTP_ROUTE = re.compile(r"/api/dreame_control/([a-z_]+)")


def _frontend_text() -> str:
    # Les traductions n'appellent rien : leurs clés ne sont pas des actions.
    return "\n".join(p.read_text(encoding="utf-8") for p in FRONTEND.rglob("*.ts") if "i18n" not in p.parts)


def registered_ws_commands() -> set[str]:
    text = "\n".join(p.read_text(encoding="utf-8") for p in (INTEGRATION / "control").glob("*.py"))
    return set(re.findall(r'vol\.Required\("type"\):\s*"dreame_control/([a-z_/]+)"', text))


def registered_services() -> set[str]:
    text = (INTEGRATION / "vacuum.py").read_text(encoding="utf-8")
    upstream = set(re.findall(r'async_register_entity_service\(\s*"([a-z_]+)"', text))
    # Actions propres à Dreame Control (control/) : nom dans une constante SERVICE_….
    own = "\n".join(p.read_text(encoding="utf-8") for p in (INTEGRATION / "control").glob("*.py"))
    return upstream | set(re.findall(r'(?m)^SERVICE_[A-Z_]+ = "([a-z_]+)"$', own))


def missing_services(text: str) -> set[str]:
    return set(SERVICE_LITERAL.findall(text)) - registered_services()


def missing_commands(text: str) -> set[str]:
    return set(COMMAND_LITERAL.findall(text)) - registered_ws_commands()


def test_websocket_commands_used_by_frontend_exist():
    text = _frontend_text()
    assert COMMAND_LITERAL.findall(text), "aucune commande trouvée : l'expression du test est à revoir"
    missing = missing_commands(text)
    assert not missing, f"commandes appelées par l'interface mais absentes du serveur : {sorted(missing)}"


def test_services_used_by_frontend_exist():
    text = _frontend_text()
    used = set(SERVICE_LITERAL.findall(text))
    # Actions passées par des fonctions intermédiaires : elles doivent être vues aussi.
    assert {"vacuum_rename_shortcut", "vacuum_delete_shortcut"} <= used
    missing = missing_services(text)
    assert not missing, f"actions appelées par l'interface mais non enregistrées : {sorted(missing)}"


def test_contract_detects_unknown_names():
    # Preuve que le test peut échouer : un nom inexistant, même via une fonction intermédiaire.
    assert missing_services('this._vacuumCall("vacuum_does_not_exist", {})') == {"vacuum_does_not_exist"}
    assert missing_commands("type: `${DOMAIN}/nothing/here`") == {"nothing/here"}


def test_http_routes_used_by_frontend_exist():
    served = set(HTTP_ROUTE.findall((INTEGRATION / "camera.py").read_text(encoding="utf-8")))
    used = set(HTTP_ROUTE.findall(_frontend_text()))
    assert not used - served, f"routes HTTP absentes du serveur : {sorted(used - served)}"


def test_services_yaml_targets_this_integration():
    # Sinon le sélecteur d'entité de l'éditeur d'actions de HA reste vide.
    text = (INTEGRATION / "services.yaml").read_text(encoding="utf-8")
    assert "integration: dreame_vacuum" not in text


def test_map_edits_do_not_bypass_the_server_guards():
    # Réglages de pièces et de tapis, nouvelle carte gardée : par les commandes du serveur
    # (verrou, robot joignable, étage vérifié), jamais par l'action amont directe.
    used = set(SERVICE_LITERAL.findall(_frontend_text()))
    bypass = {
        "vacuum_set_hidden_segments",
        "vacuum_set_floor_material",
        "vacuum_set_cleaning_sequence",
        "vacuum_set_carpet_type",
        "vacuum_set_custom_carpet_cleaning",
        "vacuum_save_temporary_map",
        "vacuum_discard_temporary_map",
    }
    assert not used & bypass, sorted(used & bypass)


# Listes de choix lues par l'interface (clé = suffixe de unique_id) : une clé inconnue de
# l'intégration fait disparaître le réglage sans aucune erreur (il n'est jamais trouvé).
DESCRIPTION = re.compile(r"DreameVacuumSelectEntityDescription\(")
KEY_LITERAL = re.compile(r'\bkey="([a-z0-9_]+)"')
KEY_FROM_ENUM = re.compile(r"\bkey=\w+\.([A-Z0-9_]+)\.name\.lower\(\)")
PROPERTY_KEY = re.compile(r"\b(?:property_key|action_key)=\w+\.([A-Z0-9_]+)")


def _description_keys(block: str) -> set[str]:
    keys = set()
    for chunk in DESCRIPTION.split(block)[1:]:
        if m := KEY_LITERAL.search(chunk):
            keys.add(m.group(1))
        elif m := KEY_FROM_ENUM.search(chunk):
            keys.add(m.group(1).lower())
        elif m := PROPERTY_KEY.search(chunk):
            keys.add(m.group(1).lower())
    return keys


def select_keys() -> tuple[set[str], set[str]]:
    """Clés des listes de choix de l'appareil, puis de celles de chaque pièce (room_N_<clé>)."""
    text = (INTEGRATION / "select.py").read_text(encoding="utf-8")
    start, rooms = text.index("\nSELECTS:"), text.index("\nSEGMENT_SELECTS:")
    end = text.index("\n)\n", rooms)
    return _description_keys(text[start:rooms]), _description_keys(text[rooms:end])


def _ui_list(path: str, name: str) -> list[str]:
    text = (FRONTEND / path).read_text(encoding="utf-8")
    m = re.search(rf"const {name}\s*=\s*\[([^\]]*)\]", text)
    assert m, f"{name} introuvable dans {path}"
    return re.findall(r'"([a-z0-9_]+)"', m.group(1))


def test_select_keys_parsed():
    device, rooms = select_keys()
    assert {"suction_level", "cleangenius", "mopping_type", "selected_map"} <= device
    assert {"suction_level", "order", "name", "mop_type"} <= rooms


def test_quick_settings_are_integration_selects():
    device, _ = select_keys()
    missing = set(_ui_list("views/clean-settings.ts", "QUICK_SELECTS")) - device
    assert not missing, f"réglages rapides inconnus de l'intégration : {sorted(missing)}"


SWITCH_DESCRIPTION = re.compile(r"DreameVacuumSwitchEntityDescription\(")


def switch_keys() -> set[str]:
    """Clés des interrupteurs de l'appareil (suffixe de unique_id)."""
    text = (INTEGRATION / "switch.py").read_text(encoding="utf-8")
    start = text.index("\nSWITCHES:")
    block = text[start : text.index("\n)\n", start)]
    keys = set()
    for chunk in SWITCH_DESCRIPTION.split(block)[1:]:
        if m := KEY_LITERAL.search(chunk):
            keys.add(m.group(1))
        elif m := PROPERTY_KEY.search(chunk):
            keys.add(m.group(1).lower())
    return keys


def test_schedule_settings_are_integration_entities():
    """Options des programmations : une clé inconnue ne serait jamais proposée, sans erreur."""
    device, _ = select_keys()
    switches = switch_keys()
    assert {"carpet_boost", "customized_cleaning", "cleaning_sequence"} <= switches
    missing = set(_ui_list("views/clean-settings.ts", "SCHEDULE_SELECTS")) - device
    assert not missing, f"listes de choix inconnues de l'intégration : {sorted(missing)}"
    missing = set(_ui_list("views/clean-settings.ts", "SCHEDULE_SWITCHES")) - switches
    assert not missing, f"interrupteurs inconnus de l'intégration : {sorted(missing)}"


def test_room_settings_are_integration_selects():
    _, rooms = select_keys()
    missing = set(_ui_list("views/editor-section.ts", "ROOM_SELECTS")) - rooms
    assert not missing, f"réglages de pièce inconnus de l'intégration : {sorted(missing)}"
