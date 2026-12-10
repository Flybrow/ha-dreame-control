// @vitest-environment happy-dom
// Planning : « Plus de déclencheurs », « Plus de conditions » dans l'éditeur, et résumé lisible
// d'une automatisation personnalisée.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";

interface Section extends HTMLElement {
  hass: unknown;
  device: unknown;
  updateComplete: Promise<boolean>;
  shadowRoot: ShadowRoot;
  _edit(item?: unknown): void;
  _items?: unknown[];
}

const ent = (entity_id: string, state: string, attributes: Record<string, unknown> = {}) => ({ entity_id, state, attributes, last_changed: "", last_updated: "" });

const setup = async () => {
  const el = document.createElement("dc-schedules-section") as Section;
  el.hass = {
    states: {
      "vacuum.robot": ent("vacuum.robot", "docked"),
      "alarm_control_panel.maison": ent("alarm_control_panel.maison", "disarmed", { friendly_name: "Alarme" }),
      "sensor.robot_battery": ent("sensor.robot_battery", "80", { friendly_name: "Batterie", unit_of_measurement: "%" }),
    },
    language: "fr",
    locale: { language: "fr" },
    user: { is_admin: true },
    callWS: vi.fn(async () => ({ automation: [] })),
    formatEntityState: (_obj: unknown, s: string) => s,
  };
  el.device = { entry_id: "e1", name: "Robot", entities: { vacuum: { vacuum: "vacuum.robot" } } };
  document.body.append(el);
  await el.updateComplete;
  return el;
};

const $$ = (el: Section, sel: string) => [...el.shadowRoot.querySelectorAll(sel)] as HTMLElement[];
const saveButton = (el: Section) => $$(el, "button").find((b) => b.textContent!.trim() === "Enregistrer") as HTMLButtonElement;
/** Menu « Plus de … » n° `menu` (0 déclencheurs, 1 conditions) : clic sur le type. */
const choose = async (el: Section, menu: number, kind: string) => {
  const details = $$(el, "details.add-menu")[menu];
  details.setAttribute("open", "");
  (details.querySelector(`button[data-kind=${kind}]`) as HTMLButtonElement).click();
  await el.updateComplete;
  expect(details.hasAttribute("open")).toBe(false);
};
const kinds = (el: Section, menu: number) => [...$$(el, "details.add-menu")[menu].querySelectorAll("button")].map((b) => b.textContent!.trim());
const type = async (el: Section, input: HTMLInputElement, value: string) => {
  input.value = value;
  input.dispatchEvent(new Event("change"));
  await el.updateComplete;
};

describe("éditeur : plus de déclencheurs et de conditions", () => {
  beforeAll(async () => {
    await loadLanguage({ language: "fr", locale: { language: "fr" } } as HomeAssistant);
    await import("../../src/views/schedules-section");
  });
  afterEach(() => document.body.replaceChildren());

  it("un déclencheur « état d'une entité » : enregistrable seulement une fois complet", async () => {
    const el = await setup();
    el._edit();
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(false);
    expect($$(el, "details.add-menu > summary")[0].textContent!.trim()).toBe("+ Plus de déclencheurs");
    expect(kinds(el, 0)).toEqual(["Une autre heure", "Quand tout le monde part", "Quand une entité change d'état"]);
    await choose(el, 0, "state");
    expect($$(el, ".extra")).toHaveLength(1);
    expect(saveButton(el).disabled).toBe(true);
    expect(el.shadowRoot.querySelector(".extra .warn")!.textContent).toBe("À compléter.");
    const [entity, to] = $$(el, ".extra input") as HTMLInputElement[];
    await type(el, entity, "alarm_control_panel.maison");
    await type(el, to, "armed_away");
    expect(saveButton(el).disabled).toBe(false);
    // Suggestions d'états de l'entité choisie.
    expect($$(el, ".extra datalist option").map((o) => (o as HTMLOptionElement).value)).toContain("armed_away");
  });

  it("« Une autre heure » ajoute une heure ; heure fixe désactivée sans autre déclencheur : pas enregistrable", async () => {
    const el = await setup();
    el._edit();
    await el.updateComplete;
    await choose(el, 0, "time");
    const times = $$(el, ".times input[type=time]") as HTMLInputElement[];
    // Une heure après la première, jamais la même (HA déclencherait deux fois).
    expect(times.map((t) => t.value)).toEqual(["10:00", "11:00"]);
    times[1].value = "10:00";
    times[1].dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(true);
    times[1].value = "15:00";
    times[1].dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(false);
    ($$(el, "label.check .switch")[0] as HTMLButtonElement).click();
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(true);
    expect(el.shadowRoot.textContent).toContain("Ajoutez au moins un déclencheur.");
  });

  it("une condition numérique : bornes vérifiées", async () => {
    const el = await setup();
    el._edit();
    await el.updateComplete;
    expect($$(el, "details.add-menu > summary")[1].textContent!.trim()).toBe("+ Plus de conditions");
    await choose(el, 1, "numeric");
    const [entity, above] = $$(el, ".extra input") as HTMLInputElement[];
    await type(el, entity, "sensor.robot_battery");
    expect(saveButton(el).disabled).toBe(true);
    await type(el, above, "50");
    expect(saveButton(el).disabled).toBe(false);
  });

  it("présence modifiée dans HA : « tout le monde part » n'est pas proposé", async () => {
    const el = await setup();
    el._edit();
    await el.updateComplete;
    (el as unknown as { _patch(p: object): void })._patch({ presence: "skip", presenceEntities: null });
    await el.updateComplete;
    expect(kinds(el, 0)).toEqual(["Une autre heure", "Quand une entité change d'état"]);
  });

  it("« tout le monde part » ajouté, puis présence remise sur sa règle modifiée dans HA : pas enregistrable", async () => {
    const el = await setup();
    el._edit();
    await el.updateComplete;
    await choose(el, 0, "away");
    expect(saveButton(el).disabled).toBe(false);
    (el as unknown as { _patch(p: object): void })._patch({ presence: "skip", presenceEntities: null });
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(true);
    expect(el.shadowRoot.textContent).toContain("suit la règle de présence, modifiée dans Home Assistant");
  });

  it("automatisation personnalisée : déclencheurs et conditions en clair", async () => {
    const el = await setup();
    // Liste chargée (vide) d'abord : sinon ce chargement remplacerait celle du test.
    await vi.waitFor(() => expect(el._items).toBeDefined());
    el._items = [
      {
        entityId: "automation.depart",
        id: "d",
        name: "Départ",
        enabled: true,
        config: {
          triggers: [{ trigger: "state", entity_id: "alarm_control_panel.maison", to: "armed_away" }],
          conditions: [{ condition: "numeric_state", entity_id: "sensor.robot_battery", above: 30 }],
          actions: [{ action: "vacuum.start" }],
        },
      },
    ];
    await el.updateComplete;
    expect($$(el, ".item .sub")[0].textContent).toBe("Personnalisée · Déclencheurs : quand Alarme passe à armed_away · Conditions : si Batterie > 30");
  });
});
