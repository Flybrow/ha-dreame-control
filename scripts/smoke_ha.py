"""Contrôle après déploiement d'un Home Assistant réel — sans rien modifier.

N'exécute aucune action ni aucune écriture. Seule interaction avec le robot : s'abonner à
la carte en direct (comme l'interface) déclenche une demande de carte au robot, sans
changer son état.

    HA_URL=https://ha.local:8123 HA_TOKEN=<jeton longue durée> python scripts/smoke_ha.py

Certificat vérifié par défaut ; HA_INSECURE=1 pour un certificat auto-signé (réseau local).

Vérifie, pour chaque robot :
- la liste des appareils et la réception d'une carte en direct ;
- que l'étage de la carte (saved_map_id) correspond à l'attribut selected_map_id ;
- que chaque programmation Dreame Control (condition « dc:map ») est évaluable,
  et indique si elle partirait sur la carte sélectionnée ;
- que la dernière exécution enregistrée (trace) de chaque programmation n'a pas échoué ;
- l'absence d'erreurs Dreame Control dans le journal (par module, source ou message,
  y compris les erreurs des automatisations Dreame Control).
Code de sortie 1 si un problème est trouvé.
"""

from __future__ import annotations

import asyncio
import json
import os
import sys

import aiohttp


class Client:
    def __init__(self, ws: aiohttp.ClientWebSocketResponse) -> None:
        self._ws = ws
        self._id = 0

    async def call(self, msg: dict) -> dict:
        self._id += 1
        await self._ws.send_json({**msg, "id": self._id})
        while True:
            reply = await asyncio.wait_for(self._ws.receive_json(), 30)
            if reply.get("id") == self._id and reply.get("type") == "result":
                return reply

    async def first_event(self, msg: dict) -> dict:
        """Abonnement : renvoie le premier événement, puis se désabonne."""
        self._id += 1
        sub = self._id
        await self._ws.send_json({**msg, "id": sub})
        while True:
            reply = await asyncio.wait_for(self._ws.receive_json(), 30)
            if reply.get("id") == sub and reply.get("type") == "result" and not reply.get("success"):
                raise RuntimeError(reply.get("error"))
            if reply.get("id") == sub and reply.get("type") == "event":
                await self.call({"type": "unsubscribe_events", "subscription": sub})
                return reply["event"]


async def run(url: str, token: str) -> list[str]:
    problems: list[str] = []
    ssl = False if os.environ.get("HA_INSECURE") == "1" else None
    async with aiohttp.ClientSession() as session, session.ws_connect(
        url.replace("http", "ws", 1) + "/api/websocket", ssl=ssl, max_msg_size=0
    ) as ws:
        await ws.receive_json()
        await ws.send_json({"type": "auth", "access_token": token})
        if (await ws.receive_json()).get("type") != "auth_ok":
            return ["authentification refusée"]
        ha = Client(ws)

        devices = (await ha.call({"type": "dreame_control/devices"})).get("result") or []
        if not devices:
            problems.append("aucun appareil Dreame Control chargé")
        states = {s["entity_id"]: s for s in (await ha.call({"type": "get_states"}))["result"]}

        for device in devices:
            name = device["name"]
            vacuum = next(iter(device["entities"].get("vacuum", {}).values()), None)
            selected = (states.get(vacuum) or {}).get("attributes", {}).get("selected_map_id") if vacuum else None
            if selected is None:
                problems.append(f"{name} : aspirateur sans selected_map_id (étage non vérifiable)")
            try:
                event = await ha.first_event({"type": "dreame_control/map/subscribe", "entry_id": device["entry_id"]})
                live = event.get("map") or {}
                floor = live.get("saved_map_id") or live.get("map_id")
                print(f"{name} : carte reçue (en direct {live.get('map_id')}, étage {floor}, sélectionnée {selected})")
                if selected is not None and floor != selected:
                    problems.append(f"{name} : l'étage de la carte ({floor}) ≠ selected_map_id ({selected})")
            except Exception as err:  # noqa: BLE001 - signalé comme problème
                problems.append(f"{name} : carte non reçue ({err})")

        # Programmations Dreame Control : condition d'étage évaluée par HA lui-même.
        schedules: list[str] = []
        for entity_id in [e for e in states if e.startswith("automation.")]:
            config = ((await ha.call({"type": "automation/config", "entity_id": entity_id})).get("result") or {}).get("config") or {}
            conditions = config.get("conditions") or config.get("condition") or []
            for cond in conditions if isinstance(conditions, list) else [conditions]:
                if isinstance(cond, dict) and cond.get("alias") == "dc:map":
                    schedules.append(entity_id)
                    problems.extend(await last_run_problems(ha, entity_id, config, states))
                    try:
                        event = await ha.first_event({"type": "render_template", "template": cond["value_template"], "report_errors": True})
                        if "error" in event or "result" not in event:
                            problems.append(f"{entity_id} : condition d'étage en erreur ({event.get('error')})")
                        else:
                            print(f"{config.get('alias', entity_id)} : condition d'étage = {event.get('result')}")
                    except Exception as err:  # noqa: BLE001
                        problems.append(f"{entity_id} : condition d'étage non évaluable ({err})")

        logs = (await ha.call({"type": "system_log/list"})).get("result") or []
        loggers = {f"homeassistant.components.automation.{e.split('.', 1)[1]}" for e in schedules}
        for entry in logs:
            if entry.get("level") in ("ERROR", "CRITICAL", "WARNING") and is_ours(entry, loggers):
                problems.append(f"journal {entry['level']} ({entry.get('name')}) : {json.dumps(entry.get('message'), ensure_ascii=False)[:200]}")
    return problems


def is_ours(entry: dict, loggers: set[str]) -> bool:
    """Entrée du journal qui concerne Dreame Control : module, source, message, ou automatisation programmée."""
    message = entry.get("message")
    text = " ".join(message) if isinstance(message, list) else str(message or "")
    where = f"{entry.get('name')} {entry.get('source')}".lower()
    return "dreame" in where or "dreame" in text.lower() or entry.get("name") in loggers


async def last_run_problems(ha: Client, entity_id: str, config: dict, states: dict) -> list[str]:
    """Dernière exécution d'une programmation (trace HA, lecture seule) : signalée si elle a échoué."""
    last = (states.get(entity_id) or {}).get("attributes", {}).get("last_triggered")
    print(f"{config.get('alias', entity_id)} : dernier déclenchement {last or 'jamais'}")
    if not config.get("id"):
        return []
    reply = await ha.call({"type": "trace/list", "domain": "automation", "item_id": config["id"]})
    traces = (reply.get("result") or []) if reply.get("success") else []
    if not traces:
        return []
    latest = max(traces, key=lambda t: (t.get("timestamp") or {}).get("start") or "")
    if latest.get("error") or latest.get("script_execution") == "error":
        return [f"{entity_id} : dernière exécution en échec ({latest.get('error') or latest.get('script_execution')})"]
    return []


def main() -> None:
    url, token = os.environ.get("HA_URL"), os.environ.get("HA_TOKEN")
    if not url or not token:
        sys.exit("HA_URL et HA_TOKEN sont requis.")
    print("Lecture seule ; l'abonnement à la carte demande une carte au robot (sans changer son état).")
    problems = asyncio.run(run(url.rstrip("/"), token))
    print("\n" + ("\n".join(f"PROBLÈME : {p}" for p in problems) if problems else "Aucun problème détecté."))
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
