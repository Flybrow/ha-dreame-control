"""Chargement de l'intégration avec la dernière version publiée de Home Assistant.

L'outil de test (pytest-homeassistant-custom-component) suit HA avec retard : les tests
complets tournent sur la version qu'il fournit. Ce contrôle, lui, tourne sur la dernière
version de `homeassistant` et vérifie :
- que le chargeur de HA accepte le manifeste et trouve l'intégration personnalisée ;
- que chaque module du paquet s'importe (API de HA renommée ou retirée → échec) ;
- que les points d'entrée attendus par HA existent.

    pip install homeassistant $(python scripts/import_check.py --requirements)
    python scripts/import_check.py
"""

from __future__ import annotations

import asyncio
import importlib
import json
import pkgutil
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOMAIN = "dreame_control"


async def load_with_ha_loader() -> None:
    from homeassistant import loader
    from homeassistant.const import __version__
    from homeassistant.core import HomeAssistant

    print("Home Assistant", __version__)
    # Le dépôt sert de dossier de configuration : HA y trouve custom_components/ et
    # n'écrit rien tant qu'il n'est pas démarré.
    sys.path.insert(0, str(ROOT))
    hass = HomeAssistant(str(ROOT))
    loader.async_setup(hass)
    integration = await loader.async_get_integration(hass, DOMAIN)
    assert not integration.is_built_in, "intégration personnalisée attendue"
    component = await integration.async_get_component()
    for name in ("async_setup_entry", "async_unload_entry"):
        assert hasattr(component, name), f"{name} absent"
    assert await integration.async_get_platform("config_flow") is not None
    assert await integration.async_get_platform("diagnostics") is not None
    print("Chargeur HA :", integration.domain, integration.version)


def import_all() -> int:
    package = importlib.import_module(f"custom_components.{DOMAIN}")
    count = 0
    for info in pkgutil.walk_packages(package.__path__, package.__name__ + "."):
        importlib.import_module(info.name)
        count += 1
    return count


def requirements() -> list[str]:
    """Paquets à installer : ceux du manifeste, plus ceux des composants HA importés.

    HA installe d'habitude ces paquets au démarrage ; ici rien ne démarre, il faut donc
    les fournir (ex. PyTurboJPEG pour le composant camera).
    """
    import homeassistant.components as components

    package = ROOT / "custom_components" / DOMAIN
    manifest = json.loads((package / "manifest.json").read_text(encoding="utf-8"))
    used = set(manifest.get("dependencies", []))
    for path in package.rglob("*.py"):
        used.update(re.findall(r"homeassistant\.components\.([a-z_]+)", path.read_text(encoding="utf-8")))
    reqs = set(manifest.get("requirements", []))
    seen: set[str] = set()
    while used - seen:
        name = (used - seen).pop()
        seen.add(name)
        path = Path(components.__path__[0]) / name / "manifest.json"
        if path.exists():
            data = json.loads(path.read_text(encoding="utf-8"))
            reqs.update(data.get("requirements", []))
            used.update(data.get("dependencies", []))
    return sorted(reqs)


def hassil_requirement() -> str:
    """Version de hassil exigée par le composant conversation de la version de HA installée."""
    import homeassistant.components as components

    path = Path(components.__path__[0]) / "conversation" / "manifest.json"
    reqs = json.loads(path.read_text(encoding="utf-8"))["requirements"]
    return next(r for r in reqs if r.startswith("hassil=="))


def latest_version_check() -> None:
    """Échec si la version de HA installée n'est pas la dernière publiée sur PyPI.

    pip installe en silence une version plus ancienne quand la dernière exige un Python
    plus récent : le job « dernière version » resterait vert sans la tester.
    """
    import urllib.request

    from homeassistant.const import __version__

    with urllib.request.urlopen("https://pypi.org/pypi/homeassistant/json", timeout=30) as reply:
        latest = json.load(reply)["info"]["version"]
    if __version__ != latest:
        sys.exit(f"Home Assistant {__version__} installé, mais la dernière version publiée est {latest} (Python trop ancien ?).")
    print(f"Home Assistant {__version__} = dernière version publiée.")


def main() -> None:
    if "--latest" in sys.argv:
        latest_version_check()
        return
    if "--hassil" in sys.argv:
        print(hassil_requirement())
        return
    if "--requirements" in sys.argv:
        print(" ".join(requirements()))
        return
    asyncio.run(load_with_ha_loader())
    print(f"{import_all()} modules importés sans erreur.")


if __name__ == "__main__":
    main()
