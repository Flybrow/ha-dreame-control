// @vitest-environment happy-dom
// Éditeur, outil Pièces : une pièce masquée n'est plus sélectionnable (ni sur la carte ni
// dans les boutons) ; la liste « Pièces masquées » permet de la ré-afficher.

import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/editor-section";
import type { DcEditorSection } from "../../src/views/editor-section";
import type { DeviceInfo } from "../../src/api";
import type { MapModel } from "../../src/map/model";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

const room = (id: number, name: string, hidden = false) => ({ id, name, order: 0, x: id * 1000, y: 0, hidden, floorMaterial: 0, floorDirection: null });

const setup = async (capable = true) => {
  const sent: Record<string, any>[] = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3 } } },
    callWS: async (msg: Record<string, any>) => {
      sent.push(msg);
      return null;
    },
    callService: async () => undefined,
  } as unknown as HomeAssistant;
  const device = {
    entry_id: "e1",
    name: "Robot",
    model: null,
    firmware: null,
    entities: { vacuum: { vacuum: "vacuum.robot" } },
    capabilities: capable ? { segment_visibility: true } : {},
  } as unknown as DeviceInfo;
  const model = {
    floorId: 3,
    rooms: [room(1, "Cuisine"), room(2, "Séjour", true), room(5, "Bureau", true)],
    noGo: [],
    noMop: [],
    walls: [],
    furnitures: [],
  } as unknown as MapModel;
  const el = document.createElement("dc-editor-section") as DcEditorSection;
  Object.assign(el, { hass, device, model });
  document.body.append(el);
  await el.updateComplete;
  // Section « Gestion de la carte » dépliée par son titre : elle s'ouvre sur l'outil Pièces.
  [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.fold")].find((b) => b.textContent!.includes("Gestion de la carte"))!.click();
  await el.updateComplete;
  return { el, sent };
};
const button = (el: DcEditorSection, text: string) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim() === text);

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
});

describe("pièces masquées (DOM)", () => {
  it("liste des pièces masquées ; « Afficher » envoie la liste sans cette pièce", async () => {
    const { el, sent } = await setup();
    expect(el.shadowRoot!.textContent).toContain("Pièces masquées");
    expect(button(el, "Afficher Séjour")).toBeDefined();
    expect(button(el, "Afficher Bureau")).toBeDefined();
    expect(button(el, "Afficher Cuisine")).toBeUndefined();
    button(el, "Afficher Séjour")!.click();
    await settle(el);
    expect(sent).toEqual([{ type: "dreame_control/rooms/settings", entry_id: "e1", setting: "hidden_segments", segments: [5], map_id: 3 }]);
    // En attendant que la carte le reflète : la pièce n'est plus dans la liste.
    expect(button(el, "Afficher Séjour")).toBeUndefined();
    expect(button(el, "Afficher Bureau")).toBeDefined();
  });

  it("robot sans masquage de pièces : pas de liste", async () => {
    const { el } = await setup(false);
    expect(el.shadowRoot!.textContent).not.toContain("Pièces masquées");
  });

  it("autre étage pendant l'attente : la liste envoyée part de la carte du nouvel étage, pas de l'ancien", async () => {
    const { el, sent } = await setup();
    button(el, "Afficher Séjour")!.click();
    await settle(el);
    // Étage 4 sélectionné et affiché avant que la carte de l'étage 3 reflète l'envoi.
    el.hass = { ...el.hass!, states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 4 } } } } as unknown as HomeAssistant;
    el.model = { floorId: 4, rooms: [room(1, "Chambre"), room(2, "Salle de bain", true)], noGo: [], noMop: [], walls: [], furnitures: [] } as unknown as MapModel;
    await settle(el);
    expect(button(el, "Afficher Salle de bain")).toBeDefined();
    button(el, "Afficher Salle de bain")!.click();
    await settle(el);
    expect(sent[sent.length - 1]).toEqual({ type: "dreame_control/rooms/settings", entry_id: "e1", setting: "hidden_segments", segments: [], map_id: 4 });
  });
});
