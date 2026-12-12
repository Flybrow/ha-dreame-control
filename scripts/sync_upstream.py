"""Synchronise le backend Tasshack/dreame-vacuum (MIT) dans custom_components/dreame_control.

Usage : python scripts/sync_upstream.py [tag]   (défaut : contenu de upstream/VERSION)

Copie l'intégration amont, retire la Dreame Vacuum Card (sous licence séparée),
renomme le domaine et branche notre paquet `control`. Chaque transformation
vérifie que son motif existe : si l'amont change, le script échoue au lieu de
produire une intégration cassée.

Atomique : tout est préparé dans une copie (dossier voisin) ; le dossier de
l'intégration n'est remplacé qu'à la fin, si chaque étape a réussi.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "custom_components" / "dreame_control"
OVERLAY = ROOT / "overlay"
VERSION_FILE = ROOT / "upstream" / "VERSION"
# Commit amont du tag synchronisé : un tag déplacé en amont est détecté.
COMMIT_FILE = ROOT / "upstream" / "COMMIT"
UPSTREAM_REPO = "https://github.com/Tasshack/dreame-vacuum.git"
UPSTREAM_DOMAIN = "dreame_vacuum"
DOMAIN = "dreame_control"

# Copie de travail, remplacée à la fin ; ancienne version gardée le temps de l'échange.
WORK = DEST.parent / f".{DOMAIN}.sync"
OLD = DEST.parent / f".{DOMAIN}.old"

# Contenu attendu de l'intégration amont (premier niveau). Un ajout ou un retrait amont
# (par exemple de nouvelles ressources de la carte payante) arrête la synchro : à examiner
# avant de l'accepter ici.
EXPECTED_UPSTREAM = {
    "__init__.py", "binary_sensor.py", "button.py", "camera.py", "config_flow.py", "const.py",
    "coordinator.py", "diagnostics.py", "dreame", "entity.py", "frontend.py", "manifest.json",
    "number.py", "recorder.py", "select.py", "sensor.py", "services.yaml", "strings.json",
    "switch.py", "time.py", "translations", "vacuum.py",
}

# Fichiers et dossiers qui nous appartiennent : jamais écrasés par la synchro.
OWN = {"control", "config_flow.py", "manifest.json", "brand"}
# Dépendances facultatives propres à Dreame Control (gardées quoi que dise l'amont).
OWN_AFTER_DEPENDENCIES = {"conversation", "lovelace"}


def fail(msg: str) -> None:
    sys.exit(f"[sync] ERREUR : {msg}")


def replace_once(text: str, old: str, new: str, where: str) -> str:
    if text.count(old) != 1:
        fail(f"motif introuvable ou ambigu dans {where} : {old[:60]!r}")
    return text.replace(old, new)


def regex_sub(text: str, pattern: str, repl: str, where: str, min_count: int = 1) -> str:
    new, count = re.subn(pattern, repl, text, flags=re.S)
    if count < min_count:
        fail(f"motif {pattern!r} absent de {where}")
    return new


def edit(path: Path, fn) -> None:
    text = path.read_text(encoding="utf-8")
    path.write_text(fn(text), encoding="utf-8", newline="\n")


def clone(tag: str, into: Path) -> Path:
    result = subprocess.run(
        ["git", "clone", "--depth", "1", "--branch", tag, UPSTREAM_REPO, str(into)],
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        fail(f"git clone {tag} a échoué :\n{result.stderr.strip()}")
    return into / "custom_components" / UPSTREAM_DOMAIN


def check_commit(tag: str, repo: Path) -> str:
    """SHA du commit cloné ; refus si le tag déjà synchronisé pointe ailleurs qu'avant."""
    result = subprocess.run(["git", "-C", str(repo), "rev-parse", "HEAD"], capture_output=True, text=True)
    if result.returncode != 0:
        fail(f"commit amont illisible :\n{result.stderr.strip()}")
    sha = result.stdout.strip()
    known_tag = VERSION_FILE.read_text(encoding="utf-8").strip() if VERSION_FILE.exists() else None
    known_sha = COMMIT_FILE.read_text(encoding="utf-8").strip() if COMMIT_FILE.exists() else None
    if known_tag == tag and known_sha and known_sha != sha:
        fail(
            f"le tag {tag} pointe maintenant sur {sha} au lieu de {known_sha} : vérifier l'amont, "
            f"puis supprimer {COMMIT_FILE.relative_to(ROOT)} pour accepter ce commit"
        )
    return sha


# Fichiers texte : fins de ligne normalisées en LF (certains fichiers amont sont en CRLF ;
# sans cela, le résultat dépendrait du système et le contrôle CI de la synchro échouerait).
TEXT_SUFFIXES = {".py", ".json", ".yaml", ".yml", ".md", ".txt"}


CRLF = bytes((13, 10))
LF = bytes((10,))


def lf(data: bytes) -> bytes:
    return data.replace(CRLF, LF)


def normalize_line_endings(root: Path) -> None:
    for path in root.rglob("*"):
        if path.is_file() and (path.suffix in TEXT_SUFFIXES or path.name.startswith("LICENSE")):
            data = path.read_bytes()
            if CRLF in data:
                path.write_bytes(lf(data))


def copy_upstream(src: Path) -> dict:
    found = {item.name for item in src.iterdir() if item.name != "__pycache__"}
    if found != EXPECTED_UPSTREAM:
        fail(
            "contenu amont inattendu : ajoutés "
            f"{sorted(found - EXPECTED_UPSTREAM)}, retirés {sorted(EXPECTED_UPSTREAM - found)}"
        )
    for item in WORK.iterdir():
        if item.name in OWN:
            continue
        shutil.rmtree(item) if item.is_dir() else item.unlink()
    for item in src.iterdir():
        if item.name in OWN and item.name != "manifest.json":
            continue
        if item.name in ("frontend.py", "manifest.json", "strings.json", "__pycache__"):
            continue
        target = WORK / item.name
        shutil.copytree(item, target) if item.is_dir() else shutil.copy2(item, target)
    normalize_line_endings(WORK)
    return json.loads((src / "manifest.json").read_text(encoding="utf-8"))


def patch_const() -> None:
    def fn(t: str) -> str:
        t = replace_once(t, f'DOMAIN = "{UPSTREAM_DOMAIN}"', f'DOMAIN = "{DOMAIN}"', "const.py")
        # Ressources de la Dreame Vacuum Card (licence séparée) : vidées.
        t = regex_sub(t, r"\nFRONTEND: Final = \(\n.*?\n\)\n", '\nFRONTEND: Final = ""\n', "const.py")
        t = regex_sub(t, r"\nDVC: Final = \(\n.*?\n\)\n?", '\nDVC: Final = ""\n', "const.py")
        return t

    edit(WORK / "const.py", fn)


def patch_camera() -> None:
    def fn(t: str) -> str:
        # Vues HTTP sous un préfixe propre : coexistence avec dreame_vacuum.
        t = regex_sub(t, r'"/api/camera_(?!proxy/)', f'"/api/{DOMAIN}/camera_', "camera.py", 11)
        t = regex_sub(t, r'"api:camera:', f'"api:{DOMAIN}:', "camera.py", 7)
        # Une seule inscription des vues, même avec plusieurs appareils.
        t = replace_once(
            t,
            '        camera = hass.data["camera"]\n        hass.http.register_view(CameraDataView(camera))',
            '        camera = hass.data["camera"]\n'
            '        if hass.data.setdefault(DOMAIN + "_views", False):\n'
            "            return\n"
            '        hass.data[DOMAIN + "_views"] = True\n'
            "        hass.http.register_view(CameraDataView(camera))",
            "camera.py",
        )
        return t

    edit(WORK / "camera.py", fn)


def patch_init() -> None:
    def fn(t: str) -> str:
        t = replace_once(
            t,
            '    """Set up the Dreame Vacuum integration."""\n',
            '    """Set up the Dreame Vacuum integration."""\n'
            "    from .control import async_setup_control\n\n"
            "    await async_setup_control(hass)\n",
            "__init__.py",
        )
        t = replace_once(
            t,
            "    entry.async_on_unload(entry.add_update_listener(update_listener))\n",
            "    entry.async_on_unload(entry.add_update_listener(update_listener))\n\n"
            "    from .control import async_setup_entry_control\n\n"
            "    await async_setup_entry_control(hass, entry)\n",
            "__init__.py",
        )
        # Après le déchargement des plateformes : si celui-ci échoue, l'appareil reste complet.
        t = replace_once(
            t,
            "    if unload_ok := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):\n",
            "    if unload_ok := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):\n"
            "        from .control import async_unload_entry_control\n\n"
            "        async_unload_entry_control(hass, entry)\n",
            "__init__.py",
        )
        # Appareil supprimé : réglages et historique Dreame Control supprimés aussi.
        t = replace_once(
            t,
            '    """Handle removal of a Dreame Vacuum config entry."""\n',
            '    """Handle removal of a Dreame Vacuum config entry."""\n'
            "    from .control import async_remove_entry_control\n\n"
            "    await async_remove_entry_control(hass, entry)\n",
            "__init__.py",
        )
        return t

    edit(WORK / "__init__.py", fn)


def patch_services() -> None:
    # Cibles des actions : nos entités, sinon le sélecteur d'entité de l'éditeur reste vide.
    # Puis nos propres actions (overlay/services.yaml : zones de nettoyage nommées).
    own = (OVERLAY / "services.yaml").read_text(encoding="utf-8")
    edit(
        WORK / "services.yaml",
        lambda t: regex_sub(
            t, rf"(?m)integration: {UPSTREAM_DOMAIN}$", f"integration: {DOMAIN}", "services.yaml", 10
        ).rstrip("\n")
        + "\n"
        + own,
    )


def patch_button() -> None:
    """Un bouton par zone de nettoyage nommée (control/zone_buttons.py)."""

    def fn(t: str) -> str:
        return replace_once(
            t,
            "    if coordinator.device.capability.shortcuts:\n"
            "        update_buttons = partial(async_update_buttons, coordinator, {}, async_add_entities)\n",
            "    from .control.zone_buttons import async_setup_zone_buttons\n\n"
            "    await async_setup_zone_buttons(hass, entry, coordinator, async_add_entities)\n\n"
            "    if coordinator.device.capability.shortcuts:\n"
            "        update_buttons = partial(async_update_buttons, coordinator, {}, async_add_entities)\n",
            "button.py",
        )

    edit(WORK / "button.py", fn)


def patch_vacuum() -> None:
    """Actions destructrices réservées aux administrateurs (control/admin_services.py) : chaque
    action est enregistrée avec `guarded(nom, méthode)`, qui choisit selon la liste."""

    def fn(t: str) -> str:
        t = replace_once(
            t,
            "from .recorder import VACUUM_UNRECORDED_ATTRIBUTES\n",
            "from .recorder import VACUUM_UNRECORDED_ATTRIBUTES\nfrom .control.admin_services import check_admin, guarded\n",
            "vacuum.py",
        )
        # Commande brute (vacuum.send_command) : mêmes droits que vacuum_set_property.
        t = replace_once(
            t,
            '        """Send a command to a vacuum cleaner."""\n'
            '        await self._try_command("Unable to call send_command: %s", self.device.send_command, command, params)\n',
            '        """Send a command to a vacuum cleaner."""\n'
            "        await check_admin(self.hass, self._context)\n"
            '        await self._try_command("Unable to call send_command: %s", self.device.send_command, command, params)\n',
            "vacuum.py",
        )
        total = t.count("platform.async_register_entity_service(")
        new, count = re.subn(
            r'(platform\.async_register_entity_service\(\s*"(\w+)",'
            r"(?:(?!platform\.async_register_entity_service).)*?)"
            r"(DreameVacuum\.\w+\.__name__),",
            r'\1guarded("\2", \3),',
            t,
            flags=re.S,
        )
        if count != total or not count:
            fail(f"vacuum.py : {count} actions sur {total} branchées sur guarded()")
        return new

    edit(WORK / "vacuum.py", fn)


def patch_coordinator() -> None:
    def fn(t: str) -> str:
        # Notification « collecte de poussière non effectuée » : seulement quand l'état y passe
        # pendant que HA tourne. Au démarrage (valeur précédente inconnue), l'état d'un vidage
        # sauté la veille (plage Ne pas déranger) la recréait à chaque redémarrage.
        t = replace_once(
            t,
            "    def _dust_collection_changed(self, previous_value=None) -> None:\n"
            "        if self._device.status.auto_emptying_not_performed:\n",
            "    def _dust_collection_changed(self, previous_value=None) -> None:\n"
            "        if self._device.status.auto_emptying_not_performed and previous_value is not None:\n",
            "coordinator.py",
        )
        # Publicité de la Dreame Vacuum Card (non reprise) : bloc retiré, lien compris.
        t = regex_sub(
            t,
            r"\n            # Version check to ensure each user only sees dvc notification once\n"
            r"            if \(\n                frontend is not None\n.*?notification_id=f\"\{DOMAIN\}_dvc\",\n                \)\n",
            "\n",
            "coordinator.py",
        )
        return t

    edit(WORK / "coordinator.py", fn)


def patch_device() -> None:
    def fn(t: str) -> str:
        # Zones : rappel facultatif sur accusé de réception du robot. L'éditeur amont applique
        # les zones localement avant l'envoi asynchrone : relire la carte ne prouve rien ; seul
        # ce rappel (appelé par update_map_data_async uniquement sur une réponse « code 0 ») le
        # prouve. Sans rappel, comportement amont inchangé.
        t = replace_once(
            t,
            "    def set_restricted_zone(self, walls=None, zones=None, no_mops=None) -> dict[str, Any] | None:\n",
            "    def set_restricted_zone(self, walls=None, zones=None, no_mops=None, cb=None) -> dict[str, Any] | None:\n",
            "dreame/device.py",
        )
        t = replace_once(
            t,
            '        return self.update_map_data_async({"vw": payload})\n',
            '        return self.update_map_data_async({"vw": payload}, cb)\n',
            "dreame/device.py",
        )
        # Renommer une carte ou une pièce : même rappel facultatif d'accusé de réception
        # (envoi asynchrone, sans réponse à vérifier autrement).
        t = replace_once(
            t,
            '    def rename_map(self, map_id: int, map_name: str = "") -> dict[str, Any] | None:\n',
            '    def rename_map(self, map_id: int, map_name: str = "", cb=None) -> dict[str, Any] | None:\n',
            "dreame/device.py",
        )
        t = replace_once(
            t,
            '        return self.update_map_data_async({"nrism": {map_id: {"name": map_name if len(map_name) else None}}})\n',
            '        return self.update_map_data_async({"nrism": {map_id: {"name": map_name if len(map_name) else None}}}, cb)\n',
            "dreame/device.py",
        )
        t = replace_once(
            t,
            "    def set_segment_name(self, segment_id: int, segment_type: int, custom_name: str = None) -> dict[str, Any] | None:\n",
            "    def set_segment_name(\n"
            "        self, segment_id: int, segment_type: int, custom_name: str = None, cb=None\n"
            "    ) -> dict[str, Any] | None:\n",
            "dreame/device.py",
        )
        t = replace_once(
            t,
            "                if self.status.current_map:\n"
            '                    data["mapid"] = self.status.current_map.map_id\n'
            "                return self.update_map_data_async(data)\n",
            "                if self.status.current_map:\n"
            '                    data["mapid"] = self.status.current_map.map_id\n'
            "                return self.update_map_data_async(data, cb)\n",
            "dreame/device.py",
        )
        # Suppression d'une programmation du robot : la spécification MIoT donne le paramètre
        # « timer-id » (8.3) au format chaîne ; envoyé en nombre, le robot répond « code 0 » mais
        # ne supprime rien (D10 Plus : la programmation revient à la relecture suivante).
        t = replace_once(
            t,
            '                    "piid": PIID(DreameVacuumProperty.SCHEDULE_ID, self.property_mapping),\n'
            '                    "value": schedule_id,\n',
            '                    "piid": PIID(DreameVacuumProperty.SCHEDULE_ID, self.property_mapping),\n'
            '                    "value": str(schedule_id),\n',
            "dreame/device.py",
        )
        # Restauration sans réponse du robot : l'amont lit response[0] même quand response
        # vaut None (TypeError incompréhensible) ; il lève maintenant son vrai refus.
        return replace_once(
            t,
            '            raise InvalidActionException(key="map_recovery_failed", error=response[0]["code"])\n',
            '            raise InvalidActionException(\n'
            '                key="map_recovery_failed", error=response[0]["code"] if response else "no response"\n'
            "            )\n",
            "dreame/device.py",
        )

    edit(WORK / "dreame" / "device.py", fn)


def write_flow_base(upstream_src: Path) -> None:
    # Le flux amont devient une base ; notre config_flow.py l'étend (import Tasshack).
    shutil.copy2(upstream_src / "config_flow.py", WORK / "flow_base.py")

    def fn(t: str) -> str:
        # Formulaire de clé de la Dreame Vacuum Card (non reprise) : jamais affiché sans elle.
        # L'étape reste (elle crée l'entrée), sans son formulaire ni ses liens.
        return regex_sub(
            t,
            r"\n        from \.const import DVC\n\n        return self\.async_show_form\(\n"
            r"            step_id=\"dvc\",\n.*?errors=\{\},\n        \)\n",
            "\n        # Carte payante non reprise : pas de formulaire de clé.\n"
            "        return await self.async_step_dvc({})\n",
            "flow_base.py",
        )

    edit(WORK / "flow_base.py", fn)


def strip_dvc_strings(node, path=""):
    """Retire les chaînes propres à la Dreame Vacuum Card."""
    if not isinstance(node, dict):
        return node
    out = {}
    for key, value in node.items():
        sub = f"{path}.{key}"
        if key in ("dvc", "dvc_key") or sub.startswith(".entity_component.frontend_"):
            if key != "frontend_title":
                continue
        out[key] = strip_dvc_strings(value, sub)
    return out


def deep_merge(base: dict, extra: dict) -> dict:
    for key, value in extra.items():
        if isinstance(value, dict) and isinstance(base.get(key), dict):
            deep_merge(base[key], value)
        else:
            base[key] = value
    return base


def patch_translations() -> None:
    for path in (WORK / "translations").glob("*.json"):
        data = json.loads(path.read_text(encoding="utf-8"))
        data = strip_dvc_strings(data)
        text = json.dumps(data, ensure_ascii=False, indent=2).replace("Dreame Vacuum", "Dreame Control")
        data = json.loads(text)
        overlay = OVERLAY / "translations" / path.name
        if not overlay.exists():
            overlay = OVERLAY / "translations" / "en.json"
        deep_merge(data, json.loads(overlay.read_text(encoding="utf-8")))
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


def write_manifest(upstream: dict, tag: str) -> None:
    path = WORK / "manifest.json"
    current = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    manifest = {
        "domain": DOMAIN,
        "name": "Dreame Control",
        "after_dependencies": sorted(set(upstream.get("after_dependencies", [])) | OWN_AFTER_DEPENDENCIES),
        "codeowners": ["@Flybrow"],
        "config_flow": True,
        # image_upload : images de fond de la carte (control/local_map.py).
        "dependencies": sorted(set(upstream.get("dependencies", [])) | {"frontend", "http", "image_upload", "panel_custom", "websocket_api"}),
        "documentation": "https://github.com/Flybrow/ha-dreame-control",
        "iot_class": upstream.get("iot_class", "cloud_polling"),
        "issue_tracker": "https://github.com/Flybrow/ha-dreame-control/issues",
        "requirements": upstream.get("requirements", []),
        "version": current.get("version", "0.1.0"),
    }
    path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"[sync] manifest : backend amont {tag}, version {manifest['version']}")


def remove(path: Path) -> None:
    if path.exists():
        shutil.rmtree(path)


def swap() -> None:
    """Remplace l'intégration par la copie de travail (ancienne version rétablie en cas d'échec)."""
    remove(OLD)
    DEST.rename(OLD)
    try:
        WORK.rename(DEST)
    except OSError:
        OLD.rename(DEST)
        raise
    remove(OLD)


def main() -> None:
    tag = sys.argv[1] if len(sys.argv) > 1 else VERSION_FILE.read_text(encoding="utf-8").strip()
    DEST.mkdir(parents=True, exist_ok=True)
    remove(WORK)
    shutil.copytree(DEST, WORK, ignore=shutil.ignore_patterns("__pycache__"))
    try:
        with tempfile.TemporaryDirectory() as tmp:
            src = clone(tag, Path(tmp) / "upstream")
            sha = check_commit(tag, Path(tmp) / "upstream")
            upstream_manifest = copy_upstream(src)
            write_flow_base(src)
            license_text = lf((Path(tmp) / "upstream" / "LICENSE").read_bytes())
        patch_const()
        patch_camera()
        patch_init()
        patch_services()
        patch_button()
        patch_vacuum()
        patch_coordinator()
        patch_device()
        patch_translations()
        write_manifest(upstream_manifest, tag)
        # Avis de licence dans le paquet installé (HACS n'installe que ce dossier).
        # Fins de ligne LF : résultat identique quel que soit le système qui synchronise.
        for name in ("LICENSE", "THIRD_PARTY_NOTICES"):
            (WORK / name).write_bytes(lf((ROOT / name).read_bytes()))
        (WORK / "LICENSE.upstream").write_bytes(license_text)
        swap()
    finally:
        remove(WORK)
    (ROOT / "upstream" / "LICENSE").write_bytes(license_text)
    VERSION_FILE.write_text(tag + "\n", encoding="utf-8", newline="\n")
    COMMIT_FILE.write_text(sha + "\n", encoding="utf-8", newline="\n")
    print(f"[sync] OK : backend {tag} ({sha[:12]}) synchronisé")


if __name__ == "__main__":
    main()
