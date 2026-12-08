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
    return set(re.findall(r'async_register_entity_service\(\s*"([a-z_]+)"', text))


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
