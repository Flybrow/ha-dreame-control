"""Contrat interface ↔ serveur : tout ce que l'interface appelle doit exister côté serveur.

Un renommage d'un seul côté (commande WebSocket, action dreame_control.*) casserait
l'interface sans aucune erreur visible avant l'utilisation : ce test le détecte.
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "frontend" / "src"
INTEGRATION = ROOT / "custom_components" / "dreame_control"


def _frontend_text() -> str:
    return "\n".join(p.read_text(encoding="utf-8") for p in FRONTEND.rglob("*.ts"))


def _registered_ws_commands() -> set[str]:
    text = "\n".join(p.read_text(encoding="utf-8") for p in (INTEGRATION / "control").glob("*.py"))
    return set(re.findall(r'vol\.Required\("type"\):\s*"dreame_control/([a-z_/]+)"', text))


def _registered_services() -> set[str]:
    text = (INTEGRATION / "vacuum.py").read_text(encoding="utf-8")
    return set(re.findall(r'async_register_entity_service\(\s*"([a-z_]+)"', text))


def test_websocket_commands_used_by_frontend_exist():
    used = set(re.findall(r"\$\{DOMAIN\}/([a-z_/]+)", _frontend_text()))
    used |= set(re.findall(r'"dreame_control/([a-z_/]+)"', _frontend_text()))
    assert used, "aucune commande trouvée : l'expression du test est à revoir"
    missing = used - _registered_ws_commands()
    assert not missing, f"commandes appelées par l'interface mais absentes du serveur : {sorted(missing)}"


def test_services_used_by_frontend_exist():
    text = _frontend_text()
    used = set(re.findall(r'callDreame\([^,]+,\s*"([a-z_]+)"', text))
    used |= set(re.findall(r'"dreame_control\.([a-z_]+)"', text))
    used |= set(re.findall(r"action:\s*\"dreame_control\.([a-z_]+)\"", text))
    assert used, "aucune action trouvée : l'expression du test est à revoir"
    missing = used - _registered_services()
    assert not missing, f"actions appelées par l'interface mais non enregistrées : {sorted(missing)}"


def test_services_yaml_targets_this_integration():
    # Sinon le sélecteur d'entité de l'éditeur d'actions de HA reste vide.
    text = (INTEGRATION / "services.yaml").read_text(encoding="utf-8")
    assert "integration: dreame_vacuum" not in text
