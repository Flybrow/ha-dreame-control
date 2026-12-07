// Règles de l'import d'une sauvegarde : ce qui est écrit dans HA et sur le robot.

import { describe, expect, it } from "vitest";
import { buildConfig, newAutomationId, newSchedule, type SimpleSchedule } from "../src/views/automations";
import {
  foreignAutomationIds,
  importablesOf,
  isOtherRobot,
  keepSuction,
  planImport,
  signature,
  zonesBlocked,
  zonesFloor,
  type ExistingAutomation,
} from "../src/views/backup-rules";

// Cas réel : carte en direct 17, étage enregistré 3 ; le robot ne connaît que l'étage 3.
const live = { mapId: 17, floorId: 3 };
const floors = [3];
const robot = { entry_id: "e1", name: "Robot" };
const targets = { vacuum: "vacuum.robot" };

const schedule = (over: Partial<SimpleSchedule> = {}): SimpleSchedule => ({ ...newSchedule(), time: "10:00", ...over });
const config = (s: SimpleSchedule, id: string) => buildConfig(s, targets, id, "R");

describe("isOtherRobot", () => {
  it("identifiant d'origine : comparaison exacte", () => {
    expect(isOtherRobot({ entry_id: "e1", device: "Autre nom" }, robot)).toBe(false);
    expect(isOtherRobot({ entry_id: "e2", device: "Robot" }, robot)).toBe(true);
  });

  it("ancien fichier sans identifiant : autre nom = autre robot", () => {
    expect(isOtherRobot({ device: "Robot" }, robot)).toBe(false);
    expect(isOtherRobot({ device: "Robot étage" }, robot)).toBe(true);
  });
});

describe("zonesFloor / zonesBlocked", () => {
  it("étage du fichier = étage affiché : annoncé tel quel, non bloqué", () => {
    expect(zonesFloor(3, live, floors)).toBe(3);
    expect(zonesBlocked({ entry_id: "e1", device: "Robot", map_id: 3 }, robot, live, floors)).toBeUndefined();
  });

  it("fichier de la v1.0.0 (carte en direct, inconnue comme étage) : rapporté à l'étage affiché", () => {
    expect(zonesFloor(17, live, floors)).toBe(3);
    expect(zonesBlocked({ entry_id: "e1", device: "Robot", map_id: 17 }, robot, live, floors)).toBeUndefined();
  });

  it("autre étage connu : annoncé tel quel (le serveur refuse) et bloqué", () => {
    expect(zonesFloor(5, live, [3, 5])).toBe(5);
    expect(zonesBlocked({ entry_id: "e1", device: "Robot", map_id: 5 }, robot, live, [3, 5])).toBe("import_zones_other_map");
  });

  it("jamais l'étage affiché à la place de celui du fichier quand ce dernier est un vrai étage", () => {
    // Autre étage dont l'identifiant vaut justement la carte en direct affichée.
    expect(zonesFloor(17, live, [3, 17])).toBe(17);
    expect(zonesBlocked({ entry_id: "e1", device: "Robot", map_id: 17 }, robot, live, [3, 17])).toBe("import_zones_other_map");
  });

  it("carte pas encore chargée : l'étage du fichier, que le serveur vérifie", () => {
    expect(zonesFloor(3, undefined, floors)).toBe(3);
  });

  it("ancienne sauvegarde sans étage (confirmée par l'utilisateur) : étage affiché", () => {
    expect(zonesFloor(null, live, floors)).toBe(3);
    expect(zonesFloor(undefined, undefined, floors)).toBeUndefined();
  });

  it("autre robot, y compris un ancien fichier sans identifiant : zones et historique bloqués", () => {
    expect(zonesBlocked({ entry_id: "e2", device: "Robot", map_id: 3 }, robot, live, floors)).toBe("import_zones_other_robot");
    expect(zonesBlocked({ device: "Robot étage", map_id: 3 }, robot, live, floors)).toBe("import_zones_other_robot");
  });
});

describe("keepSuction", () => {
  it("garde une puissance connue du robot, écarte une inconnue", () => {
    expect(keepSuction("turbo", ["quiet", "turbo"])).toBe("turbo");
    expect(keepSuction("max_plus", ["quiet", "turbo"])).toBeNull();
  });

  it("options inconnues (robot hors ligne) : rien n'est effacé", () => {
    expect(keepSuction("turbo", [])).toBe("turbo");
    expect(keepSuction(null, [])).toBeNull();
  });
});

describe("importablesOf", () => {
  it("ne garde que les programmations relisibles à identifiant sûr", () => {
    const ok = config(schedule(), "dreame_control_a");
    const bad = { ...config(schedule(), "x"), id: "../../services/x" };
    expect(importablesOf([ok, bad, null, 42, { id: "y" }]).map((i) => i.id)).toEqual(["dreame_control_a"]);
  });
});

describe("planImport", () => {
  const rooms = schedule({ mode: "rooms", rooms: [1, 2], mapId: 3 });
  const full = schedule({ time: "08:00" });
  let n = 0;
  const base = { suctions: [] as string[], live, knownFloors: floors, newId: () => `dreame_control_new${n++}` };

  it("autre robot : seuls les nettoyages complets, avec un nouvel identifiant", () => {
    const steps = planImport(
      [
        { id: "a", schedule: rooms },
        { id: "b", schedule: schedule({ mode: "zone", zones: [[0, 0, 1, 1]], mapId: 3 }) },
        { id: "c", schedule: full },
      ],
      { ...base, otherRobot: true, existing: [] },
    );
    expect(steps.map((s) => (s.action === "skip" ? s.reason : "save"))).toEqual(["other_robot_rooms", "other_robot_rooms", "save"]);
    const saved = steps[2] as Extract<(typeof steps)[number], { action: "save" }>;
    expect(saved.id).not.toBe("c");
    expect(saved.schedule.mapId).toBeNull();
  });

  it("autre robot : déjà présent à l'identique = doublon", () => {
    const existing: ExistingAutomation[] = [{ id: "z", simple: { ...full, mapId: null } }];
    const steps = planImport([{ id: "c", schedule: full }], { ...base, otherRobot: true, existing });
    expect(steps[0]).toEqual({ action: "skip", reason: "duplicate" });
  });

  it("même robot : même identifiant, fusion avec l'existante", () => {
    const current: ExistingAutomation = { id: "a", simple: rooms, config: config(rooms, "a") };
    const steps = planImport([{ id: "a", schedule: rooms }], { ...base, otherRobot: false, existing: [current] });
    expect(steps[0]).toMatchObject({ action: "save", id: "a", current });
  });

  it("même robot : identifiant disparu de HA mais programmation recréée à l'identique = doublon", () => {
    const existing: ExistingAutomation[] = [{ id: "recree", simple: rooms }];
    const steps = planImport([{ id: "a", schedule: rooms }], { ...base, otherRobot: false, existing });
    expect(steps[0]).toEqual({ action: "skip", reason: "duplicate" });
  });

  it("même robot : automatisation devenue « avancée » non touchée", () => {
    const steps = planImport([{ id: "a", schedule: rooms }], { ...base, otherRobot: false, existing: [{ id: "a", config: {} }] });
    expect(steps[0]).toEqual({ action: "skip", reason: "advanced" });
  });

  it("même robot : étage de la v1.0.0 corrigé, puissance inconnue écartée", () => {
    const old = schedule({ mode: "rooms", rooms: [1], mapId: 17, suction: "max_plus" });
    const [step] = planImport([{ id: "a", schedule: old }], { ...base, suctions: ["quiet"], otherRobot: false, existing: [] });
    expect(step).toMatchObject({ action: "save", schedule: { mapId: 3, suction: null } });
  });

  it("deux programmations identiques dans le fichier : la seconde est un doublon", () => {
    const steps = planImport(
      [
        { id: "a", schedule: full },
        { id: "b", schedule: full },
      ],
      { ...base, otherRobot: false, existing: [] },
    );
    expect(steps.map((s) => s.action)).toEqual(["save", "skip"]);
  });
});

describe("signature", () => {
  it("ignore les secondes de l'heure", () => {
    expect(signature(schedule({ time: "10:00:30" }))).toBe(signature(schedule({ time: "10:00" })));
  });

  it("puissance, passages, présence ou « pas deux fois » différents : pas un doublon", () => {
    const base = signature(schedule({}));
    expect(signature(schedule({ suction: "turbo" }))).not.toBe(signature(schedule({ suction: "quiet" })));
    expect(signature(schedule({ mode: "rooms", rooms: [1], repeats: 2 }))).not.toBe(signature(schedule({ mode: "rooms", rooms: [1], repeats: 1 })));
    expect(signature(schedule({ presence: "skip" }))).not.toBe(base);
    expect(signature(schedule({ presence: "wait", waitHours: 4 }))).not.toBe(signature(schedule({ presence: "wait", waitHours: 2 })));
    expect(signature(schedule({ notToday: true }))).not.toBe(base);
    // Le nom ne compte pas : même programmation renommée = doublon.
    expect(signature(schedule({ name: "Autre" }))).toBe(base);
  });
});

describe("newAutomationId", () => {
  it("deux identifiants créés d'affilée sont distincts (import de plusieurs programmations)", () => {
    const ids = new Set(Array.from({ length: 50 }, () => newAutomationId()));
    expect(ids.size).toBe(50);
  });
});

describe("même robot reconnu après réinstallation (identifiant stable)", () => {
  it("robot_id prioritaire sur entry_id : réinstallé = même robot", () => {
    const current = { robot_id: "abcd1234abcd1234", entry_id: "nouvel_entry", name: "Robot" };
    expect(isOtherRobot({ robot_id: "abcd1234abcd1234", entry_id: "ancien_entry", device: "Robot" }, current)).toBe(false);
    expect(isOtherRobot({ robot_id: "ffff0000ffff0000", entry_id: "nouvel_entry", device: "Robot" }, current)).toBe(true);
  });

  it("sans robot_id d'un côté : retour à entry_id puis au nom", () => {
    expect(isOtherRobot({ entry_id: "e1", device: "X" }, { robot_id: "abcd", entry_id: "e1", name: "Robot" })).toBe(false);
    expect(isOtherRobot({ robot_id: "abcd", device: "Robot" }, { entry_id: "e1", name: "Robot" })).toBe(false);
  });
});

describe("import : automatisation de HA hors de la liste du robot", () => {
  let n = 0;
  const base = { otherRobot: false, existing: [] as ExistingAutomation[], suctions: [] as string[], live, knownFloors: floors, newId: () => `dreame_control_x${n++}` };

  it("identifiant présent dans HA mais pas pour ce robot : jamais écrasé", () => {
    const foreign = foreignAutomationIds(
      { "automation.a": { attributes: { id: "a" } }, "automation.b": { attributes: { id: "b" } }, "light.x": { attributes: { id: "c" } } },
      [{ id: "b" }],
    );
    expect([...foreign]).toEqual(["a"]);
    const steps = planImport([{ id: "a", schedule: schedule() }], { ...base, foreignIds: foreign });
    expect(steps).toEqual([{ action: "skip", reason: "foreign" }]);
  });

  it("identifiant inconnu de HA : recréé normalement", () => {
    const steps = planImport([{ id: "z", schedule: schedule() }], { ...base, foreignIds: new Set(["a"]) });
    expect(steps[0].action).toBe("save");
  });
});

describe("importablesOf : fichier malformé", () => {
  it("formes inattendues ignorées sans planter", () => {
    const good = config(schedule(), "ok");
    const items = importablesOf([
      good,
      { ...good, id: "cond_null", conditions: [null] },
      { ...good, id: "cond_obj", conditions: "pas une liste" },
      null,
      42,
    ]);
    expect(items.map((i) => i.id)).toEqual(["ok"]);
  });
});
