// @vitest-environment happy-dom
// Éditeur, historique des zones : « Restaurer » remplace toutes les zones et tous les murs du
// robot, donc demande confirmation ; seules les versions de l'étage affiché sont proposées.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/editor-section";
import type { DcEditorSection } from "../../src/views/editor-section";
import type { DeviceInfo, Snapshot } from "../../src/api";
import type { MapModel } from "../../src/map/model";
import type { HomeAssistant } from "../../src/ha-types";

const data = (zones: number) => ({ zones: Array.from({ length: zones }, () => [0, 0, 1000, 1000]), no_mops: [], walls: [] });
// Étage affiché : carte enregistrée 3, carte en direct 13 (comme sur un vrai D10 Plus).
const HISTORY: Snapshot[] = [
  { id: "a", ts: 1_765_000_000_000, map_id: 3, floor_key: true, reason: "edit", data: data(1) },
  { id: "b", ts: 1_765_000_100_000, map_id: 4, floor_key: true, reason: "edit", data: data(2) },
  { id: "c", ts: 1_765_000_200_000, map_id: null, reason: "edit", data: data(3) },
  // Ancienne version : identifiant de la carte en direct de cet étage (accepté par le serveur).
  { id: "d", ts: 1_765_000_300_000, map_id: 13, reason: "edit", data: data(4) },
  // Nouvelle version dont l'étage vaut, par hasard, le même identifiant : un autre étage.
  { id: "e", ts: 1_765_000_400_000, map_id: 13, floor_key: true, reason: "edit", data: data(5) },
] as unknown as Snapshot[];

const setup = async (selectedMap = 3) => {
  const sent: Record<string, any>[] = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: selectedMap } } },
    callWS: async (msg: Record<string, any>) => {
      sent.push(msg);
      return msg.type === "dreame_control/history/list" ? HISTORY : null;
    },
    callService: async () => undefined,
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", model: null, firmware: null, entities: { vacuum: { vacuum: "vacuum.robot" } } } as DeviceInfo;
  const model = { floorId: 3, mapId: 13, rooms: [], noGo: [], noMop: [], walls: [], furnitures: [] } as unknown as MapModel;
  const el = document.createElement("dc-editor-section") as DcEditorSection;
  Object.assign(el, { hass, device, model });
  document.body.append(el);
  await el.updateComplete;
  el.shadowRoot!.querySelector<HTMLButtonElement>('button[title="Historique"]')!.click();
  await settle(el);
  return { el, sent };
};
const settle = async (el: DcEditorSection) => {
  for (let i = 0; i < 4; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
  }
};
const restoreButtons = (el: DcEditorSection) =>
  [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")].filter((b) => b.textContent!.trim() === "Restaurer");

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("historique des zones (DOM)", () => {
  it("seules les versions que le serveur acceptera sur cet étage", async () => {
    const { el } = await setup();
    const text = el.shadowRoot!.textContent!;
    expect(restoreButtons(el)).toHaveLength(2);
    expect(text).toContain("1 interdite(s)");
    expect(text).toContain("4 interdite(s)");
    for (const other of ["2 interdite(s)", "3 interdite(s)", "5 interdite(s)"]) expect(text).not.toContain(other);
  });

  it("étage affiché non sélectionné sur le robot : restauration indisponible, et dit pourquoi", async () => {
    const { el } = await setup(4);
    expect(restoreButtons(el).every((b) => b.disabled)).toBe(true);
    expect(el.shadowRoot!.textContent).toContain("L'étage affiché n'est pas celui sélectionné sur le robot");
  });

  it("« Restaurer » demande confirmation ; refusée, rien n'est envoyé", async () => {
    const { el, sent } = await setup();
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    restoreButtons(el)[0].click();
    await settle(el);
    expect(confirm).toHaveBeenCalledWith("Remplacer les zones et murs actuels du robot par ceux de cette version ?");
    expect(sent.filter((m) => m.type === "dreame_control/history/restore")).toEqual([]);
  });

  it("confirmée : la version est restaurée", async () => {
    const { el, sent } = await setup();
    vi.stubGlobal("confirm", () => true);
    restoreButtons(el)[0].click();
    await settle(el);
    expect(sent.filter((m) => m.type === "dreame_control/history/restore").map((m) => m.snapshot_id ?? m.id)).toEqual(["a"]);
  });

  it("autre étage affiché pendant la restauration : ses zones ne sont pas remplacées", async () => {
    const { el } = await setup();
    vi.stubGlobal("confirm", () => true);
    const hass = el.hass as unknown as { callWS: (msg: Record<string, unknown>) => Promise<unknown> };
    const real = hass.callWS;
    hass.callWS = async (msg) => {
      if (msg.type === "dreame_control/history/restore") {
        el.model = { floorId: 4, mapId: 14, rooms: [], noGo: [], noMop: [], walls: [], furnitures: [] } as unknown as MapModel;
        await el.updateComplete;
      }
      return real(msg);
    };
    restoreButtons(el)[0].click();
    await settle(el);
    // Formes de l'étage 4 (aucune), pas la zone restaurée de l'étage 3.
    expect((el as unknown as { _shapes: unknown[] })._shapes).toEqual([]);
  });
});
