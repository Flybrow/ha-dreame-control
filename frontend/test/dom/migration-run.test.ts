// @vitest-environment happy-dom
// Bascule depuis Dreame Vacuum : confirmations demandées avant « migration/run », un seul envoi,
// et automatisations réécrites seulement après une bascule réussie.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/migration-card";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

type Card = HTMLElement & { updateComplete: Promise<boolean> };

const PLAN = { available: true, source_title: "Dreame Vacuum", renames: [{ key: "vacuum", from: "vacuum.robot_2", to: "vacuum.robot" }], unmatched: [] };
/** Programmation qui vise l'identifiant Dreame Control d'avant la bascule. */
const AUTOMATION = {
  id: "dreame_control_abc",
  alias: "Cuisine",
  triggers: [{ trigger: "time", at: "10:00:00" }],
  actions: [{ action: "dreame_control.vacuum_clean_segment", target: { entity_id: "vacuum.robot_2" }, data: { segments: [1] } }],
};

interface Options {
  /** Liste des automatisations du robot illisible. */
  automationsFail?: boolean;
  /** Réponse de « migration/run ». */
  run?: () => Promise<unknown>;
}

const mount = async (opts: Options = {}) => {
  /** Journal ordonné de ce qui part vers HA. */
  const log: string[] = [];
  const posts: Array<[string, Record<string, unknown>]> = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    services: { dreame_control: { vacuum_clean_segment: {} } },
    states: {
      "vacuum.robot_2": { entity_id: "vacuum.robot_2", state: "docked", attributes: {} },
      "automation.cuisine": { entity_id: "automation.cuisine", state: "on", attributes: { id: "dreame_control_abc", friendly_name: "Cuisine" } },
    },
    callWS: async (msg: Record<string, unknown>) => {
      log.push(`ws ${String(msg.type)}`);
      switch (msg.type) {
        case "search/related":
          if (opts.automationsFail) throw { code: "unknown_error", message: "liste illisible" };
          return { automation: ["automation.cuisine"] };
        case "dreame_control/migration/plan":
          return PLAN;
        case "config/entity_registry/list":
          return [];
        case "dreame_control/migration/run":
          return (opts.run ?? (async () => ({ renamed: 1, failed: [] })))();
        default:
          return null;
      }
    },
    callApi: async (method: string, path: string, body?: Record<string, unknown>) => {
      log.push(`${method} ${path}`);
      if (method === "GET") return structuredClone(AUTOMATION);
      posts.push([path, body!]);
      return null;
    },
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot_2" } } } as unknown as DeviceInfo;
  const el = document.createElement("dc-migration-card") as Card;
  Object.assign(el, { hass, device });
  document.body.append(el);
  await settle(el, 10);
  return { el, log, posts };
};
const runButton = (el: Card) =>
  [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim() === "Basculer sur Dreame Control")!;
const runs = (log: string[]) => log.filter((l) => l === "ws dreame_control/migration/run");

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("bascule : confirmations", () => {
  it("confirmation refusée : pas de bascule, aucune automatisation réécrite", async () => {
    const confirm = vi.fn((_text: string) => false);
    vi.stubGlobal("confirm", confirm);
    const { el, log, posts } = await mount();
    expect(runButton(el).disabled).toBe(false);
    runButton(el).click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirm.mock.calls[0][0]).toContain("Supprimer l'intégration Dreame Vacuum");
    expect(runs(log)).toEqual([]);
    expect(posts).toEqual([]);
  });

  it("automatisations illisibles : deux confirmations ; la première refusée, la seconde n'est pas demandée", async () => {
    const confirm = vi.fn((_text: string) => false);
    vi.stubGlobal("confirm", confirm);
    const { el, log } = await mount({ automationsFail: true });
    runButton(el).click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirm.mock.calls[0][0]).toContain("n'ont pas pu être lues");
    expect(runs(log)).toEqual([]);
  });

  it("automatisations illisibles : la seconde confirmation refusée bloque aussi la bascule", async () => {
    const confirm = vi.fn((text: string) => text.includes("n'ont pas pu être lues"));
    vi.stubGlobal("confirm", confirm);
    const { el, log } = await mount({ automationsFail: true });
    runButton(el).click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(runs(log)).toEqual([]);
  });

  it("automatisations illisibles, les deux confirmées : bascule envoyée une fois, erreur de lecture rappelée", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, log, posts } = await mount({ automationsFail: true });
    runButton(el).click();
    await settle(el);
    expect(runs(log)).toHaveLength(1);
    expect(posts).toEqual([]);
    expect(el.shadowRoot!.textContent).toContain("liste illisible");
  });
});

describe("bascule : envoi et correction des automatisations", () => {
  it("confirmée (double-clic) : migration/run envoyé une fois pour ce robot, puis l'automatisation réécrite", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, log, posts } = await mount();
    const sent: Array<Record<string, unknown>> = [];
    const hass = (el as unknown as { hass: HomeAssistant }).hass;
    const callWS = hass.callWS.bind(hass);
    hass.callWS = (async (msg: Record<string, unknown>) => {
      sent.push(msg);
      return callWS(msg);
    }) as HomeAssistant["callWS"];
    runButton(el).click();
    runButton(el).click();
    await settle(el, 10);
    expect(runs(log)).toHaveLength(1);
    expect(sent.find((m) => m.type === "dreame_control/migration/run")).toEqual({ type: "dreame_control/migration/run", entry_id: "e1" });
    // Réécrite après la bascule, avec le nouvel identifiant.
    const runAt = log.indexOf("ws dreame_control/migration/run");
    const postAt = log.indexOf("POST config/automation/config/dreame_control_abc");
    expect(postAt).toBeGreaterThan(runAt);
    expect(posts).toHaveLength(1);
    expect((posts[0][1].actions as Array<{ target: { entity_id: string } }>)[0].target.entity_id).toBe("vacuum.robot");
    expect(el.shadowRoot!.textContent).toContain("Bascule terminée : 1 entités renommées (0 échec(s))");
  });

  it("bascule refusée par le serveur : erreur affichée, aucune automatisation réécrite", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, log, posts } = await mount({ run: async () => Promise.reject({ code: "failed", message: "registre verrouillé" }) });
    runButton(el).click();
    await settle(el, 10);
    expect(runs(log)).toHaveLength(1);
    expect(posts).toEqual([]);
    expect(log.some((l) => l.startsWith("POST"))).toBe(false);
    expect(el.shadowRoot!.textContent).toContain("registre verrouillé");
  });
});
