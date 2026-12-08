// Présence des programmations : zone Maison par défaut, ou entités choisies.

import { describe, expect, it } from "vitest";
import { buildConfig, mergeConfig, newSchedule, parseConfig, presencePatch, type SimpleSchedule } from "../src/views/automations";
import type { HomeAssistant } from "../src/ha-types";
import {
  awayTemplate,
  entitiesOfCondition,
  entitiesOfTemplate,
  OLD_ZONE_AWAY_TEMPLATE,
  presenceCandidates,
  presentNow,
  ZONE_AWAY_TEMPLATE,
} from "../src/views/presence-rules";

const targets = { vacuum: "vacuum.robot", suction: "select.robot_suction_level", history: "sensor.robot_cleaning_history" };
const schedule = (patch: Partial<SimpleSchedule>): SimpleSchedule => ({ ...newSchedule(), ...patch });
const states = (list: Array<[string, string, Record<string, unknown>?]>) =>
  ({
    states: Object.fromEntries(list.map(([id, state, attributes]) => [id, { entity_id: id, state, attributes: attributes ?? {} }])),
  }) as unknown as HomeAssistant;

describe("away template", () => {
  it("uses the Home zone when no entity is chosen", () => {
    expect(awayTemplate([])).toBe(ZONE_AWAY_TEMPLATE);
    expect(entitiesOfTemplate(ZONE_AWAY_TEMPLATE)).toEqual([]);
    expect(entitiesOfTemplate(OLD_ZONE_AWAY_TEMPLATE)).toEqual([]);
  });

  it("lists the chosen entities and reads them back", () => {
    const template = awayTemplate(["person.alex", "binary_sensor.salon_presence", "person.alex", "bad id"]);
    expect(template).toBe(
      "{{ ['person.alex', 'binary_sensor.salon_presence'] | map('states') | select('in', ['home', 'on', 'unknown', 'unavailable']) | list | count == 0 }}",
    );
    expect(entitiesOfTemplate(template)).toEqual(["person.alex", "binary_sensor.salon_presence"]);
  });

  it("does not recognise a template changed in Home Assistant", () => {
    expect(entitiesOfTemplate("{{ is_state('person.alex', 'not_home') }}")).toBeNull();
    expect(entitiesOfCondition({ condition: "numeric_state", entity_id: "zone.travail", below: 1 })).toBeNull();
    expect(entitiesOfCondition({ condition: "state", entity_id: "person.alex", state: "not_home" })).toBeNull();
  });
});

describe("schedules with chosen presence entities", () => {
  const chosen = ["person.alex", "binary_sensor.salon_presence"];

  it("round-trips 'skip if someone is home' and 'wait' with entities", () => {
    for (const presence of ["skip", "wait"] as const) {
      const config = buildConfig(schedule({ presence, presenceEntities: chosen }), targets, "id1", "R");
      const parsed = parseConfig(config as Record<string, any>);
      expect(parsed?.presence).toBe(presence);
      expect(parsed?.presenceEntities).toEqual(chosen);
    }
  });

  it("keeps the Home zone condition when no entity is chosen", () => {
    const config = buildConfig(schedule({ presence: "skip" }), targets, "id1", "R") as Record<string, any>;
    expect(config.conditions[0]).toEqual({ alias: "dc:away", condition: "numeric_state", entity_id: "zone.home", below: 1 });
    expect(parseConfig(config)?.presenceEntities).toEqual([]);
  });

  it("applies a new choice of entities when saving again", () => {
    for (const presence of ["skip", "wait"] as const) {
      const old = buildConfig(schedule({ presence }), targets, "id1", "R") as Record<string, any>;
      const merged = mergeConfig(old, buildConfig(schedule({ presence, presenceEntities: chosen }), targets, "id1", "R"));
      expect(parseConfig(merged)?.presenceEntities).toEqual(chosen);
      // Et retour à la zone Maison.
      const back = mergeConfig(merged, buildConfig(schedule({ presence }), targets, "id1", "R"));
      expect(parseConfig(back)?.presenceEntities).toEqual([]);
    }
  });

  it("keeps a presence condition changed in Home Assistant", () => {
    const old = buildConfig(schedule({ presence: "skip" }), targets, "id1", "R") as Record<string, any>;
    old.conditions[0] = { alias: "dc:away", condition: "state", entity_id: "person.alex", state: "not_home" };
    const parsed = parseConfig(old)!;
    expect(parsed.presenceEntities).toBeNull();
    const merged = mergeConfig(old, buildConfig(parsed, targets, "id1", "R"), parsed.presenceEntities === null);
    expect(merged.conditions[0]).toEqual(old.conditions[0]);
  });

  it("replaces a condition changed in Home Assistant once entities are chosen again here", () => {
    for (const presence of ["skip", "wait"] as const) {
      const old = buildConfig(schedule({ presence }), targets, "id1", "R") as Record<string, any>;
      if (presence === "skip") old.conditions[0] = { alias: "dc:away", condition: "state", entity_id: "person.alex", state: "not_home" };
      else old.actions[0].wait_template = "{{ is_state('person.alex', 'not_home') }}";
      const parsed = parseConfig(old)!;
      expect(parsed.presenceEntities).toBeNull();
      const again = { ...parsed, presenceEntities: chosen };
      const merged = mergeConfig(old, buildConfig(again, targets, "id1", "R"), again.presenceEntities === null);
      expect(parseConfig(merged)?.presenceEntities).toEqual(chosen);
    }
  });

  it("keeps a presence condition disabled in Home Assistant disabled when regenerated", () => {
    const old = buildConfig(schedule({ presence: "skip" }), targets, "id1", "R") as Record<string, any>;
    old.conditions[0].enabled = false;
    const parsed = parseConfig(old)!;
    expect(parsed.presenceEntities).toEqual([]);
    const merged = mergeConfig(old, buildConfig({ ...parsed, presenceEntities: chosen }, targets, "id1", "R"));
    expect(merged.conditions[0].enabled).toBe(false);
    expect(parseConfig(merged)?.presenceEntities).toEqual(chosen);
  });

  it("treats a Home zone condition with extra meaning (attribute, upper bound) as changed in Home Assistant", () => {
    expect(entitiesOfCondition({ condition: "numeric_state", entity_id: "zone.home", below: 1, attribute: "x" })).toBeNull();
    expect(entitiesOfCondition({ condition: "numeric_state", entity_id: "zone.home", below: 1, above: -5 })).toBeNull();
    expect(entitiesOfCondition({ alias: "dc:away", enabled: false, condition: "numeric_state", entity_id: "zone.home", below: 1 })).toEqual([]);
  });
});

describe("presenceCandidates and presentNow", () => {
  const hass = states([
    ["person.alex", "home", { friendly_name: "Alex" }],
    ["person.sam", "not_home", { friendly_name: "Sam" }],
    ["device_tracker.phone", "home", { friendly_name: "Phone" }],
    ["binary_sensor.salon_presence", "off", { friendly_name: "Salon", device_class: "occupancy" }],
    ["binary_sensor.door", "on", { friendly_name: "Door", device_class: "door" }],
    ["light.kitchen", "on", { friendly_name: "Kitchen" }],
  ]);

  it("offers people first, then trackers and presence sensors only", () => {
    expect(presenceCandidates(hass).map((c) => c.id)).toEqual(["person.alex", "person.sam", "device_tracker.phone", "binary_sensor.salon_presence"]);
  });

  it("names who is home (Home zone) or which chosen entity shows a presence", () => {
    expect(presentNow(hass, [])).toEqual(["Alex"]);
    expect(presentNow(hass, ["person.sam", "binary_sensor.salon_presence"])).toEqual([]);
    expect(presentNow(hass, ["device_tracker.phone", "sensor.gone"])).toEqual(["Phone", "sensor.gone"]);
  });
});

describe("presencePatch (presence mode change in the editor)", () => {
  const custom = schedule({ presence: "skip", presenceEntities: null });

  it("does nothing when the active mode is touched again, so a custom condition is kept", () => {
    expect(presencePatch(custom, "skip", custom)).toBeUndefined();
  });

  it("uses the Home zone in another mode, and finds the custom condition again in its own mode", () => {
    const waiting = { ...custom, ...presencePatch(custom, "wait", custom) };
    expect(waiting.presenceEntities).toEqual([]);
    const back = { ...waiting, ...presencePatch(waiting, "skip", custom) };
    expect(back).toMatchObject({ presence: "skip", presenceEntities: null });
  });

  it("keeps the entities chosen in the editor across mode changes", () => {
    const chosen = schedule({ presence: "skip", presenceEntities: ["person.alex"] });
    const any = { ...chosen, ...presencePatch(chosen, "any") };
    expect({ ...any, ...presencePatch(any, "wait") }.presenceEntities).toEqual(["person.alex"]);
  });
});
