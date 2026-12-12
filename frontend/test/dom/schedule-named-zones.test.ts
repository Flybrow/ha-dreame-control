// @vitest-environment happy-dom
// Planning : « Zones nommées » (zones de nettoyage de l'éditeur de carte) choisies par leur nom ;
// un nom qui n'existe plus sur l'étage reste visible pour être retiré.

import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import type { SimpleSchedule } from "../../src/views/automations";

interface Section extends HTMLElement {
  hass: unknown;
  device: unknown;
  model: unknown;
  localFloor: unknown;
  updateComplete: Promise<boolean>;
  shadowRoot: ShadowRoot;
  _edit(item?: unknown): void;
  _patch(p: Partial<SimpleSchedule>): void;
  _draft?: { schedule: SimpleSchedule };
}

const zone = (id: string, name: string) => ({ id, name, x: 0, y: 0, width: 1000, height: 1000, angle: 0 });

const setup = async (zones = [zone("a1b2c3", "Canapé"), zone("d4e5f6", "Table")]) => {
  const el = document.createElement("dc-schedules-section") as Section;
  el.hass = {
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3 } } },
    language: "fr",
    locale: { language: "fr" },
    user: { is_admin: true },
    callWS: async () => ({ automation: [] }),
    formatEntityState: (_obj: unknown, s: string) => s,
  };
  el.device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } };
  el.model = { floorId: 3, rooms: [] };
  el.localFloor = { zones };
  document.body.append(el);
  await el.updateComplete;
  el._edit();
  await el.updateComplete;
  return el;
};
const buttons = (el: Section) => [...el.shadowRoot.querySelectorAll<HTMLButtonElement>("button")];
const byText = (el: Section, text: string) => buttons(el).find((b) => b.textContent!.trim() === text)!;
const click = async (el: Section, b: HTMLButtonElement) => {
  b.click();
  await el.updateComplete;
};

describe("Planning : zones nommées", () => {
  beforeAll(async () => {
    await loadLanguage({ language: "fr", locale: { language: "fr" } } as HomeAssistant);
    await import("../../src/views/schedules-section");
  });
  afterEach(() => document.body.replaceChildren());

  it("proposées seulement si l'étage en a ; choisies par leur nom, enregistrables dès qu'il y en a une", async () => {
    const el = await setup();
    await click(el, byText(el, "Zones nommées"));
    expect(el._draft!.schedule.mode).toBe("named");
    expect(byText(el, "Enregistrer").disabled).toBe(true);
    await click(el, byText(el, "Table"));
    expect(byText(el, "Table").getAttribute("aria-pressed")).toBe("true");
    expect(el._draft!.schedule.namedZones).toEqual(["Table"]);
    expect(byText(el, "Enregistrer").disabled).toBe(false);
    await click(el, byText(el, "Table"));
    expect(el._draft!.schedule.namedZones).toEqual([]);
    document.body.replaceChildren();
    const bare = await setup([]);
    expect(buttons(bare).some((b) => b.textContent!.trim() === "Zones nommées")).toBe(false);
  });

  it("nom disparu de l'étage (renommé) : affiché avec un avertissement, retirable", async () => {
    const el = await setup();
    el._patch({ mode: "named", namedZones: ["Sofa", "canape"] });
    await el.updateComplete;
    // « canape » désigne bien « Canapé » (comparaison sans accents ni majuscules).
    expect(byText(el, "Canapé").getAttribute("aria-pressed")).toBe("true");
    expect(el.shadowRoot.textContent).toContain("« Sofa » n'existe plus sur cet étage");
    await click(el, byText(el, "Sofa"));
    expect(el._draft!.schedule.namedZones).toEqual(["canape"]);
    expect(el.shadowRoot.textContent).not.toContain("n'existe plus");
  });
});
