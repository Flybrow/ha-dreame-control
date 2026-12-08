// Détails d'un nettoyage tirés du journal de bord de HA : qui l'a lancé, qui l'a arrêté,
// erreurs, pauses. Événements calqués sur un vrai robot (horloge du robot décalée de HA
// de quelques secondes, départs avortés, pause puis retour à la base).

import { describe, expect, it } from "vitest";
import type { HistoryEntry } from "../src/views/history-data";
import { historyDetails, type LogEvent } from "../src/views/history-details";

const V = "vacuum.robot";
const ERR = "sensor.robot_error";
const O = { vacuumId: V, errorId: ERR, deviceIds: ["dev-robot"] };
const entry = (timestamp: number, minutes: number, completed: boolean): HistoryEntry => ({
  index: 0,
  timestamp,
  duration: `${minutes} min`,
  area: `${minutes} m²`,
  status: "Cleaning",
  completed,
});
const ev = (when: number, state: string, extra: Partial<LogEvent> = {}, entity_id = V): LogEvent => ({ when, state, entity_id, ...extra });
const user = (id: string, service: string, domain = "vacuum") => ({
  context_user_id: id,
  context_domain: domain,
  context_service: service,
  context_event_type: "call_service",
});

describe("historyDetails", () => {
  it("lancé et arrêté par une personne (retour à la base demandé)", () => {
    const events = [ev(1000, "cleaning", user("u1", "start")), ev(1027, "returning", user("u1", "return_to_base")), ev(1050, "docked")];
    const [d] = historyDetails([entry(1006, 0, false)], events, O);
    expect(d.started).toEqual({ kind: "user", userId: "u1" });
    expect(d.stopped).toEqual({ kind: "user", userId: "u1" });
  });

  it("erreur pendant le nettoyage, puis retour du robot lui-même ; départ avorté juste avant ignoré", () => {
    const events = [
      // Départ avorté (6 s) avant le vrai lancement noté par le robot.
      ev(951, "cleaning"),
      ev(957, "returning"),
      ev(978, "error"),
      ev(978, "drop", {}, ERR),
      ev(983, "no_error", {}, ERR),
      ev(1001, "cleaning"),
      ev(1250, "error"),
      ev(1250, "brush", {}, ERR),
      ev(1526, "returning"),
      ev(1526, "no_error", {}, ERR),
    ];
    // Actions lues (administrateur) : aucune sur ce robot → hors de HA.
    const [d] = historyDetails([entry(1000, 3, false)], events, { ...O, calls: [] });
    expect(d.started).toEqual({ kind: "robot" });
    expect(d.errors).toEqual(["brush"]);
    expect(d.stopped).toEqual({ kind: "robot" });
    expect(d.unresolved).toEqual([1001, 1526]);
    // Actions non lues : origine inconnue, jamais attribuée au robot à tort.
    const [unknown] = historyDetails([entry(1000, 3, false)], events, O);
    expect(unknown.started).toBeUndefined();
    expect(unknown.stopped).toBeUndefined();
    expect(unknown.errors).toEqual(["brush"]);
  });

  it("départ signalé après coup sans contexte : l'action appelée juste avant sur ce robot donne l'origine", () => {
    // Cas réel : automatisation à 11:00:00, robot « cleaning » 6,7 s plus tard sans contexte.
    const events = [ev(1006.7, "cleaning"), ev(3440, "returning")];
    const automation = { context_event_type: "automation_triggered", context_domain: "automation", context_name: "Nettoyage quotidien" };
    const calls: LogEvent[] = [
      { when: 1000.1, entity_id: "", state: "", domain: "select", service: "select_option", service_data: { entity_id: ["select.robot_suction"] }, ...automation },
      // Autre robot encore présent : écarté même s'il est le plus proche.
      { when: 1000.14, entity_id: "", state: "", domain: "vacuum", service: "start", service_data: { entity_id: ["vacuum.autre"] }, ...automation, context_name: "Autre robot" },
      { when: 1000.13, entity_id: "", state: "", domain: "vacuum", service: "start", service_data: { entity_id: ["vacuum.robot"] }, ...automation },
      // Trop ancienne pour être l'origine.
      { when: 800, entity_id: "", state: "", domain: "vacuum", service: "start", service_data: { entity_id: "vacuum.robot" }, context_user_id: "u9" },
    ];
    const [d] = historyDetails([entry(1006, 40, true)], events, { ...O, calls, others: new Set(["vacuum.autre"]) });
    expect(d.started).toEqual({ kind: "automation", name: "Nettoyage quotidien" });
  });

  it("action enregistrée sous l'ancien nom du robot (entité renommée depuis) : retenue", () => {
    // Cas réel : « vacuum.robot_2 » avant la migration ; le journal des états, lui, est renommé.
    const events = [ev(1001, "cleaning"), ev(1090, "idle"), ev(1094, "returning")];
    const calls: LogEvent[] = [
      { when: 993, entity_id: "", state: "", domain: "dreame_control", service: "vacuum_clean_segment", service_data: { entity_id: "vacuum.robot_2", segments: [2] }, context_user_id: "u1" },
      { when: 1088, entity_id: "", state: "", domain: "vacuum", service: "stop", service_data: { entity_id: "vacuum.robot_2" }, context_user_id: "u1" },
    ];
    const [d] = historyDetails([entry(1000, 1, false)], events, { ...O, calls, others: new Set(["vacuum.autre"]) });
    expect(d.started).toEqual({ kind: "user", userId: "u1" });
    expect(d.stopped).toEqual({ kind: "user", userId: "u1" });
  });

  it("lancé par un script d'une personne ; une pause reprise n'est pas l'arrêt ; fenêtre bornée par le nettoyage suivant", () => {
    const events = [
      ev(968, "cleaning", user("u2", "aspiration_cuisine", "script")),
      ev(1125, "paused"),
      ev(1149, "cleaning"),
      ev(1153, "error"),
      ev(1153, "restricted", {}, ERR),
      ev(1168, "cleaning"),
      ev(1168, "no_error", {}, ERR),
      ev(1320, "returning"),
      // Nettoyage suivant, noté 5 s plus tard par le robot.
      ev(1332, "cleaning", user("u1", "start")),
      ev(2590, "returning"),
    ];
    const [next, d] = historyDetails([entry(1337, 21, true), entry(1000, 4, false)], events, O);
    expect(d.started).toEqual({ kind: "user", userId: "u2", script: "aspiration_cuisine" });
    expect(d.pauses).toBe(1);
    expect(d.errors).toEqual(["restricted"]);
    expect(d.stopped).toBeUndefined();
    expect(d.unresolved).toEqual([1320]);
    expect(next.started).toEqual({ kind: "user", userId: "u1" });
    expect(next.stopped).toBeUndefined();
  });

  it("pause juste avant le retour : c'est la pause qui porte l'ordre", () => {
    const events = [ev(1000, "cleaning"), ev(1080, "paused", user("u3", "pause")), ev(1082, "returning"), ev(1180, "docked")];
    const [d] = historyDetails([entry(1003, 1, false)], events, O);
    expect(d.stopped).toEqual({ kind: "user", userId: "u3" });
  });

  it("lancé par une automatisation ; nettoyage terminé : pas d'« arrêté par »", () => {
    const events = [
      ev(1000, "cleaning", { context_event_type: "automation_triggered", context_name: "Nettoyage quotidien", context_entity_id: "automation.quotidien" }),
      ev(3400, "returning"),
    ];
    const [d] = historyDetails([entry(1005, 40, true)], events, O);
    expect(d.started).toEqual({ kind: "automation", name: "Nettoyage quotidien" });
    expect(d.stopped).toBeUndefined();
  });

  it("rien dans le journal (au-delà de la conservation de l'enregistreur) : aucun détail", () => {
    const [d] = historyDetails([entry(1000, 40, false)], [ev(9000, "cleaning")], O);
    expect(d).toEqual({ errors: [], pauses: 0, unresolved: [] });
  });

  it("script lancé par un bouton (script.turn_on) : « un script », pas « turn_on »", () => {
    const events = [ev(1000, "cleaning", user("u1", "turn_on", "script")), ev(3400, "returning")];
    expect(historyDetails([entry(1002, 40, true)], events, O)[0].started).toEqual({ kind: "user", userId: "u1" });
    const noUser = [ev(1000, "cleaning", { context_domain: "script", context_service: "toggle", context_event_type: "call_service" }), ev(3400, "returning")];
    expect(historyDetails([entry(1002, 40, true)], noUser, O)[0].started).toEqual({ kind: "script" });
  });

  it("ordre passé par HA sans personne ni automatisation (HomeKit, Matter…) : via HA, pas hors de HA", () => {
    const events = [ev(1000, "cleaning", { context_domain: "vacuum", context_service: "start", context_event_type: "call_service" }), ev(3400, "returning")];
    expect(historyDetails([entry(1002, 40, true)], events, O)[0].started).toEqual({ kind: "ha" });
    // Action trouvée mais sans contexte : elle prouve que l'ordre est passé par HA.
    const late = [ev(1007, "cleaning"), ev(3400, "returning")];
    const calls: LogEvent[] = [{ when: 1000, entity_id: "", state: "", domain: "vacuum", service: "start", service_data: { entity_id: "vacuum.robot" } }];
    expect(historyDetails([entry(1006, 40, true)], late, { ...O, calls })[0].started).toEqual({ kind: "ha" });
  });

  it("action ciblée par appareil : retenue ; par pièce (cible incertaine) : origine inconnue, pas « hors de HA »", () => {
    const late = [ev(1007, "cleaning"), ev(3400, "returning")];
    const byDevice: LogEvent[] = [{ when: 1000, entity_id: "", state: "", domain: "vacuum", service: "start", service_data: { device_id: ["dev-robot"] }, context_user_id: "u4" }];
    expect(historyDetails([entry(1006, 40, true)], late, { ...O, calls: byDevice })[0].started).toEqual({ kind: "user", userId: "u4" });
    const byArea: LogEvent[] = [{ when: 1000, entity_id: "", state: "", domain: "vacuum", service: "start", service_data: { area_id: "salon" }, context_user_id: "u4" }];
    expect(historyDetails([entry(1006, 40, true)], late, { ...O, calls: byArea })[0].started).toBeUndefined();
    // Autre appareil : écarté, donc aucune action sur ce robot → hors de HA.
    const otherDevice: LogEvent[] = [{ when: 1000, entity_id: "", state: "", domain: "vacuum", service: "start", service_data: { device_id: "dev-autre" }, context_user_id: "u4" }];
    expect(historyDetails([entry(1006, 40, true)], late, { ...O, calls: otherDevice })[0].started).toEqual({ kind: "robot" });
  });

  it("départ avorté avec contexte juste avant le vrai départ sans contexte : pas pris pour le lancement", () => {
    const events = [
      ev(950, "cleaning", user("u1", "start")),
      ev(955, "returning", user("u1", "return_to_base")),
      ev(1001, "cleaning"),
      ev(1300, "brush", {}, ERR),
      ev(1500, "returning"),
    ];
    const [d] = historyDetails([entry(1000, 5, false)], events, { ...O, calls: [] });
    expect(d.started).toEqual({ kind: "robot" });
    expect(d.errors).toEqual(["brush"]);
    expect(d.stopped).toEqual({ kind: "robot" });
  });
});
