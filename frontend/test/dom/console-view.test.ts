// @vitest-environment happy-dom
// Console <dc-console-view> (page Dreame Control) : onglets en haut, carte du logement et
// colonne de cartes pour « Contrôle », une colonne sans carte pour Réglages et Entretien,
// demandes d'ouverture d'onglet venues des cartes, mise en page étroite selon la largeur.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/console-view";
import type { DcConsoleView } from "../../src/views/console-view";
import { settle } from "./helpers";
import { FR, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

const mount = async (opts: { vacuum?: boolean; attributes?: Record<string, unknown> } = {}) => {
  const states = opts.vacuum === false ? [] : [entity("vacuum.robot", "docked", opts.attributes ?? {})];
  const fake = fakeHass({ states });
  const el = document.createElement("dc-console-view") as DcConsoleView;
  Object.assign(el, { hass: fake.hass, device: fakeDevice({ vacuum: { vacuum: "vacuum.robot" } }) });
  document.body.append(el);
  await settle(el);
  return { el, ...fake };
};
const root = (el: DcConsoleView) => el.shadowRoot!;
const tabs = (el: DcConsoleView) => [...root(el).querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const selected = (el: DcConsoleView) => tabs(el).find((t) => t.getAttribute("aria-selected") === "true")!.textContent!.trim();

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("console", () => {
  it("sans appareil : squelette « Chargement… »", async () => {
    const el = document.createElement("dc-console-view") as DcConsoleView;
    el.hass = fakeHass().hass;
    document.body.append(el);
    await settle(el);
    expect(root(el).querySelector('[role="status"]')!.getAttribute("aria-label")).toBe(fr("loading"));
    expect(tabs(el)).toHaveLength(0);
  });

  it("Contrôle : tous les onglets, carte titrée avec l'étage, cartes État / Agenda / Entretien", async () => {
    const { el } = await mount({ attributes: { selected_map: "Rez-de-chaussée" } });
    expect(tabs(el).map((t) => t.textContent!.trim())).toEqual([
      fr("section_clean"),
      fr("section_edit"),
      fr("section_schedules"),
      fr("section_settings"),
      fr("section_maintenance"),
      fr("history"),
    ]);
    expect(selected(el)).toBe(fr("section_clean"));
    expect(root(el).querySelector(".content")!.classList.contains("with-map")).toBe(true);
    expect(root(el).querySelector(".map-title")!.textContent).toBe(`${fr("live_map")} · Rez-de-chaussée`);
    const side = [...root(el).querySelector(".side")!.children].map((c) => c.tagName.toLowerCase());
    expect(side).toEqual(["dc-status-card", "dc-clean-section", "dc-agenda-card", "dc-care-card"]);
  });

  it("étage inconnu : « Carte en direct » seul", async () => {
    const { el } = await mount();
    expect(root(el).querySelector(".map-title")!.textContent).toBe(fr("live_map"));
  });

  it("robot introuvable dans HA : squelette à la place de l'onglet", async () => {
    const { el } = await mount({ vacuum: false });
    expect(root(el).querySelector(".side .skeleton-lines")).not.toBeNull();
    expect(root(el).querySelector(".side dc-clean-section")).toBeNull();
  });

  it("onglet Réglages : une colonne sans carte du logement ni cartes de contrôle", async () => {
    const { el } = await mount();
    tabs(el).find((t) => t.textContent!.trim() === fr("section_settings"))!.click();
    await settle(el);
    expect(selected(el)).toBe(fr("section_settings"));
    expect(root(el).querySelector(".content")!.classList.contains("no-map")).toBe(true);
    expect(root(el).querySelector(".map-card")).toBeNull();
    expect(root(el).querySelector("dc-status-card, dc-care-card")).toBeNull();
  });

  it("une carte demande un onglet (alerte d'entretien) : il s'ouvre, contenu remonté en haut", async () => {
    const { el } = await mount();
    const content = root(el).querySelector<HTMLElement>(".content")!;
    const scrollTo = vi.fn();
    content.scrollTo = scrollTo as unknown as typeof content.scrollTo;
    root(el).querySelector("dc-care-card")!.dispatchEvent(new CustomEvent("open-section", { detail: "maintenance", bubbles: true, composed: true }));
    await settle(el);
    expect(selected(el)).toBe(fr("section_maintenance"));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  });

  it("largeur ≤ 900 px : attribut « narrow » et carte en mode coopératif (un doigt fait défiler la page)", async () => {
    const observers: Array<() => void> = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: () => void) {
          observers.push(cb);
        }
        observe() {}
        disconnect() {}
      },
    );
    const { el } = await mount();
    Object.defineProperty(el, "clientWidth", { configurable: true, value: 600 });
    observers.forEach((cb) => cb());
    await settle(el);
    expect(el.hasAttribute("narrow")).toBe(true);
    expect(el.cooperative).toBe(true);
    Object.defineProperty(el, "clientWidth", { configurable: true, value: 1200 });
    observers.forEach((cb) => cb());
    await settle(el);
    expect(el.hasAttribute("narrow")).toBe(false);
    expect(el.cooperative).toBe(false);
  });
});
