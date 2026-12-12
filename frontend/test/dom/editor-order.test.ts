// @vitest-environment happy-dom
// Ordre de nettoyage dans l'éditeur (outil Pièces) : rangs sur la carte pendant le choix,
// liste complète envoyée par la commande protégée du serveur, refus sur un autre étage.

import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/editor-section";
import type { DcEditorSection } from "../../src/views/editor-section";
import type { DeviceInfo } from "../../src/api";
import type { MapModel } from "../../src/map/model";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

const room = (id: number, name: string, order: number) => ({ id, name, order, x: id * 1000, y: 0, hidden: false, floorMaterial: 0, floorDirection: null });

const setup = async (selectedMap = 3, orders: [number, number, number] = [0, 0, 0]) => {
  const sent: Record<string, any>[] = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: {
      "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: selectedMap } },
      "switch.robot_cleaning_sequence": { entity_id: "switch.robot_cleaning_sequence", state: "off", attributes: {} },
    },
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
    entities: { vacuum: { vacuum: "vacuum.robot" }, switch: { cleaning_sequence: "switch.robot_cleaning_sequence" } },
  } as DeviceInfo;
  const model = {
    floorId: 3,
    rooms: [room(1, "Cuisine", orders[0]), room(2, "Séjour", orders[1]), room(5, "Chambre", orders[2])],
    noGo: [],
    noMop: [],
    walls: [],
    furnitures: [],
  } as unknown as MapModel;
  const el = document.createElement("dc-editor-section") as DcEditorSection;
  Object.assign(el, { hass, device, model });
  document.body.append(el);
  await el.updateComplete;
  // Outil Pièces.
  // Section « Gestion de la carte » dépliée par son titre : elle s'ouvre sur l'outil Pièces.
  [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.fold")].find((b) => b.textContent!.includes("Gestion de la carte"))!.click();
  await el.updateComplete;
  return { el, sent };
};
const buttons = (el: DcEditorSection) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")];
const button = (el: DcEditorSection, text: string) => buttons(el).find((b) => b.textContent!.trim() === text);

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
});

describe("ordre de nettoyage (DOM)", () => {
  it("touches sur la carte : rangs affichés ; enregistrer envoie toutes les pièces, touchées d'abord", async () => {
    const { el, sent } = await setup();
    expect(el.shadowRoot!.textContent).toContain("Aucun ordre défini");
    button(el, "Définir l'ordre")!.click();
    await el.updateComplete;
    expect(button(el, "Enregistrer")!.disabled).toBe(true);
    el.onMapTap({ room: 5, mm: [0, 0] } as never);
    el.onMapTap({ room: 1, mm: [0, 0] } as never);
    await el.updateComplete;
    const state = el.mapState();
    expect([...state.order!]).toEqual([
      [5, 1],
      [1, 2],
    ]);
    expect([...state.selected]).toEqual([5, 1]);
    // Même état tant que rien ne change (carte non redessinée).
    expect(el.mapState().order).toBe(state.order);
    expect(el.shadowRoot!.textContent).toContain("1. Chambre → 2. Cuisine");
    button(el, "Enregistrer")!.click();
    await settle(el);
    expect(sent).toEqual([
      { type: "dreame_control/rooms/settings", entry_id: "e1", setting: "cleaning_sequence", segments: [5, 1, 2], map_id: 3 },
    ]);
    expect(el.shadowRoot!.textContent).toContain("Ordre envoyé au robot.");
    // En attendant que la carte le reflète : l'ordre envoyé reste affiché.
    expect([...el.mapState().order!]).toEqual([
      [5, 1],
      [1, 2],
      [2, 3],
    ]);
    // La carte le reflète : rangs du robot de nouveau.
    el.model = { ...el.model!, rooms: [room(1, "Cuisine", 2), room(2, "Séjour", 3), room(5, "Chambre", 1)] } as unknown as MapModel;
    await el.updateComplete;
    expect(el.mapState().order).toBeUndefined();
    expect(el.shadowRoot!.textContent).toContain("1. Chambre → 2. Cuisine → 3. Séjour");
  });

  it("ordre envoyé puis autre étage affiché : ses rangs ne sont pas montrés sur le nouvel étage", async () => {
    const { el, sent } = await setup();
    button(el, "Définir l'ordre")!.click();
    await el.updateComplete;
    el.onMapTap({ room: 5, mm: [0, 0] } as never);
    await el.updateComplete;
    button(el, "Enregistrer")!.click();
    await settle(el);
    expect(sent).toHaveLength(1);
    // Ordre envoyé, affiché en attendant que la carte le reflète.
    expect(el.mapState().order).toBeDefined();
    el.model = { ...el.model!, floorId: 4, rooms: [room(1, "Bureau", 0), room(5, "Entrée", 0)] } as unknown as MapModel;
    await el.updateComplete;
    expect(el.mapState().order).toBeUndefined();
  });

  it("une touche de plus sur une pièce choisie la retire ; Annuler ne envoie rien", async () => {
    const { el, sent } = await setup();
    button(el, "Définir l'ordre")!.click();
    await el.updateComplete;
    el.onMapTap({ room: 2, mm: [0, 0] } as never);
    el.onMapTap({ room: 1, mm: [0, 0] } as never);
    el.onMapTap({ room: 2, mm: [0, 0] } as never);
    expect([...el.mapState().order!]).toEqual([[1, 1]]);
    button(el, "Annuler")!.click();
    await el.updateComplete;
    expect(el.mapState().order).toBeUndefined();
    expect(button(el, "Définir l'ordre")).toBeDefined();
    expect(sent).toEqual([]);
  });

  it("étage affiché différent de celui du robot : refus, rien n'est envoyé", async () => {
    const { el, sent } = await setup(4);
    button(el, "Définir l'ordre")!.click();
    await el.updateComplete;
    expect(el.mapState().order).toBeUndefined();
    expect(el.shadowRoot!.querySelector(".message.error")).not.toBeNull();
    expect(sent).toEqual([]);
  });
});
