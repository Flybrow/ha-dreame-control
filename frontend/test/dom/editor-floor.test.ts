// @vitest-environment happy-dom
// Éditeur de carte : une modification commencée sur un étage reste adressée à cet étage,
// même si le robot change d'étage pendant l'attente d'une sauvegarde qui échoue.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/editor-section";
import type { DcEditorSection } from "../../src/views/editor-section";
import type { DeviceInfo } from "../../src/api";
import type { MapModel } from "../../src/map/model";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

const room = (id: number, name: string) => ({ id, name, order: 0, x: id * 1000, y: 0, hidden: false, floorMaterial: 0, floorDirection: null });
const model = (floorId: number) =>
  ({ floorId, rooms: [room(1, "Cuisine"), room(2, "Séjour")], noGo: [], noMop: [], walls: [], furnitures: [] }) as unknown as MapModel;

const setup = async (rooms = true) => {
  const sent: Record<string, any>[] = [];
  let el: DcEditorSection;
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3 } } },
    callWS: async (msg: Record<string, any>) => {
      sent.push(msg);
      if ((msg.type === "dreame_control/rooms/edit" || msg.type === "dreame_control/map_objects/save") && !msg.skip_backup) {
        // Pendant la sauvegarde qui échoue, le robot passe sur un autre étage.
        el.model = model(4);
        await el.updateComplete;
        throw Object.assign(new Error("sauvegarde impossible"), { code: "backup_failed" });
      }
      return null;
    },
    callService: async () => undefined,
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", model: null, firmware: null, entities: { vacuum: { vacuum: "vacuum.robot" } } } as DeviceInfo;
  el = document.createElement("dc-editor-section") as DcEditorSection;
  Object.assign(el, { hass, device, model: model(3) });
  document.body.append(el);
  await el.updateComplete;
  // Section « Gestion de la carte » dépliée par son titre : elle s'ouvre sur l'outil Pièces.
  if (rooms) [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.fold")].find((b) => b.textContent!.includes("Gestion de la carte"))!.click();
  await el.updateComplete;
  return { el, sent };
};
const button = (el: DcEditorSection, text: string) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim() === text);

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("éditeur : étage fixé au début de la modification", () => {
  it("fusion : le nouvel essai sans sauvegarde porte l'étage de départ, pas le nouveau", async () => {
    const { el, sent } = await setup();
    vi.stubGlobal("confirm", () => true);
    el.onMapTap({ room: 1, mm: [0, 0] } as never);
    el.onMapTap({ room: 2, mm: [0, 0] } as never);
    await el.updateComplete;
    button(el, "Fusionner")!.click();
    await el.updateComplete;
    button(el, "Appliquer")!.click();
    await settle(el);
    const edits = sent.filter((m) => m.type === "dreame_control/rooms/edit");
    expect(edits).toHaveLength(2);
    expect(edits.map((m) => m.map_id)).toEqual([3, 3]);
    expect(edits[1].skip_backup).toBe(true);
  });

  it("seuils : le nouvel essai sans sauvegarde porte l'étage de départ, pas le nouveau", async () => {
    const { el, sent } = await setup(false);
    vi.stubGlobal("confirm", () => true);
    const editor = el as unknown as { _shapes: unknown[]; _dirty: boolean };
    editor._shapes = [{ id: "t1", kind: "line", style: "threshold", points: [0, 0, 1000, 0] }];
    editor._dirty = true;
    await el.updateComplete;
    [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.includes("Enregistrer"))!.click();
    await settle(el);
    const saves = sent.filter((m) => m.type === "dreame_control/map_objects/save");
    expect(saves).toHaveLength(2);
    expect(saves.map((m) => m.map_id)).toEqual([3, 3]);
    expect(saves[1].skip_backup).toBe(true);
  });
});

describe("réglages par pièce et étage affiché", () => {
  it("autre étage que celui du robot : pas de réglages de pièce (ils viseraient la pièce du même numéro de l'étage du robot)", async () => {
    const { el } = await setup();
    el.hass = {
      ...el.hass!,
      states: {
        "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3 } },
        "select.robot_room_1_suction_level": { entity_id: "select.robot_room_1_suction_level", state: "standard", attributes: { options: ["quiet", "standard"], friendly_name: "Aspiration" } },
      },
    } as unknown as HomeAssistant;
    el.device = { ...el.device!, entities: { ...el.device!.entities, select: { room_1_suction_level: "select.robot_room_1_suction_level" } } } as DeviceInfo;
    el.onMapTap({ room: 1, mm: [0, 0] } as never);
    await settle(el);
    // Étage du robot : réglage proposé.
    expect(el.shadowRoot!.textContent).toContain("Aspiration");
    el.model = model(4);
    await settle(el);
    el.onMapTap({ room: 1, mm: [0, 0] } as never);
    await settle(el);
    expect(el.shadowRoot!.textContent).not.toContain("Aspiration");
    expect(el.shadowRoot!.textContent).toContain("L'étage affiché n'est pas celui sélectionné sur le robot");
  });
});
