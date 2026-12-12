// @vitest-environment happy-dom
// Planning : résumé lisible de chaque programmation dans la liste (jours, quoi, passages,
// réglages, présence, autre étage, pièces à réenregistrer, ajouts faits dans HA,
// automatisation personnalisée).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import { newSchedule, type RobotAutomation, type SimpleSchedule } from "../../src/views/automations";
import { newCondition } from "../../src/views/schedule-rules";

interface Section extends HTMLElement {
  hass: unknown;
  device: unknown;
  model: unknown;
  updateComplete: Promise<boolean>;
  shadowRoot: ShadowRoot;
  _items?: RobotAutomation[];
  _listOpen: boolean;
}

const ent = (entity_id: string, state: string, attributes: Record<string, unknown> = {}) => ({ entity_id, state, attributes, last_changed: "", last_updated: "" });
const room = (id: number, name: string, order: number, hidden = false) => ({ id, name, order, hidden });

const simple = (patch: Partial<SimpleSchedule>): SimpleSchedule => ({ ...newSchedule(), ...patch });
const item = (name: string, s: SimpleSchedule | undefined, extra: Partial<RobotAutomation> = {}): RobotAutomation => ({
  entityId: `automation.${name}`,
  id: name,
  name,
  enabled: true,
  simple: s,
  ...extra,
});

const show = async (items: RobotAutomation[]) => {
  const el = document.createElement("dc-schedules-section") as Section;
  el.hass = {
    states: {
      "vacuum.robot": ent("vacuum.robot", "docked", { selected_map_id: 3, map_list: [3, 4] }),
      "binary_sensor.porte": ent("binary_sensor.porte", "off", { friendly_name: "Porte" }),
    },
    language: "fr",
    locale: { language: "fr" },
    user: { is_admin: true },
    callWS: vi.fn(async () => ({ automation: [] })),
    formatEntityState: (_obj: unknown, s: string) => s,
  };
  el.device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } };
  el.model = { floorId: 3, mapId: 3, rooms: [room(1, "Cuisine", 2), room(2, "Salon", 1), room(5, "Cave", 3, true)] };
  document.body.append(el);
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
  el._items = items;
  el._listOpen = true;
  await el.updateComplete;
  return [...el.shadowRoot.querySelectorAll(".list .item")].map((row) => ({
    title: row.querySelector(".title")!.textContent!.trim(),
    sub: row.querySelector(".sub")!.textContent!.trim(),
  }));
};

beforeAll(async () => {
  await loadLanguage({ language: "fr", locale: { language: "fr" } } as HomeAssistant);
  await import("../../src/views/schedules-section");
});
afterEach(() => {
  document.body.replaceChildren();
});

describe("Planning : résumé des programmations", () => {
  it("pièces, zones, zones nommées, tout ; passages, aspiration et réglages ; présence, pas aujourd'hui", async () => {
    const rows = await show([
      item("pieces", simple({ mode: "rooms", rooms: [2, 1], mapId: 3, repeats: 2, suction: "turbo", settings: { mop: "on" } })),
      item("zones", simple({ mode: "zone", zones: [[0, 0, 10, 10], [5, 5, 20, 20]], mapId: 3, days: [0, 1, 2, 3, 4, 5, 6], presence: "skip" })),
      item("nommees", simple({ mode: "named", namedZones: ["Table", "Canapé"], presence: "wait", notToday: true })),
      item("tout", simple({ timeEnabled: true, time: "08:30", extraTimes: ["18:00"], days: [5, 6] })),
    ]);
    expect(rows).toMatchInlineSnapshot(`
      [
        {
          "sub": "lun., mar., mer., jeu., ven. · Salon, Cuisine · 2 passages · 2 réglage(s)",
          "title": "10:00 · pieces",
        },
        {
          "sub": "Tous les jours · 2 zone(s) · si personne n'est là",
          "title": "10:00 · zones",
        },
        {
          "sub": "lun., mar., mer., jeu., ven. · Table, Canapé · attend que la maison soit vide · pas deux fois par jour",
          "title": "10:00 · nommees",
        },
        {
          "sub": "sam., dim. · Nettoyage complet · à 18:00",
          "title": "08:30 · tout",
        },
      ]
    `);
  });

  it("autre étage : numéros de pièce, mention de l'autre carte ; complet en plusieurs passages, pièces changées : à réenregistrer", async () => {
    const rows = await show([
      item("autre", simple({ mode: "rooms", rooms: [1, 7], mapId: 4 })),
      item("complet", simple({ mode: "all", repeats: 2, rooms: [1], mapId: 3 })),
      item("complet-a-jour", simple({ mode: "all", repeats: 2, rooms: [2, 1], mapId: 3 })),
    ]);
    expect(rows).toMatchInlineSnapshot(`
      [
        {
          "sub": "lun., mar., mer., jeu., ven. · #1, #7 · autre carte : ne part que si elle est sélectionnée",
          "title": "10:00 · autre",
        },
        {
          "sub": "lun., mar., mer., jeu., ven. · Nettoyage complet · pièces modifiées depuis : à réenregistrer · 2 passages",
          "title": "10:00 · complet",
        },
        {
          "sub": "lun., mar., mer., jeu., ven. · Nettoyage complet · 2 passages",
          "title": "10:00 · complet-a-jour",
        },
      ]
    `);
  });

  it("déclencheurs et conditions ajoutés, ajouts faits dans HA, automatisation personnalisée", async () => {
    const cond = { ...newCondition("state"), entity: "binary_sensor.porte", state: "off" };
    const rows = await show([
      item("extras", simple({ conditions: [cond as never] })),
      item("complete-dans-ha", undefined, {
        editable: { schedule: simple({}), foreign: { triggers: [], conditions: [{ condition: "state", entity_id: "binary_sensor.porte", state: "on" }] } } as never,
      }),
      item("perso", undefined, { config: { triggers: [{ trigger: "time", at: "07:00" }], conditions: [], actions: [] } }),
      item("perso-vide", undefined, { config: { triggers: [], conditions: [], actions: [] } }),
    ]);
    expect(rows).toMatchInlineSnapshot(`
      [
        {
          "sub": "lun., mar., mer., jeu., ven. · Nettoyage complet · si Porte est off",
          "title": "10:00 · extras",
        },
        {
          "sub": "lun., mar., mer., jeu., ven. · Nettoyage complet · Ajouté dans HA : Conditions : si Porte est on",
          "title": "10:00 · complete-dans-ha",
        },
        {
          "sub": "Personnalisée · Déclencheurs : à 07:00",
          "title": "perso",
        },
        {
          "sub": "Automatisation personnalisée : à modifier dans Home Assistant",
          "title": "perso-vide",
        },
      ]
    `);
  });
});
