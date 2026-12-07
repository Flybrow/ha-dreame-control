// Bascule depuis Dreame Vacuum : automatisations qui visent les anciens identifiants Dreame Control.

import { describe, expect, it } from "vitest";
import { affectedAutomations, doneRenames, migrationState, retargetAutomation, retargetConfig } from "../src/views/migration-rules";

const renames = [
  { from: "vacuum.robot_2", to: "vacuum.robot" },
  { from: "sensor.robot_cleaning_history_2", to: "sensor.robot_cleaning_history" },
];

const schedule = () => ({
  id: "dreame_control_abc",
  alias: "Cuisine",
  description: "Gardée",
  conditions: [
    { alias: "dc:map", condition: "template", value_template: "{{ state_attr('vacuum.robot_2', 'selected_map_id') | int(-1) == 3 }}" },
    { alias: "dc:not_today", condition: "template", value_template: "{{ states('sensor.robot_cleaning_history_2') }}" },
  ],
  actions: [{ alias: "dc:clean", action: "dreame_control.vacuum_clean_segment", target: { entity_id: "vacuum.robot_2" }, data: { segments: [1] } }],
});

describe("retargetConfig", () => {
  it("réécrit cibles et modèles, garde tout le reste", () => {
    const { config, changed } = retargetConfig(schedule(), renames);
    expect(changed).toBe(true);
    expect(config.actions[0].target.entity_id).toBe("vacuum.robot");
    expect(config.conditions[0].value_template).toBe("{{ state_attr('vacuum.robot', 'selected_map_id') | int(-1) == 3 }}");
    expect(config.conditions[1].value_template).toContain("sensor.robot_cleaning_history'");
    expect(config.description).toBe("Gardée");
    expect(config.actions[0].data).toEqual({ segments: [1] });
  });

  it("identifiant entier seulement : « vacuum.robot_22 » et « xvacuum.robot_2 » ne sont pas touchés", () => {
    const { config, changed } = retargetConfig({ a: "vacuum.robot_22", b: "my.xvacuum.robot_2", c: ["vacuum.robot_2"] }, renames);
    expect(changed).toBe(true);
    expect(config).toEqual({ a: "vacuum.robot_22", b: "my.xvacuum.robot_2", c: ["vacuum.robot"] });
  });

  it("modèles « states.domaine.objet » et states('…') réécrits aussi", () => {
    const { config } = retargetConfig(
      {
        a: "{{ states.vacuum.robot_2.state }}",
        b: "{{ states('vacuum.robot_2') }}",
        c: "{{ states['vacuum.robot_2'].state }}",
        d: "{{ states.vacuum.robot_20.state }}",
        e: "{{ mystates.vacuum.robot_2 }}",
      },
      renames,
    );
    expect(config).toEqual({
      a: "{{ states.vacuum.robot.state }}",
      b: "{{ states('vacuum.robot') }}",
      c: "{{ states['vacuum.robot'].state }}",
      // Identifiant plus long au même préfixe, ou « states » qui n'est pas un mot entier : intacts.
      d: "{{ states.vacuum.robot_20.state }}",
      e: "{{ mystates.vacuum.robot_2 }}",
    });
  });

  it("une seule passe : un nouvel identifiant n'est jamais réécrit à son tour", () => {
    const chain = [
      { from: "vacuum.a", to: "vacuum.b" },
      { from: "vacuum.b", to: "vacuum.c" },
    ];
    expect(retargetConfig({ x: "vacuum.a and vacuum.b" }, chain).config).toEqual({ x: "vacuum.b and vacuum.c" });
  });

  it("rien à réécrire : même objet, changed = false", () => {
    const original = { target: { entity_id: "vacuum.other" } };
    const res = retargetConfig(original, renames);
    expect(res.changed).toBe(false);
    expect(res.config).toBe(original);
  });
});

describe("affectedAutomations", () => {
  it("avec identifiant : réécrites ; YAML sans identifiant : à la main ; sans lien : ignorées", () => {
    const { editable, manual } = affectedAutomations(
      [
        { id: "a", name: "A", config: schedule() },
        { name: "B (yaml)", config: schedule() },
        { id: "c", name: "C", config: { target: { entity_id: "vacuum.other" } } },
        { id: "d", name: "D" },
      ],
      renames,
    );
    expect(editable.map((e) => e.automation.name)).toEqual(["A"]);
    expect(editable[0].config.actions[0].target.entity_id).toBe("vacuum.robot");
    expect(manual.map((m) => m.name)).toEqual(["B (yaml)"]);
  });
});

describe("doneRenames", () => {
  it("un renommage en échec n'est pas reporté dans les automatisations", () => {
    expect(doneRenames(renames, [{ entity: "vacuum.robot_2" }])).toEqual([renames[1]]);
  });
});

describe("migrationState", () => {
  const base = { busy: false, renames: 3, automationsLoaded: true, automationsError: false };

  it("pas de bascule tant que la liste des automatisations n'est pas chargée", () => {
    expect(migrationState({ ...base, automationsLoaded: false })).toBe("loading");
    expect(migrationState(base)).toBe("ready");
  });

  it("liste illisible : bascule seulement avec une confirmation explicite", () => {
    expect(migrationState({ ...base, automationsLoaded: false, automationsError: true })).toBe("without_automations");
  });

  it("rien à renommer, ou déjà en cours", () => {
    expect(migrationState({ ...base, renames: 0 })).toBe("nothing");
    expect(migrationState({ ...base, busy: true })).toBe("busy");
  });
});

describe("retargetAutomation", () => {
  const config = () => ({ id: "a", actions: [{ target: { entity_id: "vacuum.robot_2" } }] });

  it("réécrite seulement s'il y a quelque chose à changer", async () => {
    const saved: unknown[] = [];
    const api = { get: async () => config(), save: async (_id: string, c: unknown) => saved.push(c) };
    expect(await retargetAutomation("a", renames, api)).toBe("updated");
    expect(saved).toHaveLength(1);
    const done = { get: async () => ({ id: "a", actions: [{ target: { entity_id: "vacuum.robot" } }] }), save: async () => saved.push(1) };
    expect(await retargetAutomation("a", renames, done)).toBe("unchanged");
    expect(saved).toHaveLength(1);
  });

  it("introuvable dans l'éditeur (404 : YAML / paquet) : à modifier à la main, pas un échec", async () => {
    const api = { get: async () => Promise.reject({ error: "Not found", status_code: 404 }), save: async () => undefined };
    expect(await retargetAutomation("a", renames, api)).toBe("manual");
  });

  it("autre erreur de lecture ou d'écriture : échec", async () => {
    const readFails = { get: async () => Promise.reject({ error: "boom", status_code: 500 }), save: async () => undefined };
    expect(await retargetAutomation("a", renames, readFails)).toBe("failed");
    const writeFails = { get: async () => config(), save: async () => Promise.reject(new Error("refus")) };
    expect(await retargetAutomation("a", renames, writeFails)).toBe("failed");
  });
});
