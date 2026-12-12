// @vitest-environment happy-dom
// Onglet Nettoyage, bouton « Démarrer » : ce qui part vers Home Assistant selon le mode
// (complet, pièces dans l'ordre de sélection avec les passages, zones en rectangles normalisés).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/clean-section";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { MapModel, type RawMap } from "../../src/map/model";
import type { Shape } from "../../src/map/shapes";
import { settle } from "./helpers";

type Section = HTMLElement & { updateComplete: Promise<boolean>; onShapeChange(shape: Shape): void; mapState(): { shapes: Shape[] } };

/** Carte de 5 m × 5 m, trois pièces nommées. */
const RAW = {
  size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
  data: { "1": [0, 0, 100] },
  map_id: 3,
  segments: [
    [1, 500, 500],
    [2, 1500, 1500],
    [3, 2500, 2500],
  ],
} as unknown as RawMap;

const mount = async (state = "docked", attributes: Record<string, unknown> = {}) => {
  const callService = vi.fn(async (..._args: unknown[]) => undefined);
  const el = document.createElement("dc-clean-section") as Section;
  Object.assign(el, {
    hass: {
      user: { is_admin: true },
      language: "fr",
      locale: { language: "fr" },
      states: { "vacuum.robot": { entity_id: "vacuum.robot", state, attributes } },
      callService,
      callWS: async () => null,
    } as unknown as HomeAssistant,
    device: { entry_id: "e1", name: "Robot", entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo,
    model: new MapModel(RAW, { "1": "Salon", "2": "Cuisine", "3": "Chambre" }),
    mapView: { centerMm: () => [4000, 4000] },
  });
  document.body.append(el);
  await settle(el);
  return { el, callService };
};
const buttons = (el: Section) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")];
const click = async (el: Section, text: string) => {
  const b = buttons(el).find((x) => x.textContent!.trim() === text);
  if (!b) throw new Error(`bouton introuvable : ${text}`);
  b.click();
  await settle(el);
};
const startButton = (el: Section) => el.shadowRoot!.querySelector<HTMLButtonElement>("button.btn.primary.big")!;

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("« Démarrer » selon le mode", () => {
  it("nettoyage complet : vacuum.start sur le robot, rien d'autre", async () => {
    const { el, callService } = await mount();
    expect(startButton(el).textContent!.trim()).toBe("Démarrer");
    startButton(el).click();
    await settle(el);
    expect(callService.mock.calls).toEqual([["vacuum", "start", { entity_id: "vacuum.robot" }]]);
  });

  it("pièces : segments dans l'ordre de sélection (pas l'ordre des numéros) et passages choisis", async () => {
    const { el, callService } = await mount();
    await click(el, "Pièces");
    // Aucune pièce : bouton bloqué, rien ne part.
    expect(startButton(el).disabled).toBe(true);
    await click(el, "Chambre");
    await click(el, "Salon");
    await click(el, "Cuisine");
    await click(el, "2×");
    expect(startButton(el).textContent!.trim()).toBe("Nettoyer 3 pièce(s)");
    startButton(el).click();
    await settle(el);
    expect(callService.mock.calls).toEqual([
      ["dreame_control", "vacuum_clean_segment", { entity_id: "vacuum.robot", segments: [3, 1, 2], repeats: 2 }],
    ]);
  });

  it("pièce désélectionnée : retirée de l'envoi", async () => {
    const { el, callService } = await mount();
    await click(el, "Pièces");
    await click(el, "Cuisine");
    await click(el, "Salon");
    await click(el, "Cuisine");
    startButton(el).click();
    await settle(el);
    expect(callService.mock.calls).toEqual([["dreame_control", "vacuum_clean_segment", { entity_id: "vacuum.robot", segments: [1], repeats: 1 }]]);
  });

  it("zones : rectangles normalisés (coins min/max, arrondis) et passages", async () => {
    const { el, callService } = await mount();
    await click(el, "Zone");
    // Zone posée d'office au centre de la carte (4000, 4000), côté 1500 mm.
    const [auto] = el.mapState().shapes;
    // Deuxième zone, puis tirée « à l'envers » (coins inversés, mm non entiers).
    await click(el, "Ajouter une zone");
    const second = el.mapState().shapes[1];
    el.onShapeChange({ ...second, points: [5200.4, 6100.6, 3000.2, 2999.5] });
    await settle(el);
    await click(el, "3×");
    expect(startButton(el).textContent!.trim()).toBe("Nettoyer 2 zone(s)");
    startButton(el).click();
    await settle(el);
    expect(auto.points).toEqual([3250, 3250, 4750, 4750]);
    expect(callService.mock.calls).toEqual([
      [
        "dreame_control",
        "vacuum_clean_zone",
        {
          entity_id: "vacuum.robot",
          zone: [
            [3250, 3250, 4750, 4750],
            [3000, 3000, 5200, 6101],
          ],
          repeats: 3,
        },
      ],
    ]);
  });

  it("en pause avec des pièces choisies : « Reprendre » relance la tâche (vacuum.start), pas la sélection", async () => {
    const { el, callService } = await mount("paused", { started: true });
    await click(el, "Pièces");
    await click(el, "Salon");
    expect(startButton(el).textContent!.trim()).toBe("Reprendre");
    startButton(el).click();
    await settle(el);
    expect(callService.mock.calls).toEqual([["vacuum", "start", { entity_id: "vacuum.robot" }]]);
  });
});
