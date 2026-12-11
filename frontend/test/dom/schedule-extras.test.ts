// @vitest-environment happy-dom
// Planning : déclencheurs et conditions d'une programmation (bases dans l'éditeur, « Plus de … »
// dans l'éditeur de HA), et résumé lisible d'une automatisation personnalisée.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import { newCondition, newTrigger } from "../../src/views/schedule-rules";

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
  el.device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } };
  document.body.append(el);
  await el.updateComplete;
  return el;
};

const $$ = (el: Section, sel: string) => [...el.shadowRoot.querySelectorAll(sel)] as HTMLElement[];
const saveButton = (el: Section) => $$(el, "button").find((b) => b.textContent!.trim() === "Enregistrer") as HTMLButtonElement;
const type = async (el: Section, input: HTMLInputElement, value: string) => {
  input.value = value;
  input.dispatchEvent(new Event("change"));
  await el.updateComplete;
};

describe("éditeur : déclencheurs et conditions", () => {
  beforeAll(async () => {
    await loadLanguage({ language: "fr", locale: { language: "fr" } } as HomeAssistant);
    await import("../../src/views/schedules-section");
  });
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  /** Nouvelle programmation ouverte, avec des éléments déjà présents (ajoutés avant). */
  const editWith = async (patch: Record<string, unknown> = {}) => {
    const el = await setup();
    el._edit();
    await el.updateComplete;
    if (Object.keys(patch).length) {
      (el as unknown as { _patch(p: object): void })._patch(patch);
      await el.updateComplete;
    }
    return el;
  };
  const moreButton = (el: Section, text: string) => $$(el, "button").find((b) => b.textContent!.trim() === text) as HTMLButtonElement | undefined;

  it("création : les bases seulement ; « Plus de déclencheurs / conditions » enregistrent puis ouvrent l'éditeur de HA", async () => {
    const el = await editWith();
    expect($$(el, ".extra")).toHaveLength(0);
    expect(el.shadowRoot.querySelector("details.add-menu")).toBeNull();
    const pushState = vi.spyOn(history, "pushState").mockImplementation(() => undefined);
    const hass = el.hass as { callApi?: unknown; callWS: unknown; states: Record<string, unknown> };
    // HA : l'automatisation enregistrée apparaît, étiquette et catégorie « Dreame Control » existent.
    const callApi = vi.fn(async (_method: string, _path: string, config: { id: string }) => {
      hass.states["automation.nouvelle"] = { entity_id: "automation.nouvelle", state: "on", attributes: { id: config.id } };
      return {};
    });
    hass.callApi = callApi;
    hass.callWS = vi.fn(async (msg: { type: string }) => {
      if (msg.type === "config/label_registry/list") return [{ label_id: "l", name: "Dreame Control" }];
      if (msg.type === "config/category_registry/list") return [{ category_id: "c", name: "Dreame Control" }];
      if (msg.type === "config/entity_registry/get") return { entity_id: "automation.nouvelle", platform: "automation", unique_id: "x", labels: ["l"], categories: { automation: "c" } };
      return { automation: [] };
    });
    moreButton(el, "Plus de déclencheurs")!.click();
    await vi.waitFor(() => expect(pushState).toHaveBeenCalled());
    const [method, path, config] = callApi.mock.calls[0] as unknown as [string, string, { id: string; triggers: unknown[] }];
    expect(method).toBe("POST");
    expect(path).toBe(`config/automation/config/${config.id}`);
    expect(config.triggers).toEqual([{ trigger: "time", at: "10:00:00", weekday: ["mon", "tue", "wed", "thu", "fri"] }]);
    expect(pushState.mock.calls[0][2]).toBe(`/config/automation/edit/${config.id}`);
    expect(moreButton(el, "Plus de conditions")).toBeUndefined(); // éditeur fermé
  });

  it("« Plus de … » : rangement refusé par HA, message gardé à l'écran plutôt que de partir", async () => {
    const el = await editWith();
    const pushState = vi.spyOn(history, "pushState").mockImplementation(() => undefined);
    const hass = el.hass as { callApi?: unknown; callWS: unknown };
    hass.callApi = vi.fn(async () => ({}));
    hass.callWS = vi.fn(async (msg: { type: string }) => {
      if (msg.type === "config/label_registry/list") throw new Error("étiquettes indisponibles");
      return { automation: [] };
    });
    moreButton(el, "Plus de conditions")!.click();
    await vi.waitFor(async () => {
      await el.updateComplete;
      expect(el.shadowRoot.textContent).toContain("étiquettes indisponibles");
    });
    expect(pushState).not.toHaveBeenCalled();
  });

  it("« Plus de … » indisponible tant que la programmation n'est pas enregistrable", async () => {
    const el = await editWith({ days: [] });
    expect(moreButton(el, "Plus de déclencheurs")!.disabled).toBe(true);
    expect(moreButton(el, "Plus de conditions")!.disabled).toBe(true);
    expect(saveButton(el).disabled).toBe(true);
  });

  it("déclencheur « état d'une entité » déjà présent : modifiable, enregistrable seulement une fois complet", async () => {
    const el = await editWith({ triggers: [newTrigger("state")] });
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

  it("« Heure fixe » : à couper seulement s'il reste un autre déclencheur", async () => {
    // Nouvelle programmation : rien d'autre que l'heure, pas d'interrupteur (sinon plus rien à ajouter ici).
    const plain = await editWith();
    expect($$(plain, "label.check").some((l) => l.textContent!.includes("À heure fixe"))).toBe(false);
    document.body.replaceChildren();
    const el = await editWith({ triggers: [{ kind: "state", entity: "alarm_control_panel.maison", to: "armed_away", minutes: 0 }] });
    const toggle = $$(el, "label.check").find((l) => l.textContent!.includes("À heure fixe"))!.querySelector(".switch") as HTMLButtonElement;
    toggle.click();
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(false);
    // Le déclencheur retiré : plus aucun, pas enregistrable ; l'interrupteur reste pour remettre l'heure.
    (el as unknown as { _patch(p: object): void })._patch({ triggers: [] });
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(true);
    expect(el.shadowRoot.textContent).toContain("Ajoutez au moins un déclencheur.");
    expect($$(el, "label.check").some((l) => l.textContent!.includes("À heure fixe"))).toBe(true);
  });

  it("autres heures déjà présentes : jamais deux fois la même", async () => {
    const el = await editWith({ extraTimes: ["11:00"] });
    const times = $$(el, ".times input[type=time]") as HTMLInputElement[];
    expect(times.map((t) => t.value)).toEqual(["10:00", "11:00"]);
    times[1].value = "10:00";
    times[1].dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(true);
    times[1].value = "15:00";
    times[1].dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(saveButton(el).disabled).toBe(false);
  });

  it("condition numérique déjà présente : bornes vérifiées", async () => {
    const el = await editWith({ conditions: [newCondition("numeric")] });
    const [entity, above] = $$(el, ".extra input") as HTMLInputElement[];
    await type(el, entity, "sensor.robot_battery");
    expect(saveButton(el).disabled).toBe(true);
    await type(el, above, "50");
    expect(saveButton(el).disabled).toBe(false);
  });

  it("« tout le monde part », puis présence remise sur sa règle modifiée dans HA : pas enregistrable", async () => {
    const el = await editWith({ triggers: [newTrigger("away")] });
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
    // Section repliée à l'ouverture : nombre dans le titre, dépliée par lui.
    const fold = el.shadowRoot.querySelector<HTMLButtonElement>("button.fold")!;
    expect(fold.textContent!.trim()).toBe("Programmations Home Assistant (1)");
    expect($$(el, ".item")).toHaveLength(0);
    fold.click();
    await el.updateComplete;
    expect($$(el, ".item .sub")[0].textContent).toBe("Personnalisée · Déclencheurs : quand Alarme passe à armed_away · Conditions : si Batterie > 30");
  });

  it("retour sur l'onglet (après l'éditeur de HA) : liste relue et de nouveau repliée", async () => {
    const el = await setup();
    const callWS = (el.hass as { callWS: ReturnType<typeof vi.fn> }).callWS;
    await vi.waitFor(() => expect(el._items).toBeDefined());
    const fold = () => el.shadowRoot.querySelector<HTMLButtonElement>("button.fold")!;
    fold().click();
    await el.updateComplete;
    expect(fold().getAttribute("aria-expanded")).toBe("true");
    const reads = callWS.mock.calls.length;
    document.body.replaceChildren();
    document.body.append(el);
    await el.updateComplete;
    expect(fold().getAttribute("aria-expanded")).toBe("false");
    await vi.waitFor(() => expect(callWS.mock.calls.length).toBeGreaterThan(reads));
  });

  it("liste illisible : pas de nombre dans le titre", async () => {
    const el = await setup();
    (el.hass as { callWS: unknown }).callWS = vi.fn(async () => {
      throw new Error("refus");
    });
    document.body.replaceChildren();
    document.body.append(el);
    await vi.waitFor(async () => {
      await el.updateComplete;
      expect(el.shadowRoot.textContent).toContain("refus");
    });
    expect(el.shadowRoot.querySelector("button.fold")!.textContent!.trim()).toBe("Programmations Home Assistant");
  });
});
