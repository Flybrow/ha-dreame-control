// @vitest-environment happy-dom
// Suppression d'une carte : la confirmation compte aussi les programmations du robot qui
// visent ses pièces ; deux clics rapides ne demandent pas deux fois.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/maps-panel";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";

const map = (map_id: number, selected: boolean) => ({ map_id, map_index: map_id, custom_name: `Étage ${map_id}`, selected, recovery: [] });
const task = (id: number, map_id: string, options: string[] | null) => ({
  id,
  enabled: true,
  invalid: false,
  time: "10:00",
  repeats: "1111111",
  once: false,
  map_id,
  suction_level: 1,
  water_volume: 2,
  options,
});

const mount = async () => {
  const pending: Array<() => void> = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: {
      "vacuum.robot": {
        entity_id: "vacuum.robot",
        state: "docked",
        // Deux programmations du robot sur les pièces de l'étage 4, une complète, une sur l'étage 3.
        attributes: { schedule: [task(1, "4", ["1"]), task(2, "4", ["2", "3"]), task(3, "0", null), task(4, "3", ["1"])] },
      },
    },
    callWS: async (msg: Record<string, unknown>) => {
      if (msg.type === "dreame_control/maps/list") return { maps: [map(3, true), map(4, false)], multi_map: true, can_recover: true, running: false };
      if (msg.type === "search/related") {
        await new Promise<void>((r) => pending.push(r));
        return {};
      }
      return null;
    },
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  const el = document.createElement("dc-maps-panel") as HTMLElement & { updateComplete: Promise<boolean> };
  Object.assign(el, { hass, device });
  document.body.append(el);
  await vi.waitFor(async () => {
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll("button.danger")).toHaveLength(2);
  });
  return { el, release: () => pending.splice(0).forEach((r) => r()) };
};

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("suppression d'une carte", () => {
  it("programmations du robot sur ses pièces comptées ; un seul dialogue pour deux clics", async () => {
    const confirm = vi.fn((_text: string) => false);
    vi.stubGlobal("confirm", confirm);
    const { el, release } = await mount();
    const item = [...el.shadowRoot!.querySelectorAll(".item")].find((i) => i.textContent!.includes("Étage 4"))!;
    const del = item.querySelector<HTMLButtonElement>("button.danger")!;
    del.click();
    del.click();
    release();
    await vi.waitFor(() => expect(confirm).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 0));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirm.mock.calls[0][0]).toContain("2 programmation(s)");
  });
});
