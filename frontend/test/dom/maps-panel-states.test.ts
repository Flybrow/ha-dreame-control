// @vitest-environment happy-dom
// Gestion des cartes : liste illisible (erreur affichée, « Recharger »), et un aperçu qui finit
// pendant une action en cours ne réactive pas les boutons de cette action.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/maps-panel";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

const map = (map_id: number, selected: boolean) => ({
  map_id,
  map_index: map_id,
  custom_name: `Étage ${map_id}`,
  selected,
  recovery: [{ index: 0, ts: 1700000000, type: "edited", name: "r0" }],
});
const LIST = { maps: [map(3, true), map(4, false)], multi_map: true, can_recover: true, running: false };
const RAW = { size: [0, 0, 0, 0, 10, 10, 50, 0, [0, 0, 0, 0], null], data: {}, map_id: 3, segments: [] };

type Panel = HTMLElement & { updateComplete: Promise<boolean> };

const mount = async (callWS: (msg: Record<string, unknown>) => Promise<unknown>) => {
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: {} } },
    callWS,
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  const el = document.createElement("dc-maps-panel") as Panel;
  Object.assign(el, { hass, device });
  document.body.append(el);
  await settle(el);
  return el;
};
const buttons = (el: Panel) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")];
const button = (el: Panel, text: string) => buttons(el).find((b) => b.textContent!.trim() === text);

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("gestion des cartes : états", () => {
  it("liste illisible : l'erreur s'affiche (pas « … » sans fin) et « Recharger » la relit", async () => {
    let fail = true;
    const el = await mount(async (msg) => {
      if (msg.type !== "dreame_control/maps/list") return null;
      if (fail) throw { code: "offline", message: "robot injoignable" };
      return LIST;
    });
    expect(el.shadowRoot!.textContent).not.toBe("…");
    expect(el.shadowRoot!.querySelector(".message.error, .error")).not.toBeNull();
    fail = false;
    button(el, "Recharger")!.click();
    await settle(el);
    expect(buttons(el).filter((b) => b.classList.contains("danger"))).toHaveLength(2);
  });

  it("aperçu terminé pendant « Utiliser » (changement de carte) : les boutons restent bloqués jusqu'à la fin de l'action", async () => {
    vi.stubGlobal("confirm", () => true);
    let finishSelect: () => void = () => undefined;
    const el = await mount(async (msg) => {
      if (msg.type === "dreame_control/maps/list") return LIST;
      if (msg.type === "dreame_control/maps/action") return new Promise((r) => (finishSelect = () => r({ confirmed: true })));
      if (msg.type === "dreame_control/map/recovery") return { map: RAW, names: {} };
      return null;
    });
    button(el, "Utiliser")!.click();
    await settle(el);
    const deleteButton = () => buttons(el).find((b) => b.classList.contains("danger"))!;
    expect(deleteButton().disabled).toBe(true);
    // Aperçu d'une version pendant que le robot change de carte.
    el.shadowRoot!.querySelector<HTMLButtonElement>("button.row-button")!.click();
    await settle(el);
    expect(deleteButton().disabled).toBe(true);
    finishSelect();
    await settle(el);
    expect(deleteButton().disabled).toBe(false);
  });
});
