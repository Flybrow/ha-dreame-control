// Programmations : génération, relecture et fusion des automatisations HA.
// Ces fonctions écrivent de vraies automatisations : un aller-retour faux casse
// les programmations des utilisateurs sans aucun message.

import { describe, expect, it } from "vitest";
import { buildConfig, hasLegacyFloor, isSafeId, knownFloorsOf, resavedConfig, mergeConfig, newSchedule, parseConfig, scheduleFloor, timeoutHours, type SimpleSchedule } from "../src/views/automations";

const targets = { vacuum: "vacuum.robot", suction: "select.robot_suction_level", history: "sensor.robot_cleaning_history" };

const rooms = (mapId: number | null): SimpleSchedule => ({
  ...newSchedule(),
  name: "Cuisine",
  time: "10:30",
  days: [0, 2, 4],
  mode: "rooms",
  rooms: [1, 2],
  repeats: 2,
  mapId,
});

const conditionsOf = (config: Record<string, any>) => (config.conditions ?? []) as Array<Record<string, any>>;

describe("condition d'étage (dc:map)", () => {
  it("compare l'attribut selected_map_id à l'étage enregistré", () => {
    const config = buildConfig(rooms(3), targets, "dreame_control_x", "Robot");
    const map = conditionsOf(config).find((c) => c.alias === "dc:map");
    expect(map).toBeDefined();
    // Évaluée telle quelle par HA : vraie quand selected_map_id vaut 3 (vérifié sur un vrai robot).
    expect(map!.value_template).toBe("{{ state_attr('vacuum.robot', 'selected_map_id') | int(-1) == 3 }}");
  });

  it("absente pour un nettoyage complet ou sans étage connu", () => {
    expect(conditionsOf(buildConfig({ ...rooms(3), mode: "all", rooms: [] }, targets, "a", "R")).some((c) => c.alias === "dc:map")).toBe(false);
    expect(conditionsOf(buildConfig(rooms(null), targets, "a", "R")).some((c) => c.alias === "dc:map")).toBe(false);
  });
});

describe("aller-retour buildConfig → parseConfig", () => {
  const cases: Array<[string, SimpleSchedule]> = [
    ["pièces sur l'étage 3", rooms(3)],
    ["zones", { ...rooms(5), mode: "zone", rooms: [], zones: [[0, 0, 1000, 1000]] }],
    ["complet, tous les jours", { ...newSchedule(), time: "08:00", days: [0, 1, 2, 3, 4, 5, 6] }],
    ["attendre que la maison soit vide 3 h", { ...rooms(3), presence: "wait", waitHours: 3 }],
    ["absent + pas deux fois par jour", { ...rooms(3), presence: "skip", notToday: true }],
  ];
  for (const [name, schedule] of cases) {
    it(name, () => {
      const parsed = parseConfig(buildConfig(schedule, targets, "dreame_control_x", "Robot"));
      expect(parsed).toBeDefined();
      for (const key of ["time", "days", "mode", "rooms", "zones", "repeats", "presence", "notToday", "mapId"] as const) {
        expect(parsed![key], key).toEqual(schedule[key]);
      }
      if (schedule.presence === "wait") expect(parsed!.waitHours).toBe(schedule.waitHours);
    });
  }
});

describe("mergeConfig garde ce qui a été ajouté dans HA", () => {
  it("clés ajoutées à l'action de nettoyage conservées, champs de l'éditeur mis à jour", () => {
    const original = buildConfig(rooms(3), targets, "id1", "R") as Record<string, any>;
    const clean = original.actions.find((a: any) => a.alias === "dc:clean");
    clean.data = { ...clean.data, suction_level: 3 };
    original.description = "Ma description";
    const built = buildConfig({ ...rooms(3), rooms: [4] }, targets, "id1", "R");
    const merged = mergeConfig(original, built);
    const mergedClean = merged.actions.find((a: any) => a.alias === "dc:clean");
    expect(mergedClean.data.segments).toEqual([4]);
    expect(mergedClean.data.suction_level).toBe(3);
    expect(merged.description).toBe("Ma description");
  });

  it("la condition d'étage suit toujours le dernier enregistrement", () => {
    const original = buildConfig(rooms(17), targets, "id1", "R");
    const merged = mergeConfig(original, buildConfig(rooms(3), targets, "id1", "R"));
    const map = conditionsOf(merged).find((c) => c.alias === "dc:map");
    expect(map!.value_template).toContain("== 3");
  });
});

describe("timeoutHours", () => {
  it("lit les formats de HA", () => {
    expect(timeoutHours("02:00:00")).toBe(2);
    expect(timeoutHours(7200)).toBe(2);
    expect(timeoutHours({ hours: 3 })).toBe(3);
    expect(timeoutHours({ days: 1 })).toBe(24);
  });

  it("une durée non représentable rend la programmation « avancée »", () => {
    expect(timeoutHours("01:30:00")).toBeUndefined();
    expect(timeoutHours(5400)).toBeUndefined();
    // Attente sans limite : ne pas la remplacer par 2 h au réenregistrement.
    expect(timeoutHours(null)).toBeUndefined();
  });

  it("une attente sans délai n'est pas modifiable dans l'éditeur simple", () => {
    const config = buildConfig({ ...rooms(3), presence: "wait" }, targets, "id1", "R") as Record<string, any>;
    delete config.actions.find((a: any) => a.alias === "dc:wait_away").timeout;
    expect(parseConfig(config)).toBeUndefined();
  });
});

describe("isSafeId", () => {
  it("n'accepte que des identifiants sûrs dans une URL", () => {
    expect(isSafeId("dreame_control_abc123")).toBe(true);
    expect(isSafeId("1733512345678")).toBe(true);
    expect(isSafeId("../../services/x")).toBe(false);
    expect(isSafeId("A B")).toBe(false);
    expect(isSafeId(42)).toBe(false);
  });
});

describe("programmations v1.0.0 (identifiant de la carte en direct)", () => {
  // Cas réel : carte en direct 17, étage (carte enregistrée) 3 ; le robot ne connaît que l'étage 3.
  const live = { mapId: 17, floorId: 3 };
  const floors = [3];

  it("une valeur égale à la carte en direct, inconnue comme étage, désigne l'étage affiché", () => {
    expect(scheduleFloor(17, live, floors)).toBe(3);
    expect(hasLegacyFloor(rooms(17), live, floors)).toBe(true);
  });

  it("jamais de confusion : un vrai étage n'est pas réinterprété, même s'il vaut la carte en direct", () => {
    // Autre étage dont l'identifiant enregistré vaut justement 17 : ce n'est pas une ancienne valeur.
    expect(scheduleFloor(17, live, [3, 17])).toBe(17);
    expect(hasLegacyFloor(rooms(17), live, [3, 17])).toBe(false);
    // Sans liste des étages connus : on ne devine rien.
    expect(scheduleFloor(17, live)).toBe(17);
    expect(scheduleFloor(17, live, [])).toBe(17);
  });

  it("un vrai étage n'est jamais modifié", () => {
    expect(scheduleFloor(3, live, floors)).toBe(3);
    expect(scheduleFloor(5, live, floors)).toBe(5);
    expect(hasLegacyFloor(rooms(3), live, floors)).toBe(false);
    expect(hasLegacyFloor({ ...rooms(17), mode: "all" }, live, floors)).toBe(false);
    expect(scheduleFloor(3, { mapId: 3, floorId: 3 }, floors)).toBe(3);
    expect(scheduleFloor(null, live, floors)).toBeNull();
  });

  it("au réenregistrement : seule la condition d'étage change, le reste est conservé", () => {
    const original = buildConfig(rooms(17), targets, "id1", "R") as Record<string, any>;
    original.description = "Modifiée dans HA";
    original.mode = "restart";
    const parsed = parseConfig(original)!;
    const saved = mergeConfig(original, buildConfig({ ...parsed, mapId: scheduleFloor(parsed.mapId, live, floors) }, targets, "id1", "R"));
    const map = conditionsOf(saved).find((c) => c.alias === "dc:map");
    expect(map!.value_template).toContain("== 3");
    expect(saved.description).toBe("Modifiée dans HA");
    expect(saved.mode).toBe("restart");
    expect(parseConfig(saved)!.rooms).toEqual([1, 2]);
  });
});

describe("knownFloorsOf", () => {
  it("lit les identifiants d'étage de l'attribut maps", () => {
    expect(knownFloorsOf({ attributes: { maps: [{ id: 3 }, { id: "7" }, {}] } })).toEqual([3, 7]);
    expect(knownFloorsOf(undefined)).toEqual([]);
  });
});

describe("resavedConfig (bouton « Réenregistrer », action explicite)", () => {
  const live = { mapId: 17, floorId: 3 };

  it("corrige l'étage d'une programmation v1.0.0 et garde le reste", () => {
    const original = buildConfig(rooms(17), targets, "id1", "Cuisine") as Record<string, any>;
    original.description = "Modifiée dans HA";
    const config = resavedConfig(original, parseConfig(original)!, targets, "id1", "Cuisine", live, [3]);
    expect(conditionsOf(config).find((c) => c.alias === "dc:map")!.value_template).toContain("== 3");
    expect(config.description).toBe("Modifiée dans HA");
    expect(hasLegacyFloor(parseConfig(config)!, live, [3])).toBe(false);
  });

  it("ne touche pas à l'étage d'une programmation correcte", () => {
    const original = buildConfig(rooms(5), targets, "id2", "Chambre");
    const config = resavedConfig(original, parseConfig(original)!, targets, "id2", "Chambre", live, [3, 5]);
    expect(conditionsOf(config).find((c) => c.alias === "dc:map")!.value_template).toContain("== 5");
  });
});
