// Programmations : génération, relecture et fusion des automatisations HA.
// Ces fonctions écrivent de vraies automatisations : un aller-retour faux casse
// les programmations des utilisateurs sans aucun message.

import { describe, expect, it } from "vitest";
import {
  buildConfig,
  defaultScheduleName,
  editableName,
  scheduleRobotName,
  schedulesOnFloor,
  isSafeId,
  isValidTime,
  knownFloorsOf,
  mergeConfig,
  mapOfConfig,
  nextFromConfig,
  nextOccurrence,
  newSchedule,
  parseConfig,
  parseEditable,
  scheduleFloor,
  timeoutHours,
  WAIT_AWAY_TEMPLATE,
  type SimpleSchedule,
} from "../src/views/automations";

const targets = {
  vacuum: "vacuum.robot",
  suction: "select.robot_suction_level",
  history: "sensor.robot_cleaning_history",
  selects: { cleaning_mode: "select.robot_cleaning_mode", water_volume: "select.robot_water_volume" },
  switches: { carpet_boost: "switch.robot_carpet_boost", customized_cleaning: "switch.robot_customized_cleaning" },
};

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

  it("absente pour un nettoyage complet (un passage) ou sans étage connu", () => {
    expect(conditionsOf(buildConfig({ ...rooms(3), mode: "all", rooms: [], repeats: 1 }, targets, "a", "R")).some((c) => c.alias === "dc:map")).toBe(false);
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
    ["complet en 2 passages (toutes les pièces de l'étage)", { ...newSchedule(), name: "Grand ménage", rooms: [3, 1, 2], repeats: 2, mapId: 3 }],
    ["réglages du robot", { ...rooms(3), settings: { cleaning_mode: "sweeping", carpet_boost: true, customized_cleaning: false } }],
  ];
  for (const [name, schedule] of cases) {
    it(name, () => {
      const parsed = parseConfig(buildConfig(schedule, targets, "dreame_control_x", "Robot"));
      expect(parsed).toBeDefined();
      for (const key of ["name", "time", "days", "mode", "rooms", "zones", "repeats", "suction", "presence", "notToday", "mapId", "settings"] as const) {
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

  it("ancien gabarit int(0) remplacé au réenregistrement", () => {
    const old = buildConfig({ ...rooms(3), presence: "wait" }, targets, "a", "R") as Record<string, any>;
    old.actions.find((a: any) => a.alias === "dc:wait_away").wait_template = "{{ states('zone.home') | int(0) == 0 }}";
    const merged = mergeConfig(old, buildConfig({ ...rooms(3), presence: "wait" }, targets, "a", "R"));
    expect(merged.actions.find((a: any) => a.alias === "dc:wait_away").wait_template).toBe(WAIT_AWAY_TEMPLATE);
  });

  it("gabarit modifié dans HA conservé au réenregistrement, délai mis à jour", () => {
    const old = buildConfig({ ...rooms(3), presence: "wait" }, targets, "a", "R") as Record<string, any>;
    const built = buildConfig({ ...rooms(3), presence: "wait", waitHours: 5 }, targets, "a", "R");
    const custom = JSON.parse(JSON.stringify(old));
    custom.actions.find((a: any) => a.alias === "dc:wait_away").wait_template = "{{ is_state('group.famille', 'not_home') }}";
    const kept = mergeConfig(custom, built);
    expect(kept.actions.find((a: any) => a.alias === "dc:wait_away").wait_template).toContain("group.famille");
    expect(kept.actions.find((a: any) => a.alias === "dc:wait_away").timeout).toBe("05:00:00");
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

describe("étage noté par la v1.0.0 (identifiant de la carte en direct, fichiers de sauvegarde)", () => {
  // Cas réel : carte en direct 17, étage (carte enregistrée) 3 ; le robot ne connaît que l'étage 3.
  const live = { mapId: 17, floorId: 3 };
  const floors = [3];

  it("une valeur égale à la carte en direct, inconnue comme étage, désigne l'étage affiché", () => {
    expect(scheduleFloor(17, live, floors)).toBe(3);
  });

  it("jamais de confusion : un vrai étage n'est pas réinterprété, même s'il vaut la carte en direct", () => {
    // Autre étage dont l'identifiant enregistré vaut justement 17 : ce n'est pas une ancienne valeur.
    expect(scheduleFloor(17, live, [3, 17])).toBe(17);
    // Sans liste des étages connus : on ne devine rien.
    expect(scheduleFloor(17, live)).toBe(17);
    expect(scheduleFloor(17, live, [])).toBe(17);
  });

  it("un vrai étage n'est jamais modifié", () => {
    expect(scheduleFloor(3, live, floors)).toBe(3);
    expect(scheduleFloor(5, live, floors)).toBe(5);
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

describe("nettoyage complet en plusieurs passages", () => {
  const all = (repeats: number): SimpleSchedule => ({ ...newSchedule(), rooms: [2, 1], repeats, mapId: 3 });

  it("toutes les pièces de l'étage, répétées, et seulement sur cet étage", () => {
    const config = buildConfig(all(3), targets, "a", "R") as Record<string, any>;
    const clean = config.actions.find((a: any) => a.alias === "dc:clean_all");
    expect(clean).toMatchObject({ action: "dreame_control.vacuum_clean_segment", data: { segments: [2, 1], repeats: 3 } });
    expect(conditionsOf(config).some((c) => c.alias === "dc:map")).toBe(true);
  });

  it("un passage : départ normal du robot, sans étage", () => {
    const config = buildConfig(all(1), targets, "a", "R") as Record<string, any>;
    expect(config.actions.at(-1)).toMatchObject({ alias: "dc:clean", action: "vacuum.start" });
    expect(conditionsOf(config).some((c) => c.alias === "dc:map")).toBe(false);
  });

  it("deux nettoyages (dc:clean et dc:clean_all) ou un seul passage : avancée", () => {
    const config = buildConfig(all(2), targets, "a", "R") as Record<string, any>;
    const both = { ...config, actions: [...config.actions, { alias: "dc:clean", action: "vacuum.start", target: { entity_id: "vacuum.robot" } }] };
    expect(parseConfig(both)).toBeUndefined();
    const once = structuredClone(config);
    once.actions.find((a: any) => a.alias === "dc:clean_all").data.repeats = 1;
    expect(parseConfig(once)).toBeUndefined();
  });

  it("passer de 2 passages à 1 remplace le nettoyage de toutes les pièces", () => {
    const original = buildConfig(all(2), targets, "a", "R");
    const merged = mergeConfig(original, buildConfig({ ...all(1), rooms: [], mapId: null }, targets, "a", "R")) as Record<string, any>;
    expect(merged.actions.map((a: any) => a.alias)).toEqual(["dc:clean"]);
    expect(conditionsOf(merged).some((c) => c.alias === "dc:map")).toBe(false);
  });
});

describe("réglages du robot avant le nettoyage", () => {
  const withSettings = (settings: SimpleSchedule["settings"]) => buildConfig({ ...rooms(3), suction: "turbo", settings }, targets, "a", "R") as Record<string, any>;

  it("une action par réglage, avant l'aspiration et le nettoyage, sans bloquer le départ si elle échoue", () => {
    const config = withSettings({ carpet_boost: false, cleaning_mode: "sweeping" });
    expect(config.actions.map((a: any) => a.alias)).toEqual(["dc:set:cleaning_mode", "dc:set:carpet_boost", "dc:suction", "dc:clean"]);
    expect(config.actions[0]).toEqual({
      alias: "dc:set:cleaning_mode",
      action: "select.select_option",
      target: { entity_id: "select.robot_cleaning_mode" },
      data: { option: "sweeping" },
      continue_on_error: true,
    });
    expect(config.actions[1]).toEqual({ alias: "dc:set:carpet_boost", action: "switch.turn_off", target: { entity_id: "switch.robot_carpet_boost" }, continue_on_error: true });
  });

  it("réglage que ce robot n'a pas : pas d'action", () => {
    const config = withSettings({ mop_pressure: "high", ultra_clean_mode: true });
    expect(config.actions.some((a: any) => a.alias.startsWith("dc:set:"))).toBe(false);
  });

  it("réglage inconnu ou action modifiée dans HA : avancée (jamais réécrite)", () => {
    const unknown = withSettings({});
    unknown.actions.unshift({ alias: "dc:set:dnd", action: "switch.turn_on", target: { entity_id: "switch.robot_dnd" } });
    expect(parseConfig(unknown)).toBeUndefined();
    const changed = withSettings({ carpet_boost: true });
    changed.actions[0].action = "switch.toggle";
    expect(parseConfig(changed)).toBeUndefined();
  });

  it("modifié dans l'éditeur : la valeur change, ce qui a été ajouté ou modifié dans HA reste", () => {
    const original = withSettings({ cleaning_mode: "sweeping" });
    original.actions[0].enabled = true;
    original.actions[0].target = { entity_id: "select.autre_robot_cleaning_mode" };
    const merged = mergeConfig(original, withSettings({ cleaning_mode: "mopping" })) as Record<string, any>;
    expect(merged.actions[0]).toMatchObject({
      alias: "dc:set:cleaning_mode",
      data: { option: "mopping" },
      enabled: true,
      continue_on_error: true,
      target: { entity_id: "select.autre_robot_cleaning_mode" },
    });
    const removed = mergeConfig(original, withSettings({})) as Record<string, any>;
    expect(removed.actions.some((a: any) => a.alias === "dc:set:cleaning_mode")).toBe(false);
  });
});

describe("prochain départ d'une automatisation personnalisée (agenda)", () => {
  const CLEAN = [{ action: "dreame_control.vacuum_clean_segment", target: { entity_id: "vacuum.robot" }, data: { segments: [1, 2] } }];
  // Configuration réelle d'un « Nettoyage quotidien » complété dans HA (condition « volet ouvert »).
  const REAL = {
    triggers: [{ trigger: "time", at: "10:00:00", weekday: ["mon", "tue", "wed", "thu", "fri"] }],
    conditions: [
      { alias: "dc:map", condition: "template", value_template: "{{ state_attr('vacuum.dreamebot_d10_plus', 'selected_map_id') | int(-1) == 3 }}" },
      { condition: "cover.shutter_is_open", target: { entity_id: "cover.chambre_parental" }, options: { for: "00:00:00" } },
    ],
    actions: [{ alias: "dc:suction", action: "select.select_option" }, { alias: "dc:clean_all", action: "dreame_control.vacuum_clean_segment" }],
  };
  // Vendredi 11 décembre 2026, 12:00 à Paris.
  const NOON = new Date("2026-12-11T11:00:00Z");
  const next = (config: Record<string, unknown>, from = NOON) => nextFromConfig(config, from, "Europe/Paris")?.toISOString();

  it("heure fixe et jours du déclencheur, dans le fuseau de Home Assistant ; étage de la condition de carte", () => {
    // Vendredi 21:44 : prochain départ lundi 14 à 10:00 ; vendredi 9:00 : le jour même.
    expect(next(REAL, new Date("2026-12-11T20:44:00Z"))).toBe("2026-12-14T09:00:00.000Z");
    expect(next(REAL, new Date("2026-12-11T08:00:00Z"))).toBe("2026-12-11T09:00:00.000Z");
    expect(mapOfConfig(REAL)).toBe(3);
  });

  it("sans nettoyage (rappel, retour à la base, notification) : pas dans l'agenda", () => {
    expect(next({ triggers: REAL.triggers, actions: [{ action: "vacuum.return_to_base" }] })).toBeUndefined();
    expect(next({ triggers: REAL.triggers, actions: [{ action: "notify.mobile", data: {} }] })).toBeUndefined();
    // Nettoyage dans un bloc (choix, si/sinon) : compte ; désactivé : non.
    expect(next({ triggers: REAL.triggers, actions: [{ choose: [{ conditions: [], sequence: CLEAN }] }] })).toBeDefined();
    expect(next({ triggers: REAL.triggers, actions: [{ ...CLEAN[0], enabled: false }] })).toBeUndefined();
  });

  it("plusieurs heures (à un chiffre aussi), déclencheurs non horaires ou désactivés ignorés", () => {
    const config = {
      trigger: [
        { platform: "time", at: ["7:30", "18:00:00"] },
        { platform: "time", at: "06:00", enabled: false },
        { platform: "state", entity_id: "person.x" },
        { platform: "time", at: "input_datetime.reveil" },
      ],
      condition: [{ condition: "time", weekday: "sat" }],
      action: CLEAN,
    };
    expect(next(config)).toBe("2026-12-12T06:30:00.000Z");
    expect(next({ triggers: [{ trigger: "state" }], actions: CLEAN })).toBeUndefined();
    expect(mapOfConfig(config)).toBeUndefined();
  });

  it("conditions horaires : jours et plage appliqués, aussi dans un bloc « et » ; désactivées ignorées", () => {
    const at10 = [{ trigger: "time", at: "10:00" }];
    // Plage qui exclut 10:00 : ne partira jamais.
    expect(next({ triggers: at10, conditions: [{ condition: "time", before: "09:00" }], actions: CLEAN })).toBeUndefined();
    // Plage qui contient 10:00, jours limités au dimanche.
    expect(next({ triggers: at10, conditions: [{ condition: "time", after: "08:00", before: "12:00", weekday: "sun" }], actions: CLEAN })).toBe(
      "2026-12-13T09:00:00.000Z",
    );
    // Plage qui passe minuit (22:00 → 11:00) : 10:00 compris.
    expect(next({ triggers: at10, conditions: [{ condition: "time", after: "22:00", before: "11:00" }], actions: CLEAN })).toBe("2026-12-12T09:00:00.000Z");
    const sunday = { condition: "time", weekday: "sun" };
    for (const nested of [{ condition: "and", conditions: [sunday] }, { and: [sunday] }]) {
      expect(next({ triggers: at10, conditions: [nested], actions: CLEAN })).toBe("2026-12-13T09:00:00.000Z");
    }
    // « ou » : non obligatoire, pas appliqué ; condition désactivée : ignorée.
    expect(next({ triggers: at10, conditions: [{ condition: "or", conditions: [sunday] }], actions: CLEAN })).toBe("2026-12-12T09:00:00.000Z");
    expect(next({ triggers: at10, conditions: [{ ...sunday, enabled: false }], actions: CLEAN })).toBe("2026-12-12T09:00:00.000Z");
  });
});

describe("programmation complétée dans HA : bases modifiables, ajouts gardés", () => {
  // Configuration réelle d'un « Nettoyage quotidien » auquel une condition de volet a été ajoutée dans HA.
  const REAL = {
    id: "dreame_control_mxcazdzr",
    alias: "Nettoyage quotidien",
    description: "Dreame Control",
    triggers: [{ trigger: "time", at: "10:00:00", weekday: ["mon", "tue", "wed", "thu", "fri"] }],
    conditions: [
      { alias: "dc:map", condition: "template", value_template: "{{ state_attr('vacuum.robot', 'selected_map_id') | int(-1) == 3 }}" },
      { condition: "cover.shutter_is_open", target: { entity_id: "cover.chambre_parental" }, options: { for: "00:00:00" } },
    ],
    actions: [
      { alias: "dc:suction", action: "select.select_option", target: { entity_id: "select.robot_suction_level" }, data: { option: "turbo" } },
      { alias: "dc:clean_all", action: "dreame_control.vacuum_clean_segment", target: { entity_id: "vacuum.robot" }, data: { segments: [1, 2], repeats: 2 } },
    ],
    mode: "single",
  };

  it("relue : bases du Planning, condition ajoutée dans HA mise à part", () => {
    expect(parseConfig(REAL)).toBeUndefined();
    const editable = parseEditable(REAL)!;
    expect(editable.schedule).toMatchObject({ time: "10:00", days: [0, 1, 2, 3, 4], mode: "all", repeats: 2, rooms: [1, 2], suction: "turbo", mapId: 3 });
    expect(editable.foreign).toEqual({ triggers: [], conditions: [REAL.conditions[1]] });
  });

  it("enregistrée depuis le Planning : bases changées, ajout HA conservé tel quel, rien en double", () => {
    const { schedule } = parseEditable(REAL)!;
    const built = buildConfig({ ...schedule, time: "11:30", days: [5, 6] }, targets, REAL.id, "Robot");
    const merged = mergeConfig(REAL, built);
    expect(merged.triggers).toEqual([{ trigger: "time", at: "11:30:00", weekday: ["sat", "sun"] }]);
    expect(merged.conditions.filter((c: { condition: string }) => c.condition === "cover.shutter_is_open")).toEqual([REAL.conditions[1]]);
    expect(merged.conditions.filter((c: { alias?: string }) => c.alias === "dc:map")).toHaveLength(1);
    expect(merged.description).toBe("Dreame Control");
    // Relue de nouveau : toujours modifiable, avec la même condition ajoutée.
    expect(parseEditable(merged)!.foreign.conditions).toEqual([REAL.conditions[1]]);
  });

  it("déclencheur ajouté dans HA : gardé, la programmation reste modifiable", () => {
    const sunrise = { trigger: "sun", event: "sunrise" };
    const config = { ...REAL, conditions: [REAL.conditions[0]], triggers: [...REAL.triggers, sunrise] };
    const editable = parseEditable(config)!;
    expect(editable.foreign).toEqual({ triggers: [sunrise], conditions: [] });
    const merged = mergeConfig(config, buildConfig(editable.schedule, targets, REAL.id, "Robot"));
    expect(merged.triggers).toEqual([REAL.triggers[0], sunrise]);
  });

  it("repère « dc: » imbriqué dans un ajout HA (ou, non) : personnalisée, jamais réécrite", () => {
    const or = { condition: "or", conditions: [REAL.conditions[0], { condition: "state", entity_id: "input_boolean.x", state: "on" }] };
    expect(parseEditable({ ...REAL, conditions: [or, REAL.conditions[1]] })).toBeUndefined();
    const not = { condition: "not", conditions: [{ alias: "dc:away", condition: "template", value_template: "{{ true }}" }] };
    expect(parseEditable({ ...REAL, conditions: [REAL.conditions[0], not] })).toBeUndefined();
  });

  it("autre heure ajoutée dans HA : personnalisée (heure du Planning ambiguë)", () => {
    const evening = { trigger: "time", at: "18:00:00" };
    expect(parseEditable({ ...REAL, triggers: [...REAL.triggers, evening] })).toBeUndefined();
    expect(parseEditable({ ...REAL, triggers: [evening, ...REAL.triggers] })).toBeUndefined();
  });

  it("actions modifiées dans HA : pas modifiable ici (personnalisée)", () => {
    const config = { ...REAL, actions: [...REAL.actions, { action: "notify.notify", data: { message: "fini" } }] };
    expect(parseEditable(config)).toBeUndefined();
    // Suit exactement le modèle : pas « complétée ».
    expect(parseEditable(buildConfig(parseEditable(REAL)!.schedule, targets, REAL.id, "Robot"))).toBeUndefined();
  });
});

describe("zones de nettoyage nommées", () => {
  const named = (names: string[]): SimpleSchedule => ({ ...rooms(3), mode: "named", rooms: [], namedZones: names, repeats: 2 });

  it("action par noms, sur l'étage des zones ; relue telle quelle (éditable dans le Planning)", () => {
    const config = buildConfig(named(["Canapé", "Table"]), targets, "id1", "R") as Record<string, any>;
    const clean = config.actions.find((a: any) => a.alias === "dc:clean");
    expect(clean).toEqual({ alias: "dc:clean", action: "dreame_control.vacuum_clean_named_zone", target: { entity_id: "vacuum.robot" }, data: { zone: ["Canapé", "Table"], repeats: 2 } });
    expect(config.conditions.some((c: any) => c.alias === "dc:map")).toBe(true);
    const parsed = parseConfig(config)!;
    expect(parsed.mode).toBe("named");
    expect(parsed.namedZones).toEqual(["Canapé", "Table"]);
    expect(nextFromConfig(config, new Date(2026, 11, 7, 8))).toBeDefined();
  });

  it("nom seul (texte, écrit dans HA) : lu comme une liste ; nom vide : avancée", () => {
    const config = buildConfig(named(["Canapé"]), targets, "id1", "R") as Record<string, any>;
    config.actions.find((a: any) => a.alias === "dc:clean").data.zone = "Canapé";
    expect(parseConfig(config)!.namedZones).toEqual(["Canapé"]);
    config.actions.find((a: any) => a.alias === "dc:clean").data.zone = [""];
    expect(parseConfig(config)).toBeUndefined();
  });

  it("pièces → zones nommées au réenregistrement : plus de segments", () => {
    const merged = mergeConfig(buildConfig(rooms(3), targets, "id1", "R"), buildConfig(named(["Canapé"]), targets, "id1", "R"));
    const clean = merged.actions.find((a: any) => a.alias === "dc:clean");
    expect(clean.data).toEqual({ zone: ["Canapé"], repeats: 2 });
  });
});
