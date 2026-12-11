// @vitest-environment happy-dom
// Onglet Nettoyage : « Aller ici » et « Nettoyer autour » demandent confirmation quand ils
// remplacent la tâche en cours (comme le menu d'appui long) ; « Démarrer » ne part qu'une fois.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";

interface Internals extends HTMLElement {
  hass?: HomeAssistant;
  device?: DeviceInfo;
  _target?: { points: number[] };
  _mode: string;
  _point(spot: boolean): Promise<void>;
  _start(): Promise<void>;
}

const section = (state: string, attributes: Record<string, unknown> = {}) => {
  const calls: Array<[string, string, Record<string, unknown>]> = [];
  let release: () => void = () => undefined;
  const el = document.createElement("dc-clean-section") as Internals;
  el.hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state, attributes } },
    callService: (domain: string, service: string, data: Record<string, unknown>) => {
      calls.push([domain, service, data]);
      return new Promise<void>((r) => (release = r));
    },
    callWS: async () => null,
  } as unknown as HomeAssistant;
  el.device = { entry_id: "e1", name: "Robot", entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  el._target = { points: [1200, -300, 1200, -300] };
  return { el, calls, release: () => release() };
};

beforeAll(async () => {
  await import("../../src/views/clean-section");
  await loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant);
});

afterEach(() => vi.unstubAllGlobals());

describe("mode Point et tâche en cours", () => {
  it("pendant un nettoyage : refus de la confirmation → rien n'est envoyé", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, calls } = section("cleaning");
    await el._point(false);
    await el._point(true);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(calls).toEqual([]);
  });

  it("pendant un nettoyage : confirmé → envoyé", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, calls, release } = section("cleaning");
    const done = el._point(false);
    release();
    await done;
    expect(calls).toEqual([["dreame_control", "vacuum_goto", { entity_id: "vacuum.robot", x: 1200, y: -300 }]]);
  });

  it("robot à la base : pas de confirmation", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, calls, release } = section("docked");
    const done = el._point(true);
    release();
    await done;
    expect(confirm).not.toHaveBeenCalled();
    expect(calls.map((c) => c[1])).toEqual(["vacuum_clean_spot"]);
  });
});

describe("Démarrer", () => {
  it("double-clic : un seul envoi tant que le premier n'a pas répondu", async () => {
    const { el, calls, release } = section("docked");
    el._mode = "all";
    const first = el._start();
    const second = el._start();
    release();
    await Promise.all([first, second]);
    expect(calls.map((c) => c[1])).toEqual(["start"]);
  });

  it("refus du service : pas de rejet non géré", async () => {
    const { el } = section("docked");
    el._mode = "all";
    el.hass = { ...el.hass!, callService: async () => Promise.reject(new Error("refus")) } as HomeAssistant;
    await expect(el._start()).resolves.toBeUndefined();
  });
});
