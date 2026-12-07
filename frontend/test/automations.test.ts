// Programmations : génération, relecture et fusion des automatisations HA.
// Ces fonctions écrivent de vraies automatisations : un aller-retour faux casse
// les programmations des utilisateurs sans aucun message.

import { describe, expect, it } from "vitest";
import {
  buildConfig,
  defaultScheduleName,
  editableName,
  scheduleRobotName,
  hasLegacyFloor,
  schedulesOnFloor,
  hasLegacyWait,
  needsResave,
  isSafeId,
  isValidTime,
  knownFloorsOf,
  LEGACY_WAIT_AWAY_TEMPLATE,
  mergeConfig,
  nextOccurrence,
  newSchedule,
  parseConfig,
  resavedConfig,
  scheduleFloor,
  timeoutHours,
  WAIT_AWAY_TEMPLATE,
  type SimpleSchedule,
} from "../src/views/automations";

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
    ["complet, tous les jours", { ...newSchedule(), name: "Matin", time: "08:00", days: [0, 1, 2, 3, 4, 5, 6] }],
    ["attendre que la maison soit vide 3 h", { ...rooms(3), presence: "wait", waitHours: 3 }],
    ["absent + pas deux fois par jour", { ...rooms(3), presence: "skip", notToday: true }],
    ["puissance d'aspiration", { ...rooms(3), suction: "turbo" }],
    ["heure réglée à la seconde dans HA", { ...newSchedule(), name: "Matin", time: "07:45:30" }],
  ];
  for (const [name, schedule] of cases) {
    it(name, () => {
      const parsed = parseConfig(buildConfig(schedule, targets, "dreame_control_x", "Robot"));
      expect(parsed).toBeDefined();
      for (const key of ["name", "time", "days", "mode", "rooms", "zones", "repeats", "suction", "presence", "notToday", "mapId"] as const) {
        expect(parsed![key], key).toEqual(schedule[key]);
      }
      if (schedule.presence === "wait") expect(parsed!.waitHours).toBe(schedule.waitHours);
    });
  }
});

describe("heure", () => {
  it("HH:MM et HH:MM:SS valides ; vide ou hors plage refusée", () => {
    expect(isValidTime("08:00")).toBe(true);
    expect(isValidTime("23:59:59")).toBe(true);
    expect(isValidTime("")).toBe(false);
    expect(isValidTime("24:00")).toBe(false);
    expect(isValidTime("8:00")).toBe(false);
  });

  it("une heure sans secondes reste « HH:MM » (le déclencheur reçoit « :00 »)", () => {
    const config = buildConfig({ ...newSchedule(), time: "08:15" }, targets, "a", "R") as Record<string, any>;
    expect(config.triggers[0].at).toBe("08:15:00");
    expect(parseConfig(config)!.time).toBe("08:15");
  });
});

describe("attendre que la maison soit vide", () => {
  it("présence inconnue = on ne démarre pas (comme « seulement si personne »)", () => {
    const config = buildConfig({ ...rooms(3), presence: "wait" }, targets, "a", "R") as Record<string, any>;
    const wait = config.actions.find((a: any) => a.alias === "dc:wait_away");
    expect(wait.wait_template).toBe(WAIT_AWAY_TEMPLATE);
    // states('zone.home') vaut « unknown » : | int(-1) donne -1, donc pas « == 0 ».
    expect(wait.wait_template).toContain("int(-1)");
  });

  it("ancien gabarit remplacé au réenregistrement, gabarit modifié dans HA conservé", () => {
    const old = buildConfig({ ...rooms(3), presence: "wait" }, targets, "a", "R") as Record<string, any>;
    old.actions.find((a: any) => a.alias === "dc:wait_away").wait_template = LEGACY_WAIT_AWAY_TEMPLATE;
    expect(parseConfig(old)).toBeDefined();
    const built = buildConfig({ ...rooms(3), presence: "wait" }, targets, "a", "R");
    const merged = mergeConfig(old, built);
    expect(merged.actions.find((a: any) => a.alias === "dc:wait_away").wait_template).toBe(WAIT_AWAY_TEMPLATE);

    const custom = JSON.parse(JSON.stringify(old));
    custom.actions.find((a: any) => a.alias === "dc:wait_away").wait_template = "{{ is_state('group.famille', 'not_home') }}";
    const kept = mergeConfig(custom, built);
    expect(kept.actions.find((a: any) => a.alias === "dc:wait_away").wait_template).toContain("group.famille");
  });
});

describe("changement de mode et de jours au réenregistrement", () => {
  it("pièces → zones : plus de segments, les zones sont envoyées", () => {
    const original = buildConfig(rooms(3), targets, "id1", "R");
    const merged = mergeConfig(original, buildConfig({ ...rooms(3), mode: "zone", rooms: [], zones: [[0, 0, 500, 500]] }, targets, "id1", "R"));
    const clean = merged.actions.find((a: any) => a.alias === "dc:clean");
    expect(clean.action).toBe("dreame_control.vacuum_clean_zone");
    expect(clean.data.segments).toBeUndefined();
    expect(parseConfig(merged)!.zones).toEqual([[0, 0, 500, 500]]);
  });

  it("passage à « tous les jours » : le filtre des jours disparaît", () => {
    const original = buildConfig(rooms(3), targets, "id1", "R");
    const merged = mergeConfig(original, buildConfig({ ...rooms(3), days: [0, 1, 2, 3, 4, 5, 6] }, targets, "id1", "R"));
    expect(merged.triggers[0].weekday).toBeUndefined();
    expect(parseConfig(merged)!.days).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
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

describe("needsResave (ancien gabarit d'attente)", () => {
  const live = { mapId: 17, floorId: 3 };
  const waiting = () => buildConfig({ ...rooms(3), presence: "wait" }, targets, "id1", "R") as Record<string, any>;

  it("signale l'ancien gabarit int(0), pas le nouveau", () => {
    const old = waiting();
    old.actions.find((a: any) => a.alias === "dc:wait_away").wait_template = LEGACY_WAIT_AWAY_TEMPLATE;
    expect(hasLegacyWait(old)).toBe(true);
    expect(needsResave({ simple: parseConfig(old)!, config: old }, live, [3])).toBe(true);
    const current = waiting();
    expect(hasLegacyWait(current)).toBe(false);
    expect(needsResave({ simple: parseConfig(current)!, config: current }, live, [3])).toBe(false);
  });

  it("un gabarit modifié dans HA n'est pas signalé (il sera gardé)", () => {
    const custom = waiting();
    custom.actions.find((a: any) => a.alias === "dc:wait_away").wait_template = "{{ is_state('group.family', 'not_home') }}";
    expect(hasLegacyWait(custom)).toBe(false);
  });

  it("réenregistrer corrige le gabarit (action explicite)", () => {
    const old = waiting();
    old.actions.find((a: any) => a.alias === "dc:wait_away").wait_template = LEGACY_WAIT_AWAY_TEMPLATE;
    const saved = resavedConfig(old, parseConfig(old)!, targets, "id1", "R", live, [3]);
    expect(hasLegacyWait(saved)).toBe(false);
    expect(saved.actions.find((a: any) => a.alias === "dc:wait_away").wait_template).toBe(WAIT_AWAY_TEMPLATE);
  });

  it("étage hérité : aussi à réenregistrer ; automatisation avancée : jamais", () => {
    const legacyFloor = buildConfig(rooms(17), targets, "id1", "R") as Record<string, any>;
    expect(needsResave({ simple: parseConfig(legacyFloor)!, config: legacyFloor }, live, [3])).toBe(true);
    expect(needsResave({ config: legacyFloor }, live, [3])).toBe(false);
  });
});

describe("parseConfig : formes que l'éditeur simple ne sait pas représenter → « avancée »", () => {
  const base = () => buildConfig(rooms(3), targets, "id1", "R") as Record<string, any>;
  const zoneBase = () => buildConfig({ ...rooms(3), mode: "zone", rooms: [], zones: [[0, 0, 100, 100]] }, targets, "id1", "R") as Record<string, any>;

  it("zone « à plat » [x1, y1, x2, y2] (valide pour HA) : avancée, pas 4 zones", () => {
    const c = zoneBase();
    c.actions.find((a: any) => a.alias === "dc:clean").data.zone = [0, 0, 100, 100];
    expect(parseConfig(c)).toBeUndefined();
  });

  it("condition nulle ou non objet : avancée sans planter", () => {
    const c = base();
    c.conditions = [null];
    expect(parseConfig(c)).toBeUndefined();
    c.conditions = ["texte"];
    expect(parseConfig(c)).toBeUndefined();
  });

  it("action ou condition ajoutée dans HA (sans alias de l'éditeur) : avancée, donc jamais réécrite", () => {
    const withAction = base();
    withAction.actions.push({ action: "notify.notify", data: { message: "parti" } });
    expect(parseConfig(withAction)).toBeUndefined();
    const withCondition = base();
    withCondition.conditions.push({ condition: "state", entity_id: "input_boolean.vacances", state: "off" });
    expect(parseConfig(withCondition)).toBeUndefined();
  });

  it("pièces non numériques ou passages non entiers : avancée", () => {
    const c = base();
    c.actions.find((a: any) => a.alias === "dc:clean").data.segments = ["cuisine"];
    expect(parseConfig(c)).toBeUndefined();
    const r = base();
    r.actions.find((a: any) => a.alias === "dc:clean").data.repeats = "2";
    expect(parseConfig(r)).toBeUndefined();
  });

  it("une condition seule (objet, pas liste) reste lisible", () => {
    const c = buildConfig({ ...rooms(3), presence: "skip" }, targets, "id1", "R") as Record<string, any>;
    const away = c.conditions.find((x: any) => x.alias === "dc:away");
    const single = { ...c, conditions: undefined, condition: away };
    // Seule la condition d'absence : la condition d'étage manque, mais la forme est valide.
    expect(parseConfig(single)?.presence).toBe("skip");
  });
});

describe("mergeConfig : champs du déclencheur conservés", () => {
  it("identifiant, variables et autres champs ajoutés dans HA restent ; heure et jours suivent l'éditeur", () => {
    const original = buildConfig(rooms(3), targets, "id1", "R") as Record<string, any>;
    original.triggers[0] = { ...original.triggers[0], id: "matin", enabled: true };
    const built = buildConfig({ ...rooms(3), time: "11:15", days: [5, 6] }, targets, "id1", "R");
    const merged = mergeConfig(original, built);
    expect(merged.triggers[0]).toMatchObject({ id: "matin", enabled: true, at: "11:15:00", weekday: ["sat", "sun"] });
  });
});

describe("nextOccurrence", () => {
  const s = (over: Partial<SimpleSchedule>): SimpleSchedule => ({ ...newSchedule(), ...over });

  it("dans le fuseau de Home Assistant, pas celui du navigateur", () => {
    // Lundi 2 mars 2026 à 08:00 UTC = 09:00 à Paris ; programmation 10:00 tous les jours.
    const from = new Date(Date.UTC(2026, 2, 2, 8, 0));
    const paris = nextOccurrence(s({ time: "10:00", days: [0, 1, 2, 3, 4, 5, 6] }), from, "Europe/Paris");
    expect(paris?.toISOString()).toBe("2026-03-02T09:00:00.000Z");
    const tokyo = nextOccurrence(s({ time: "10:00", days: [0, 1, 2, 3, 4, 5, 6] }), from, "Asia/Tokyo");
    // 08:00 UTC = 17:00 à Tokyo : prochaine à 10:00 le lendemain (01:00 UTC).
    expect(tokyo?.toISOString()).toBe("2026-03-03T01:00:00.000Z");
  });

  it("changement d'heure (passage à l'heure d'été à Paris le 29 mars 2026)", () => {
    // Samedi 28 mars 2026, 12:00 UTC ; programmation dimanche 10:00 (heure d'été : UTC+2).
    const from = new Date(Date.UTC(2026, 2, 28, 12, 0));
    const next = nextOccurrence(s({ time: "10:00", days: [6] }), from, "Europe/Paris");
    expect(next?.toISOString()).toBe("2026-03-29T08:00:00.000Z");
  });

  it("jour choisi seulement, et aucun jour = jamais", () => {
    const from = new Date(Date.UTC(2026, 2, 2, 8, 0)); // lundi
    const wednesday = nextOccurrence(s({ time: "10:00", days: [2] }), from, "Europe/Paris");
    expect(wednesday?.toISOString()).toBe("2026-03-04T09:00:00.000Z");
    expect(nextOccurrence(s({ days: [] }), from, "Europe/Paris")).toBeUndefined();
  });
});

describe("nom par défaut d'une programmation", () => {
  it("« Robot 10:00 » relu puis heure changée : le nom suit la nouvelle heure", () => {
    const saved = parseConfig(buildConfig({ ...newSchedule(), name: "", time: "10:00" }, targets, "dreame_control_a", defaultScheduleName("Robot", "10:00")))!;
    expect(saved.name).toBe("Robot 10:00");
    const draft = { ...saved, name: editableName(saved, "Robot"), time: "11:00" };
    expect(buildConfig(draft, targets, "dreame_control_a", defaultScheduleName("Robot", draft.time)).alias).toBe("Robot 11:00");
  });
  it("nom choisi par l'utilisateur : gardé", () => {
    expect(editableName({ ...newSchedule(), name: "Cuisine", time: "10:00" }, "Robot")).toBe("Cuisine");
    // Nom par défaut d'une autre heure : c'est un choix de l'utilisateur (gardé).
    expect(editableName({ ...newSchedule(), name: "Robot 09:00", time: "10:00" }, "Robot")).toBe("Robot 09:00");
  });
  it("plusieurs robots : nom de l'appareil ; l'ancien nom générique suit aussi l'heure", () => {
    expect(scheduleRobotName({ name: "Robot cuisine" }, "Aspirateur")).toBe("Robot cuisine");
    expect(scheduleRobotName({ name: "  " }, "Aspirateur")).toBe("Aspirateur");
    expect(scheduleRobotName(undefined, "Aspirateur")).toBe("Aspirateur");
    const names = ["Robot cuisine", "Aspirateur"];
    expect(editableName({ ...newSchedule(), name: "Aspirateur 10:00", time: "10:00" }, names)).toBe("");
    expect(editableName({ ...newSchedule(), name: "Robot cuisine 10:00", time: "10:00" }, names)).toBe("");
    expect(editableName({ ...newSchedule(), name: "Robot étage 10:00", time: "10:00" }, names)).toBe("Robot étage 10:00");
  });
});

describe("schedulesOnFloor", () => {
  it("pièces et zones de l'étage seulement (pas les nettoyages complets ni les avancées)", () => {
    const items = [
      { name: "a", simple: rooms(3) },
      { name: "b", simple: rooms(5) },
      { name: "c", simple: { ...newSchedule(), mode: "all" as const, mapId: 3 } },
      { name: "d" },
    ];
    expect(schedulesOnFloor(items, 3).map((i) => i.name)).toEqual(["a"]);
  });
});

describe("alias « dc: » en double", () => {
  it("action ou condition dupliquée dans HA : programmation « avancée » (jamais réécrite)", () => {
    const base = buildConfig({ ...rooms(3), presence: "skip" }, targets, "id1", "R") as Record<string, any>;
    expect(parseConfig(base)).toBeDefined();
    const clean = base.actions.find((a: any) => a.alias === "dc:clean");
    // Le bouton « Dupliquer » de HA copie aussi l'alias : deux nettoyages enchaînés.
    const twoCleans = { ...base, actions: [...base.actions, { ...clean, data: { ...clean.data, segments: [1] } }] };
    expect(parseConfig(twoCleans)).toBeUndefined();
    const away = base.conditions.find((c: any) => c.alias === "dc:away");
    expect(parseConfig({ ...base, conditions: [...base.conditions, { ...away }] })).toBeUndefined();
  });
});
