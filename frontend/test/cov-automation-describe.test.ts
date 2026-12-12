// Résumé lisible des automatisations (Planning) : formes moins courantes des déclencheurs et
// conditions (jours, durées, seuils, soleil, zones, démarrage de HA, combinaisons « et / ou »).

import { describe, expect, it } from "vitest";
import { describeAutomation, describeCondition, describeTrigger, type DescribeContext } from "../src/views/automation-describe";
import { ZONE_AWAY_TEMPLATE } from "../src/views/presence-rules";

// Traduction factice : la clé suivie de ses variables, pour vérifier la tournure choisie.
const ctx: DescribeContext = {
  t: (key, vars) => `${key}${vars ? JSON.stringify(vars) : ""}`,
  name: (id) => ({ "person.alice": "Alice", "zone.home": "Maison", "sensor.temp": "Température", "binary_sensor.workday": "Jour ouvré" })[id] ?? id,
  state: (_id, value) => (value === "on" ? "Activé" : value === "off" ? "Désactivé" : value),
  dayNames: ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."],
};

describe("déclencheurs", () => {
  it("heure avec jours de la semaine (jour inconnu gardé tel quel)", () => {
    expect(describeTrigger({ trigger: "time", at: "07:30:00", weekday: ["mon", "sun", "xyz"] }, ctx)).toBe('desc_at{"times":"07:30"} (lun., dim., xyz)');
    // Heure non au format hh:mm : texte brut (entrée d'aide « input_datetime »).
    expect(describeTrigger({ trigger: "time", at: "input_datetime.reveil" }, ctx)).toBe('desc_at{"times":"input_datetime.reveil"}');
  });

  it("changement d'état sans valeur cible, et durée en secondes ou en texte", () => {
    expect(describeTrigger({ trigger: "state", entity_id: ["person.alice", "sensor.temp"] }, ctx)).toBe('desc_trigger_changes{"entity":"Alice, Température"}');
    expect(describeTrigger({ trigger: "state", entity_id: "person.alice", to: ["on", "off"], for: 600 }, ctx)).toBe(
      'desc_for{"text":"desc_trigger_state{\\"entity\\":\\"Alice\\",\\"state\\":\\"Activé / Désactivé\\"}","duration":"minutes_short{\\"count\\":10}"}',
    );
    expect(describeTrigger({ trigger: "state", entity_id: "person.alice", to: "on", for: "00:02:30" }, ctx)).toContain('minutes_short{\\"count\\":3}');
  });

  it("durées illisibles ou nulles : pas de « pendant »", () => {
    expect(describeTrigger({ trigger: "state", entity_id: "person.alice", to: "on", for: "abc" }, ctx)).toBe('desc_trigger_state{"entity":"Alice","state":"Activé"}');
    expect(describeTrigger({ trigger: "state", entity_id: "person.alice", to: "on", for: true }, ctx)).toBe('desc_trigger_state{"entity":"Alice","state":"Activé"}');
    expect(describeTrigger({ trigger: "state", entity_id: "person.alice", to: "on", for: { seconds: 10 } }, ctx)).toBe('desc_trigger_state{"entity":"Alice","state":"Activé"}');
    // Durée complète en objet (jours + heures + minutes).
    expect(describeTrigger({ trigger: "state", entity_id: "person.alice", to: "on", for: { days: 1, hours: 1, minutes: 1 } }, ctx)).toContain('\\"count\\":1501');
  });

  it("seuils numériques : entre, au-dessus, au-dessous", () => {
    expect(describeTrigger({ trigger: "numeric_state", entity_id: "sensor.temp", above: 18, below: 25 }, ctx)).toBe('desc_trigger_between{"entity":"Température","above":18,"below":25}');
    expect(describeTrigger({ trigger: "numeric_state", entity_id: "sensor.temp", above: 18 }, ctx)).toBe('desc_trigger_above{"entity":"Température","value":18}');
    expect(describeTrigger({ trigger: "numeric_state", entity_id: "sensor.temp", below: 5, for: "01:05" }, ctx)).toBe(
      'desc_for{"text":"desc_trigger_below{\\"entity\\":\\"Température\\",\\"value\\":5}","duration":"minutes_short{\\"count\\":65}"}',
    );
  });

  it("modèle quelconque, soleil sans décalage et avec décalage positif", () => {
    expect(describeTrigger({ trigger: "template", value_template: "{{ is_state('a.b', 'on') }}" }, ctx)).toBe("desc_trigger_template");
    expect(describeTrigger({ trigger: "sun", event: "sunrise" }, ctx)).toBe('desc_trigger_sun{"event":"desc_sunrise"}');
    expect(describeTrigger({ trigger: "sun", event: "sunset", offset: "+00:15:00" }, ctx)).toBe('desc_trigger_sun{"event":"desc_sunset"} (+minutes_short{"count":15})');
  });

  it("zone (entrée / sortie) et démarrage / arrêt de HA", () => {
    expect(describeTrigger({ trigger: "zone", entity_id: "person.alice", zone: "zone.home", event: "leave" }, ctx)).toBe('desc_trigger_zone_leave{"entity":"Alice","zone":"Maison"}');
    expect(describeTrigger({ trigger: "zone", entity_id: "person.alice", zone: "zone.home", event: "enter" }, ctx)).toBe('desc_trigger_zone_enter{"entity":"Alice","zone":"Maison"}');
    expect(describeTrigger({ trigger: "homeassistant", event: "shutdown" }, ctx)).toBe("desc_trigger_ha_stop");
    expect(describeTrigger({ trigger: "homeassistant", event: "start" }, ctx)).toBe("desc_trigger_ha_start");
  });

  it("type absent ou déclencheur vide : « ? »", () => {
    expect(describeTrigger({}, ctx)).toBe('desc_trigger_other{"type":"?"}');
    expect(describeTrigger(undefined as never, ctx)).toBe('desc_trigger_other{"type":"?"}');
    expect(describeTrigger({ trigger: "light.turned_on", target: { entity_id: ["person.alice"] } }, ctx)).toBe('desc_trigger_other{"type":"light.turned_on (Alice)"}');
  });
});

describe("conditions", () => {
  it("jour ouvré, « pas aujourd'hui » et carte (alias de l'éditeur)", () => {
    expect(describeCondition({ alias: "dc:if:workday:0", condition: "state", entity_id: "binary_sensor.workday", state: "on" }, ctx)).toBe('desc_cond_workday{"entity":"Jour ouvré"}');
    expect(describeCondition({ alias: "dc:not_today", condition: "template", value_template: "{{ x }}" }, ctx)).toBe("cond_not_today");
    expect(describeCondition({ alias: "dc:map", condition: "template", value_template: "{{ x }}" }, ctx)).toBe("desc_cond_map");
  });

  it("état avec durée", () => {
    expect(describeCondition({ condition: "state", entity_id: "person.alice", state: "on", for: { minutes: 2 } }, ctx)).toBe(
      'desc_for{"text":"desc_cond_state{\\"entity\\":\\"Alice\\",\\"state\\":\\"Activé\\"}","duration":"minutes_short{\\"count\\":2}"}',
    );
  });

  it("seuils numériques : entre et au-dessous", () => {
    expect(describeCondition({ condition: "numeric_state", entity_id: "sensor.temp", above: 1, below: 9 }, ctx)).toBe('desc_cond_between{"entity":"Température","above":1,"below":9}');
    expect(describeCondition({ condition: "numeric_state", entity_id: "sensor.temp", below: 9 }, ctx)).toBe('desc_cond_below{"entity":"Température","value":9}');
  });

  it("plage horaire : entre, après, avant, jours seuls", () => {
    expect(describeCondition({ condition: "time", after: "08:00:00", before: "20:00:00" }, ctx)).toBe('desc_cond_time_between{"after":"08:00","before":"20:00"}');
    expect(describeCondition({ condition: "time", after: "08:00", weekday: "sat" }, ctx)).toBe('desc_cond_time_after{"time":"08:00"}, sam.');
    expect(describeCondition({ condition: "time", before: "12:00" }, ctx)).toBe('desc_cond_time_before{"time":"12:00"}');
    expect(describeCondition({ condition: "time", weekday: ["mon", "tue"] }, ctx)).toBe("lun., mar.");
  });

  it("soleil : après, avant, les deux, aucun", () => {
    expect(describeCondition({ condition: "sun", after: "sunset" }, ctx)).toBe('desc_cond_sun_after{"event":"desc_sunset"}');
    expect(describeCondition({ condition: "sun", before: "sunrise" }, ctx)).toBe('desc_cond_sun_before{"event":"desc_sunrise"}');
    expect(describeCondition({ condition: "sun", after: "sunrise", before: "sunset" }, ctx)).toBe('desc_cond_sun_after{"event":"desc_sunrise"}, desc_cond_sun_before{"event":"desc_sunset"}');
    expect(describeCondition({ condition: "sun" }, ctx)).toBe('desc_cond_other{"type":"sun"}');
  });

  it("zone, absence de tous, modèle quelconque", () => {
    expect(describeCondition({ condition: "zone", entity_id: "person.alice", zone: "zone.home" }, ctx)).toBe('desc_cond_zone{"entity":"Alice","zone":"Maison"}');
    expect(describeCondition({ condition: "template", value_template: ZONE_AWAY_TEMPLATE }, ctx)).toBe("cond_away");
    expect(describeCondition({ condition: "template", value_template: "{{ now().hour > 3 }}" }, ctx)).toBe("desc_cond_template");
  });

  it("« non » de plusieurs conditions, « ou » et « et » imbriqués", () => {
    expect(
      describeCondition({ condition: "not", conditions: [{ condition: "zone", entity_id: "person.alice", zone: "zone.home" }, { condition: "sun", after: "sunset" }] }, ctx),
    ).toBe('desc_cond_not{"text":"desc_cond_zone{\\"entity\\":\\"Alice\\",\\"zone\\":\\"Maison\\"} desc_or desc_cond_sun_after{\\"event\\":\\"desc_sunset\\"}"}');
    expect(describeCondition({ condition: "or", conditions: [{ condition: "time", before: "10:00" }, { condition: "time", after: "18:00" }] }, ctx)).toBe(
      '(desc_cond_time_before{"time":"10:00"} desc_or desc_cond_time_after{"time":"18:00"})',
    );
    expect(describeCondition({ condition: "and", conditions: { condition: "time", before: "10:00" } }, ctx)).toBe('(desc_cond_time_before{"time":"10:00"})');
  });

  it("condition sans type : « ? »", () => {
    expect(describeCondition({}, ctx)).toBe('desc_cond_other{"type":"?"}');
  });
});

describe("automatisation complète", () => {
  it("sans configuration : texte vide", () => {
    expect(describeAutomation(undefined, ctx)).toBe("");
  });

  it("anciennes clés au singulier, plusieurs déclencheurs et conditions joints", () => {
    const text = describeAutomation(
      {
        trigger: [{ platform: "homeassistant", event: "start" }, { platform: "sun", event: "sunset" }],
        condition: [{ condition: "time", before: "10:00" }, { condition: "sun", after: "sunrise" }, { condition: "zone", enabled: false }],
      },
      ctx,
    );
    expect(text).toBe(
      'desc_triggers{"list":"desc_trigger_ha_start desc_or desc_trigger_sun{\\"event\\":\\"desc_sunset\\"}"} · desc_conditions{"list":"desc_cond_time_before{\\"time\\":\\"10:00\\"} desc_and desc_cond_sun_after{\\"event\\":\\"desc_sunrise\\"}"}',
    );
  });

  it("conditions seules (pas de déclencheur) ; éléments nuls ignorés", () => {
    expect(describeAutomation({ triggers: [null], conditions: [{ condition: "time", after: "09:00" }] }, ctx)).toBe(
      'desc_conditions{"list":"desc_cond_time_after{\\"time\\":\\"09:00\\"}"}',
    );
  });
});
