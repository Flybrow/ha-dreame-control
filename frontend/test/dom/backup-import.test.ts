// @vitest-environment happy-dom
// Import d'une sauvegarde (fichier JSON « dreame-control-backup ») : rien n'est écrit tant que
// l'utilisateur n'a pas confirmé ; confirmé, un seul envoi vers le bon robot.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/backup-card";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { buildConfig, newSchedule } from "../../src/views/automations";
import { settle } from "./helpers";

type Card = HTMLElement & { updateComplete: Promise<boolean> };

const SNAPSHOT = { id: "s1", ts: 1700000000, map_id: 3, floor_key: true, reason: "edit", data: { walls: [], zones: [[0, 0, 1000, 1000]], no_mops: [] } };
/** Nettoyage complet à 10:00, tel qu'enregistré par l'éditeur simple. */
const AUTOMATION = buildConfig({ ...newSchedule(), time: "10:00", name: "Matin" }, { vacuum: "vacuum.robot" }, "dreame_control_matin", "Robot");
const BACKUP = {
  format: "dreame-control-backup",
  version: 1,
  created: "2026-12-01T10:00:00.000Z",
  device: "Robot",
  entry_id: "e1",
  map_id: 3,
  restrictions: { walls: [[0, 0, 500, 0]], zones: [[0, 0, 1000, 1000]], no_mops: [] },
  history: [SNAPSHOT],
  automations: [AUTOMATION],
};

const mount = async () => {
  const ws: Array<Record<string, unknown>> = [];
  const api: Array<[string, string, unknown]> = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: {} } } as Record<string, unknown>,
    callWS: async (msg: Record<string, unknown>) => {
      ws.push(msg);
      switch (msg.type) {
        case "search/related":
          return {};
        case "dreame_control/restrictions/save":
          return { confirmed: true };
        case "dreame_control/history/import":
          return { added: 1 };
        case "config/label_registry/list":
          return [{ label_id: "dc", name: "Dreame Control" }];
        case "config/category_registry/list":
          return [{ category_id: "dc", name: "Dreame Control" }];
        case "config/entity_registry/get":
          return { entity_id: msg.entity_id, platform: "automation", unique_id: "x", labels: ["dc"], categories: { automation: "dc" } };
        default:
          return null;
      }
    },
    callApi: async (method: string, path: string, body?: Record<string, unknown>) => {
      api.push([method, path, body]);
      // Automatisation enregistrée : HA crée son entité.
      if (method === "POST") hass.states[`automation.${String(body!.id)}`] = { entity_id: `automation.${String(body!.id)}`, state: "on", attributes: { id: body!.id } };
      return null;
    },
  };
  const device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  const el = document.createElement("dc-backup-card") as Card;
  Object.assign(el, { hass: hass as unknown as HomeAssistant, device });
  document.body.append(el);
  await settle(el);
  return { el, ws, api };
};

/** Fichier choisi dans le sélecteur « Importer ». */
const pick = async (el: Card, content: unknown) => {
  const input = el.shadowRoot!.querySelector<HTMLInputElement>("input[type=file]")!;
  const file = new File([JSON.stringify(content)], "sauvegarde.json", { type: "application/json" });
  Object.defineProperty(input, "files", { value: [file], configurable: true });
  input.dispatchEvent(new Event("change"));
  await settle(el);
};
const button = (el: Card, start: string) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim().startsWith(start));
const writes = (ws: Array<Record<string, unknown>>) => ws.filter((m) => String(m.type).startsWith("dreame_control/"));

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("import d'une sauvegarde : zones, murs et versions", () => {
  it("confirmation refusée : ni zones envoyées, ni versions importées", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, ws, api } = await mount();
    await pick(el, BACKUP);
    button(el, "Restaurer les zones et murs (2)")!.click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(writes(ws)).toEqual([]);
    expect(api).toEqual([]);
  });

  it("confirmée : zones envoyées au robot, puis un seul import des versions, pour ce robot", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, ws } = await mount();
    await pick(el, BACKUP);
    button(el, "Restaurer les zones et murs")!.click();
    await settle(el);
    expect(writes(ws).map((m) => m.type)).toEqual(["dreame_control/restrictions/save", "dreame_control/history/import"]);
    expect(writes(ws)[0]).toEqual({ type: "dreame_control/restrictions/save", entry_id: "e1", ...BACKUP.restrictions, map_id: 3 });
    expect(writes(ws)[1]).toEqual({ type: "dreame_control/history/import", entry_id: "e1", snapshots: [SNAPSHOT] });
    expect(el.shadowRoot!.textContent).toContain("Importé, avec 1 version(s) sauvegardée(s)");
  });

  it("fichier qui n'est pas une sauvegarde : erreur, aucun bouton de restauration", async () => {
    const { el, ws } = await mount();
    await pick(el, { format: "autre", automations: [] });
    expect(el.shadowRoot!.querySelector(".error, .message.error")).not.toBeNull();
    expect(button(el, "Restaurer les zones")).toBeUndefined();
    expect(writes(ws)).toEqual([]);
  });
});

describe("import d'une sauvegarde : programmations", () => {
  it("confirmation refusée : aucune automatisation écrite", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, api } = await mount();
    await pick(el, BACKUP);
    button(el, "Restaurer les programmations (1)")!.click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(api.filter(([method]) => method !== "GET")).toEqual([]);
  });

  it("confirmée : une seule automatisation écrite, sous l'identifiant du fichier (même robot)", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, api } = await mount();
    await pick(el, BACKUP);
    button(el, "Restaurer les programmations (1)")!.click();
    await settle(el, 12);
    const posts = api.filter(([method]) => method === "POST");
    expect(posts).toHaveLength(1);
    expect(posts[0][1]).toBe("config/automation/config/dreame_control_matin");
    expect((posts[0][2] as Record<string, unknown>).id).toBe("dreame_control_matin");
    expect(el.shadowRoot!.textContent).toContain("Restauré.");
  });
});
