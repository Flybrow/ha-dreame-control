// @vitest-environment happy-dom
// Planning : suppression d'une programmation (automatisation HA) depuis son éditeur.
// Refus de la confirmation : rien ; acceptée : DELETE de l'automatisation ; échec : erreur affichée.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/schedules-section";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { buildConfig, newSchedule } from "../../src/views/automations";
import { settle } from "./helpers";

type Section = HTMLElement & { updateComplete: Promise<boolean> };

const CONFIG = buildConfig({ ...newSchedule(), time: "10:00", name: "Matin" }, { vacuum: "vacuum.robot" }, "dreame_control_matin", "Robot");

const mount = async (remove: () => Promise<unknown> = async () => null) => {
  const api: Array<[string, string]> = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: {
      "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: {} },
      "automation.matin": { entity_id: "automation.matin", state: "on", attributes: { id: "dreame_control_matin", friendly_name: "Matin" } },
    },
    formatEntityState: (_obj: unknown, s: string) => s,
    callWS: async (msg: Record<string, unknown>) => (msg.type === "search/related" ? { automation: ["automation.matin"] } : null),
    callApi: async (method: string, path: string) => {
      api.push([method, path]);
      if (method === "GET") return structuredClone(CONFIG);
      if (method === "DELETE") return remove();
      return null;
    },
    callService: async () => undefined,
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  const el = document.createElement("dc-schedules-section") as Section;
  Object.assign(el, { hass, device });
  document.body.append(el);
  await settle(el);
  // Liste dépliée, puis éditeur de « Matin » ouvert.
  el.shadowRoot!.querySelector<HTMLButtonElement>("button.fold")!.click();
  await settle(el);
  el.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-label^="Modifier"]')!.click();
  await settle(el);
  return { el, api };
};
const deleteButton = (el: Section) => el.shadowRoot!.querySelector<HTMLButtonElement>("button.btn.danger");
const deletes = (api: Array<[string, string]>) => api.filter(([method]) => method === "DELETE");

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("Planning : suppression d'une programmation", () => {
  it("confirmation refusée : rien n'est supprimé, l'éditeur reste ouvert", async () => {
    const confirm = vi.fn((_text: string) => false);
    vi.stubGlobal("confirm", confirm);
    const { el, api } = await mount();
    deleteButton(el)!.click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirm.mock.calls[0][0]).toBe("Supprimer cette programmation ?");
    expect(deletes(api)).toEqual([]);
    expect(deleteButton(el)).not.toBeNull();
  });

  it("confirmée : DELETE config/automation/config/<id> une fois, éditeur fermé, liste relue", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, api } = await mount();
    const readsBefore = api.filter(([method]) => method === "GET").length;
    deleteButton(el)!.click();
    await settle(el);
    expect(deletes(api)).toEqual([["DELETE", "config/automation/config/dreame_control_matin"]]);
    expect(deleteButton(el)).toBeNull();
    expect(api.filter(([method]) => method === "GET").length).toBeGreaterThan(readsBefore);
  });

  it("suppression refusée par HA : erreur affichée, éditeur gardé", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, api } = await mount(async () => Promise.reject({ message: "accès refusé" }));
    deleteButton(el)!.click();
    await settle(el);
    expect(deletes(api)).toHaveLength(1);
    const error = el.shadowRoot!.querySelector(".message.error, .error");
    expect(error).not.toBeNull();
    expect(error!.textContent).toContain("accès refusé");
    expect(deleteButton(el)).not.toBeNull();
  });
});
