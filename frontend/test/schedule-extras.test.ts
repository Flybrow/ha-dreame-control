// Planning : déclencheurs et conditions en plus de l'heure (« Plus de déclencheurs / conditions »).
// Ces éléments sont écrits dans de vraies automatisations : un aller-retour faux casserait
// les programmations, une forme non reconnue doit rendre l'automatisation « avancée ».

import { describe, expect, it } from "vitest";
import { describeAutomation, describeCondition, describeTrigger, type DescribeContext } from "../src/views/automation-describe";
import { buildConfig, mergeConfig, newSchedule, nextOccurrence, parseConfig, type SimpleSchedule } from "../src/views/automations";
import { buildConditions, buildTriggers, conditionValid, parseCondition, parseTrigger, triggerValid, type ExtraCondition, type ExtraTrigger } from "../src/views/schedule-rules";
import { ZONE_AWAY_TEMPLATE } from "../src/views/presence-rules";

const targets = { vacuum: "vacuum.robot", suction: "select.robot_suction_level", history: "sensor.robot_cleaning_history" };

const TRIGGERS: ExtraTrigger[] = [
  { kind: "away", minutes: 10 },
  { kind: "state", entity: "alarm_control_panel.maison", to: "armed_away", minutes: 0 },
];
const CONDITIONS: ExtraCondition[] = [
  { kind: "state", entity: "input_boolean.vacances", state: "on", not: true },
  { kind: "numeric", entity: "sensor.robot_battery", above: 50, below: null },
  { kind: "time", after: "08:00", before: "20:00" },
  { kind: "workday", entity: "binary_sensor.workday_sensor" },
  { kind: "calendar", entity: "calendar.famille" },
];

const full = (over: Partial<SimpleSchedule> = {}): SimpleSchedule => ({
  ...newSchedule(),
  name: "Matin",
  time: "10:00",
  extraTimes: ["15:00"],
  days: [0, 1, 2, 3, 4],
  triggers: TRIGGERS.map((t) => ({ ...t })),
  conditions: CONDITIONS.map((c) => ({ ...c })),
  ...over,
});

describe("génération des déclencheurs et conditions", () => {
  it("formes HA attendues, avec leur repère dc:", () => {
    expect(buildTriggers(TRIGGERS, [])).toEqual([
      { id: "dc:away", trigger: "template", value_template: ZONE_AWAY_TEMPLATE, for: { minutes: 10 } },
      { id: "dc:state:1", trigger: "state", entity_id: "alarm_control_panel.maison", to: "armed_away" },
    ]);
    expect(buildConditions(CONDITIONS)).toEqual([
      { alias: "dc:if:state:0", condition: "not", conditions: [{ condition: "state", entity_id: "input_boolean.vacances", state: "on" }] },
      { alias: "dc:if:numeric:1", condition: "numeric_state", entity_id: "sensor.robot_battery", above: 50 },
      { alias: "dc:if:time:2", condition: "time", after: "08:00:00", before: "20:00:00" },
      { alias: "dc:if:workday:3", condition: "state", entity_id: "binary_sensor.workday_sensor", state: "on" },
      { alias: "dc:if:calendar:4", condition: "state", entity_id: "calendar.famille", state: "off" },
    ]);
  });

  it("plusieurs heures : un seul déclencheur horaire ; autres déclencheurs : les jours deviennent une condition", () => {
    const config = buildConfig(full(), targets, "a", "R") as Record<string, any>;
    expect(config.triggers[0]).toEqual({ trigger: "time", at: ["10:00:00", "15:00:00"], weekday: ["mon", "tue", "wed", "thu", "fri"] });
    expect(config.triggers).toHaveLength(3);
    expect(config.conditions.find((c: any) => c.alias === "dc:days")).toEqual({ alias: "dc:days", condition: "time", weekday: ["mon", "tue", "wed", "thu", "fri"] });
    // Sans autre déclencheur : pas de condition de jours (la weekday du déclencheur suffit).
    const plain = buildConfig({ ...newSchedule(), days: [0] }, targets, "a", "R") as Record<string, any>;
    expect(plain.conditions.some((c: any) => c.alias === "dc:days")).toBe(false);
  });

  it("sans heure fixe : seulement les autres déclencheurs", () => {
    const config = buildConfig(full({ timeEnabled: false }), targets, "a", "R") as Record<string, any>;
    expect(config.triggers.map((t: any) => t.id)).toEqual(["dc:away", "dc:state:1"]);
  });
});

describe("aller-retour buildConfig → parseConfig", () => {
  const cases: Array<[string, SimpleSchedule]> = [
    ["tout", full()],
    ["sans heure fixe, tous les jours", full({ timeEnabled: false, extraTimes: [], days: [0, 1, 2, 3, 4, 5, 6] })],
    ["« tout le monde part » sur des entités choisies (même base que la présence)", full({ presence: "skip", presenceEntities: ["person.alex"] })],
    ["condition numérique bornée des deux côtés", full({ conditions: [{ kind: "numeric", entity: "sensor.t", above: 18, below: 25 }] })],
  ];
  for (const [name, schedule] of cases) {
    it(name, () => {
      const parsed = parseConfig(buildConfig(schedule, targets, "a", "R"));
      expect(parsed).toBeDefined();
      for (const key of ["time", "timeEnabled", "extraTimes", "days", "triggers", "conditions", "presence", "presenceEntities"] as const) {
        if (key === "time" && !schedule.timeEnabled) continue;
        expect(parsed![key], key).toEqual(schedule[key]);
      }
    });
  }

  it("« tout le monde part » sans présence : ses entités sont reprises comme base", () => {
    const parsed = parseConfig(buildConfig(full({ presenceEntities: ["person.alex"] }), targets, "a", "R"));
    expect(parsed!.presenceEntities).toEqual(["person.alex"]);
  });
});

describe("formes non reconnues : automatisation avancée (jamais réécrite)", () => {
  const config = () => buildConfig(full(), targets, "a", "R") as Record<string, any>;

  it("déclencheur ou condition dc: modifié dans HA", () => {
    const c1 = config();
    c1.triggers[2].from = "disarmed";
    expect(parseConfig(c1)).toBeUndefined();
    const c2 = config();
    c2.conditions.find((c: any) => c.alias === "dc:if:workday:3").state = "off";
    expect(parseConfig(c2)).toBeUndefined();
    const c3 = config();
    c3.conditions.find((c: any) => c.alias === "dc:if:numeric:1").attribute = "level";
    expect(parseConfig(c3)).toBeUndefined();
  });

  it("deux déclencheurs horaires, ou un déclencheur sans repère", () => {
    const c1 = config();
    c1.triggers.push({ trigger: "time", at: "18:00:00" });
    expect(parseConfig(c1)).toBeUndefined();
    const c2 = config();
    c2.triggers.push({ trigger: "sun", event: "sunset" });
    expect(parseConfig(c2)).toBeUndefined();
  });

  it("jours limités sans leur condition, condition des jours désactivée, identifiant en double", () => {
    const c1 = config();
    c1.conditions = c1.conditions.filter((x: any) => x.alias !== "dc:days");
    expect(parseConfig(c1)).toBeUndefined();
    const c2 = config();
    c2.conditions.find((x: any) => x.alias === "dc:days").enabled = false;
    expect(parseConfig(c2)).toBeUndefined();
    const c3 = config();
    c3.triggers.push({ ...c3.triggers[2] });
    expect(parseConfig(c3)).toBeUndefined();
  });

  it("jours de la condition différents de ceux de l'heure", () => {
    const c = config();
    c.conditions.find((x: any) => x.alias === "dc:days").weekday = ["sat"];
    expect(parseConfig(c)).toBeUndefined();
  });

  it("« tout le monde part » sur d'autres entités que la présence", () => {
    const c = buildConfig(full({ presence: "skip", presenceEntities: ["person.alex"] }), targets, "a", "R") as Record<string, any>;
    c.triggers[1].value_template = ZONE_AWAY_TEMPLATE;
    expect(parseConfig(c)).toBeUndefined();
  });

  it("éléments relus un à un", () => {
    expect(parseTrigger({ id: "dc:state:0", trigger: "state", entity_id: "x.y", to: "on", for: "00:05:00" })).toEqual({ trigger: { kind: "state", entity: "x.y", to: "on", minutes: 5 } });
    expect(parseTrigger({ id: "dc:state:0", trigger: "state", entity_id: "x.y", to: "on", for: { seconds: 30 } })).toBeUndefined();
    expect(parseCondition({ alias: "dc:if:time:0", condition: "time", after: "08:00:30", before: "20:00:00" })).toBeUndefined();
  });
});

describe("fusion avec l'automatisation existante", () => {
  it("élément désactivé dans HA : reste désactivé (relu avec lui) ; identifiant du déclencheur horaire gardé", () => {
    const original = buildConfig(full(), targets, "a", "R") as Record<string, any>;
    original.triggers[0].id = "matin";
    original.triggers[1].enabled = false;
    original.conditions.find((c: any) => c.alias === "dc:if:time:2").enabled = false;
    const parsed = parseConfig(original)!;
    expect(parsed.triggers[0].off).toBe(true);
    expect(parsed.conditions[2].off).toBe(true);
    const merged = mergeConfig(original, buildConfig({ ...parsed, time: "09:00" }, targets, "a", "R"));
    expect(merged.triggers[0]).toMatchObject({ id: "matin", at: ["09:00:00", "15:00:00"] });
    expect(merged.triggers[1].enabled).toBe(false);
    expect(merged.conditions.find((c: any) => c.alias === "dc:if:time:2").enabled).toBe(false);
    // Retirer un élément ne désactive pas celui qui prend son rang.
    const removed = mergeConfig(original, buildConfig({ ...parsed, triggers: parsed.triggers.slice(1), conditions: parsed.conditions.filter((c) => !c.off) }, targets, "a", "R"));
    expect(removed.triggers.filter((t: any) => t.enabled === false)).toEqual([]);
    expect(removed.conditions.filter((c: any) => c.enabled === false)).toEqual([]);
    // Deux conditions du même type, la première désactivée dans HA, puis retirée : la seconde
    // prend le repère « dc:if:state:0 » et ne doit pas hériter de « désactivée ».
    const two = full({
      conditions: [
        { kind: "state", entity: "input_boolean.a", state: "on", not: false },
        { kind: "state", entity: "input_boolean.b", state: "on", not: false },
      ],
    });
    const before = buildConfig(two, targets, "a", "R") as Record<string, any>;
    before.conditions.find((c: any) => c.alias === "dc:if:state:0").enabled = false;
    const kept = parseConfig(before)!;
    const after = mergeConfig(before, buildConfig({ ...kept, conditions: kept.conditions.slice(1) }, targets, "a", "R"));
    expect(after.conditions.find((c: any) => c.alias === "dc:if:state:0")).toEqual({ alias: "dc:if:state:0", condition: "state", entity_id: "input_boolean.b", state: "on" });
    // Condition retirée dans l'éditeur : disparaît.
    const fewer = mergeConfig(original, buildConfig(full({ conditions: [] }), targets, "a", "R"));
    expect(fewer.conditions.some((c: any) => String(c.alias).startsWith("dc:if:"))).toBe(false);
  });
});

describe("validité et prochaine exécution", () => {
  it("éléments incomplets refusés", () => {
    expect(triggerValid({ kind: "state", entity: "", to: "on", minutes: 0 })).toBe(false);
    expect(triggerValid({ kind: "state", entity: "x.y", to: "", minutes: 0 })).toBe(false);
    expect(conditionValid({ kind: "numeric", entity: "sensor.x", above: null, below: null })).toBe(false);
    expect(conditionValid({ kind: "numeric", entity: "sensor.x", above: 30, below: 10 })).toBe(false);
    expect(conditionValid({ kind: "time", after: "10:00", before: "10:00" })).toBe(false);
    expect(conditionValid({ kind: "workday", entity: "binary_sensor.workday_sensor" })).toBe(true);
  });

  it("la plus proche des heures ; aucune sans heure fixe", () => {
    const from = new Date("2026-12-07T12:00:00Z"); // lundi
    const next = nextOccurrence(full({ days: [0, 1, 2, 3, 4, 5, 6] }), from, "UTC");
    expect(next?.toISOString()).toBe("2026-12-07T15:00:00.000Z");
    expect(nextOccurrence(full({ timeEnabled: false }), from, "UTC")).toBeUndefined();
  });
});

describe("résumé lisible", () => {
  const ctx: DescribeContext = {
    t: (key, vars) => `${key}${vars ? JSON.stringify(vars) : ""}`,
    name: (id) => ({ "alarm_control_panel.maison": "Alarme", "sensor.robot_battery": "Batterie" })[id] ?? id,
    state: (_id, value) => (value === "armed_away" ? "Armée" : value),
    dayNames: ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."],
  };

  it("déclencheurs et conditions usuels", () => {
    expect(describeTrigger({ trigger: "state", entity_id: "alarm_control_panel.maison", to: "armed_away", for: { minutes: 5 } }, ctx)).toBe(
      'desc_for{"text":"desc_trigger_state{\\"entity\\":\\"Alarme\\",\\"state\\":\\"Armée\\"}","duration":"minutes_short{\\"count\\":5}"}',
    );
    expect(describeTrigger({ trigger: "template", value_template: ZONE_AWAY_TEMPLATE }, ctx)).toBe("desc_trigger_away");
    expect(describeTrigger({ platform: "time", at: ["10:00:00", "15:00"] }, ctx)).toBe('desc_at{"times":"10:00, 15:00"}');
    expect(describeCondition({ condition: "numeric_state", entity_id: "sensor.robot_battery", above: 50 }, ctx)).toBe('desc_cond_above{"entity":"Batterie","value":50}');
    expect(describeCondition({ alias: "dc:if:calendar:0", condition: "state", entity_id: "calendar.f", state: "off" }, ctx)).toBe('desc_cond_calendar{"entity":"calendar.f"}');
    expect(describeCondition("{{ true }}" as never, ctx)).toBe("desc_cond_template");
    expect(describeTrigger({ trigger: "webhook", webhook_id: "secret" }, ctx)).toBe('desc_trigger_other{"type":"webhook"}');
    // « ≠ » de l'éditeur : une seule tournure, pas « si non (si …) ».
    expect(describeCondition(buildConditions([{ kind: "state", entity: "alarm_control_panel.maison", state: "armed_away", not: true }])[0], ctx)).toBe(
      'desc_cond_state_not{"entity":"Alarme","state":"Armée"}',
    );
    // Décalage du soleil : signe sur toute la durée.
    expect(describeTrigger({ trigger: "sun", event: "sunset", offset: "-01:30:00" }, ctx)).toBe('desc_trigger_sun{"event":"desc_sunset"} (-minutes_short{"count":90})');
    expect(describeTrigger({ trigger: "sun", event: "sunrise", offset: { minutes: -30 } }, ctx)).toBe('desc_trigger_sun{"event":"desc_sunrise"} (-minutes_short{"count":30})');
    expect(describeCondition({ condition: "time" }, ctx)).toBe('desc_cond_other{"type":"time"}');
    // Condition « par domaine » des versions récentes de HA (vue sur une vraie installation).
    expect(describeCondition({ condition: "cover.shutter_is_open", target: { entity_id: "sensor.robot_battery" }, options: { for: "00:00:00" } }, ctx)).toBe(
      'desc_cond_other{"type":"cover.shutter_is_open (Batterie)"}',
    );
  });

  it("automatisation : éléments désactivés exclus", () => {
    const text = describeAutomation(
      { triggers: [{ trigger: "time", at: "08:00:00" }, { trigger: "sun", event: "sunset", enabled: false }], conditions: [{ condition: "zone", entity_id: "person.a", zone: "zone.home" }] },
      ctx,
    );
    expect(text).toContain("desc_triggers");
    expect(text).not.toContain("sun");
    expect(text).toContain("desc_cond_zone");
  });
});
