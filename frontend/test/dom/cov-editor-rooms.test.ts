// @vitest-environment happy-dom
// Éditeur de carte, outil Pièces : renommer, diviser (ligne sur la carte), fusionner,
// sélection au doigt, réglages par pièce (type de sol, sens des lames, masquage), ordre.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/editor-section";
import type { DcEditorSection } from "../../src/views/editor-section";
import type { DeviceInfo } from "../../src/api";
import type { MapModel } from "../../src/map/model";
import type { HomeAssistant } from "../../src/ha-types";
import type { Shape } from "../../src/map/shapes";
import { settle } from "./helpers";
import { fr } from "./fake-hass";

const room = (id: number, name: string, extra: Record<string, unknown> = {}) => ({
  id,
  name,
  order: 0,
  x: id * 1000,
  y: 500,
  hidden: false,
  floorMaterial: 0,
  floorDirection: null,
  ...extra,
});

interface SetupOptions {
  rooms?: ReturnType<typeof room>[];
  caps?: Record<string, boolean>;
  entities?: Record<string, Record<string, string>>;
  states?: Record<string, unknown>;
  selectedMap?: number;
  ws?: (msg: Record<string, any>) => unknown;
}

const setup = async (opts: SetupOptions = {}) => {
  const sent: Record<string, any>[] = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: {
      "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: opts.selectedMap ?? 3 } },
      ...(opts.states ?? {}),
    },
    callWS: async (msg: Record<string, any>) => {
      sent.push(msg);
      return opts.ws ? opts.ws(msg) : null;
    },
    callService: vi.fn(async () => undefined),
  } as unknown as HomeAssistant;
  const device = {
    entry_id: "e1",
    name: "Robot",
    model: null,
    firmware: null,
    entities: { vacuum: { vacuum: "vacuum.robot" }, ...(opts.entities ?? {}) },
    capabilities: opts.caps ?? {},
  } as unknown as DeviceInfo;
  const model = {
    floorId: 3,
    rooms: opts.rooms ?? [room(1, "Cuisine"), room(2, "Séjour"), room(3, "Bureau")],
    noGo: [],
    noMop: [],
    walls: [],
    furnitures: [],
  } as unknown as MapModel;
  const el = document.createElement("dc-editor-section") as DcEditorSection;
  Object.assign(el, { hass, device, model });
  document.body.append(el);
  await el.updateComplete;
  return { el, sent, hass };
};

/** Outil Pièces ouvert (section « Gestion de la carte » dépliée par son titre). */
const openRooms = async (el: DcEditorSection) => {
  [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.fold")].find((b) => b.textContent!.includes("Gestion de la carte"))!.click();
  await el.updateComplete;
};
const buttons = (el: DcEditorSection) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>(".fold-body.open button")];
const button = (el: DcEditorSection, text: string) => buttons(el).find((b) => b.textContent!.trim() === text);
const hints = (el: DcEditorSection) => [...el.shadowRoot!.querySelectorAll(".fold-body.open .hint")].map((h) => h.textContent!.trim());
const message = (el: DcEditorSection) => el.shadowRoot!.querySelector(".message")?.textContent!.trim();
const tap = async (el: DcEditorSection, id: number | undefined) => {
  el.onMapTap({ room: id, mm: [0, 0] } as never);
  await el.updateComplete;
};

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("outil Pièces : sélection", () => {
  it("toucher hors pièce : rien ; une pièce de plus que deux : la plus ancienne sort ; retoucher : désélectionne", async () => {
    const { el } = await setup();
    await openRooms(el);
    await tap(el, undefined);
    expect(hints(el)[0]).toBe(fr("rooms_hint"));
    await tap(el, 1);
    await tap(el, 2);
    await tap(el, 3);
    expect([...el.mapState().selected]).toEqual([2, 3]);
    expect(hints(el)[0]).toBe("Séjour + Bureau");
    await tap(el, 2);
    expect([...el.mapState().selected]).toEqual([3]);
  });

  it("pièce inconnue de la carte : « #id » ; boutons de pièces au clavier", async () => {
    const { el } = await setup();
    el.openRoom(7);
    await el.updateComplete;
    expect(hints(el)[0]).toBe("#7");
    // Bouton de la pièce « Cuisine » : sélectionnée comme par un appui sur la carte.
    button(el, "Cuisine")!.click();
    await el.updateComplete;
    expect([...el.mapState().selected]).toEqual([7, 1]);
  });
});

describe("outil Pièces : renommer", () => {
  it("nom proposé = nom actuel (Appliquer bloqué), nouveau nom envoyé avec l'étage", async () => {
    const { el, sent } = await setup();
    el.openRoom(1);
    await el.updateComplete;
    button(el, fr("rename"))!.click();
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('input[type="text"]')!;
    expect(input.value).toBe("Cuisine");
    expect(button(el, fr("apply"))!.disabled).toBe(true);
    input.value = "  Salon  ";
    input.dispatchEvent(new Event("input"));
    await el.updateComplete;
    expect(button(el, fr("apply"))!.disabled).toBe(false);
    button(el, fr("apply"))!.click();
    await settle(el);
    expect(sent.find((m) => m.type === "dreame_control/rooms/edit")).toEqual({
      type: "dreame_control/rooms/edit",
      entry_id: "e1",
      op: "rename",
      segment: 1,
      name: "Salon",
      map_id: 3,
    });
    expect(message(el)).toBe(fr("room_sent"));
    // Action terminée : plus de sélection.
    expect(el.mapState().selected.size).toBe(0);
  });

  it("envoi sans accusé de réception du robot : « pas encore confirmé »", async () => {
    const { el } = await setup({ ws: (m) => (m.type === "dreame_control/rooms/edit" ? { confirmed: false } : null) });
    el.openRoom(2);
    await el.updateComplete;
    button(el, fr("rename"))!.click();
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('input[type="text"]')!;
    input.value = "Salon";
    input.dispatchEvent(new Event("input"));
    await el.updateComplete;
    button(el, fr("apply"))!.click();
    await settle(el);
    expect(message(el)).toBe(fr("saved_unconfirmed"));
  });

  it("sauvegarde du robot impossible, nouvel essai refusé : erreur, un seul envoi, sélection gardée", async () => {
    const { el, sent } = await setup({
      ws: (m) => {
        if (m.type === "dreame_control/rooms/edit") throw Object.assign(new Error("sauvegarde impossible"), { code: "backup_failed" });
        return null;
      },
    });
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    el.openRoom(1);
    await el.updateComplete;
    button(el, fr("rename"))!.click();
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('input[type="text"]')!;
    input.value = "Salon";
    input.dispatchEvent(new Event("input"));
    await el.updateComplete;
    button(el, fr("apply"))!.click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(sent.filter((m) => m.type === "dreame_control/rooms/edit")).toHaveLength(1);
    expect(el.shadowRoot!.querySelector(".message.error")).not.toBeNull();
    expect([...el.mapState().selected]).toEqual([1]);
  });

  it("Annuler : plus d'action en cours (champ de nom retiré)", async () => {
    const { el } = await setup();
    el.openRoom(1);
    await el.updateComplete;
    button(el, fr("rename"))!.click();
    await el.updateComplete;
    button(el, fr("cancel"))!.click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('input[type="text"]')).toBeNull();
    expect(button(el, fr("apply"))).toBeUndefined();
  });
});

describe("outil Pièces : diviser et fusionner", () => {
  it("diviser : ligne posée sur la pièce, déplacée sur la carte, envoyée ; touches ignorées pendant", async () => {
    const { el, sent } = await setup();
    el.openRoom(2);
    await el.updateComplete;
    button(el, fr("split"))!.click();
    await el.updateComplete;
    expect(hints(el)).toContain(fr("split_hint"));
    const [line] = el.mapState().shapes;
    expect(line.style).toBe("split");
    // Pièce touchée pendant la division : la sélection ne change pas.
    await tap(el, 1);
    expect([...el.mapState().selected]).toEqual([2]);
    const moved: Shape = { ...line, points: [1000, 0, 3000, 0] };
    el.onShapeChange(moved);
    await el.updateComplete;
    expect(el.mapState().shapes).toEqual([moved]);
    button(el, fr("apply"))!.click();
    await settle(el);
    expect(sent.find((m) => m.type === "dreame_control/rooms/edit")).toMatchObject({ op: "split", segment: 2, line: [1000, 0, 3000, 0], map_id: 3 });
  });

  it("diviser une pièce inconnue : pas de ligne, Appliquer n'envoie rien", async () => {
    const { el, sent } = await setup();
    el.openRoom(9);
    await el.updateComplete;
    button(el, fr("split"))!.click();
    await el.updateComplete;
    expect(el.mapState().shapes).toEqual([]);
    button(el, fr("apply"))!.click();
    await settle(el);
    expect(sent.some((m) => m.type === "dreame_control/rooms/edit")).toBe(false);
  });

  it("ligne de division supprimée sur la carte : division abandonnée", async () => {
    const { el } = await setup();
    el.openRoom(2);
    await el.updateComplete;
    button(el, fr("split"))!.click();
    await el.updateComplete;
    const [line] = el.mapState().shapes;
    el.onShapeDelete(line);
    await el.updateComplete;
    expect(el.mapState().shapes).toEqual([]);
    expect(button(el, fr("apply"))).toBeUndefined();
  });

  it("fusionner deux pièces : question avec leurs noms, envoi des deux pièces", async () => {
    const { el, sent } = await setup();
    await openRooms(el);
    await tap(el, 1);
    await tap(el, 3);
    button(el, fr("merge"))!.click();
    await el.updateComplete;
    expect(hints(el)).toContain(fr("merge_hint", { rooms: "Cuisine + Bureau" }));
    button(el, fr("apply"))!.click();
    await settle(el);
    expect(sent.find((m) => m.type === "dreame_control/rooms/edit")).toMatchObject({ op: "merge", segments: [1, 3] });
  });
});

describe("outil Pièces : réglages par pièce", () => {
  const options = { attributes: { options: ["a", "b"], friendly_name: "Robot Aspiration" } };

  it("listes room_N du robot affichées (type de pièce compris) ; aucune : invitation aux réglages personnalisés", async () => {
    const { el } = await setup({
      entities: { select: { room_1_suction_level: "select.room_1_suction", room_1_name: "select.room_1_name" } },
      states: {
        "select.room_1_suction": { entity_id: "select.room_1_suction", state: "a", ...options },
        "select.room_1_name": { entity_id: "select.room_1_name", state: "a", attributes: { options: ["a", "b"] } },
      },
    });
    el.openRoom(1);
    await el.updateComplete;
    const titles = [...el.shadowRoot!.querySelectorAll(".fold-body.open .row-label")].map((t) => t.textContent!.trim());
    expect(titles).toContain(fr("room_type"));
    expect(titles).toContain("Aspiration");
    expect(hints(el)).not.toContain(fr("room_settings_off"));
    el.openRoom(2);
    await el.updateComplete;
    expect(hints(el)).toContain(fr("room_settings_off"));
  });

  it("type de sol : parquet envoyé (autres pièces gardées), puis sens des lames", async () => {
    const { el, sent } = await setup({
      caps: { floor_material: true, floor_direction_cleaning: true },
      rooms: [room(1, "Cuisine"), room(2, "Séjour", { floorMaterial: 2, floorDirection: null })],
    });
    el.openRoom(1);
    await el.updateComplete;
    expect(button(el, fr("floor_horizontal"))).toBeUndefined();
    button(el, fr("floor_wood"))!.click();
    await settle(el);
    expect(sent.filter((m) => m.type === "dreame_control/rooms/settings")).toEqual([
      { type: "dreame_control/rooms/settings", entry_id: "e1", setting: "floor_material", material: { "1": [1, 0], "2": [2, 0] }, map_id: 3 },
    ]);
    // Valeur envoyée affichée d'avance : le sens des lames est proposé.
    button(el, fr("floor_vertical"))!.click();
    await settle(el);
    const last = sent.filter((m) => m.type === "dreame_control/rooms/settings").pop()!;
    expect(last.material).toEqual({ "1": [1, 90], "2": [2, 0] });
  });

  it("réglage refusé par le serveur : la valeur envoyée n'est plus affichée", async () => {
    const { el } = await setup({
      caps: { floor_material: true, floor_direction_cleaning: true },
      ws: (m) => {
        if (m.type === "dreame_control/rooms/settings") throw new Error("refus");
        return null;
      },
    });
    el.openRoom(1);
    await el.updateComplete;
    button(el, fr("floor_wood"))!.click();
    await settle(el);
    expect(button(el, fr("floor_wood"))!.getAttribute("aria-pressed")).toBe("false");
    expect(button(el, fr("floor_none"))!.getAttribute("aria-pressed")).toBe("true");
    expect(el.shadowRoot!.querySelector(".message.error")).not.toBeNull();
  });

  it("masquer la pièce : liste des pièces masquées envoyée ; autre étage sur le robot : rien", async () => {
    const { el, sent } = await setup({ caps: { segment_visibility: true } });
    el.openRoom(1);
    await el.updateComplete;
    el.shadowRoot!.querySelector<HTMLButtonElement>(`.fold-body.open button.switch[aria-label="${fr("hide_room")}"]`)!.click();
    await settle(el);
    expect(sent.find((m) => m.type === "dreame_control/rooms/settings")).toMatchObject({ setting: "hidden_segments", segments: [1] });
  });

  it("type de sol sur un autre étage que celui du robot : message, rien n'est envoyé", async () => {
    const { el, sent } = await setup({ caps: { floor_material: true } });
    el.openRoom(1);
    await el.updateComplete;
    // Le robot passe sur un autre étage (pièce toujours affichée).
    const vacuum = el.hass!.states["vacuum.robot"];
    el.hass = { ...el.hass!, states: { ...el.hass!.states, "vacuum.robot": { ...vacuum, attributes: { selected_map_id: 4 } } } } as HomeAssistant;
    await el.updateComplete;
    expect(hints(el)).toContain(fr("floor_not_selected"));
    expect(sent.some((m) => m.type === "dreame_control/rooms/settings")).toBe(false);
  });
});

describe("outil Pièces : ordre de nettoyage", () => {
  const seq = { switch: { cleaning_sequence: "switch.robot_cleaning_sequence" } };
  const seqState = { "switch.robot_cleaning_sequence": { entity_id: "switch.robot_cleaning_sequence", state: "on", attributes: { friendly_name: "Robot Ordre" } } };

  it("ordre actuel du robot affiché, bascule « Ordre » rangée avec lui", async () => {
    const { el, hass } = await setup({
      entities: seq,
      states: seqState,
      rooms: [room(1, "Cuisine", { order: 2 }), room(2, "Séjour", { order: 1 }), room(3, "Bureau")],
    });
    await openRooms(el);
    expect(hints(el)).toContain("1. Séjour → 2. Cuisine");
    el.shadowRoot!.querySelector<HTMLButtonElement>('.fold-body.open button.switch[aria-label="Ordre"]')!.click();
    expect(hass.callService).toHaveBeenCalledWith("switch", "toggle", { entity_id: "switch.robot_cleaning_sequence" });
  });

  it("aucun ordre : « le robot choisit » ; pièce masquée sans rang ; Annuler", async () => {
    const { el } = await setup({
      entities: seq,
      states: seqState,
      rooms: [room(1, "Cuisine"), room(2, "Séjour", { hidden: true })],
    });
    await openRooms(el);
    expect(hints(el)).toContain(fr("order_none"));
    button(el, fr("order_set"))!.click();
    await el.updateComplete;
    await tap(el, 2);
    expect(el.mapState().order?.size).toBe(0);
    // Bouton de la pièce dans la liste de l'ordre.
    button(el, "Cuisine")!.click();
    await el.updateComplete;
    expect([...el.mapState().order!.entries()]).toEqual([[1, 1]]);
    button(el, fr("cancel"))!.click();
    await el.updateComplete;
    expect(el.mapState().order).toBeUndefined();
  });

  it("enregistrement refusé : le choix reste ouvert", async () => {
    const { el } = await setup({
      entities: seq,
      states: seqState,
      ws: (m) => {
        if (m.type === "dreame_control/rooms/settings") throw new Error("refus");
        return null;
      },
    });
    await openRooms(el);
    button(el, fr("order_set"))!.click();
    await el.updateComplete;
    await tap(el, 3);
    el.shadowRoot!.querySelector<HTMLButtonElement>(".fold-body.open button.btn.primary.big")!.click();
    await settle(el);
    expect(el.shadowRoot!.querySelector(".message.error")).not.toBeNull();
    expect(el.mapState().order).toBeDefined();
    expect(hints(el)).toContain(fr("order_hint"));
  });

  it("ordre envoyé : rangs affichés d'avance, retirés quand la carte les reflète", async () => {
    const { el } = await setup({ entities: seq, states: seqState, rooms: [room(1, "Cuisine"), room(2, "Séjour")] });
    await openRooms(el);
    button(el, fr("order_set"))!.click();
    await el.updateComplete;
    await tap(el, 2);
    el.shadowRoot!.querySelector<HTMLButtonElement>(".fold-body.open button.btn.primary.big")!.click();
    await settle(el);
    expect(message(el)).toBe(fr("order_saved"));
    expect([...el.mapState().order!.entries()]).toEqual([[2, 1], [1, 2]]);
    // Nouvelle carte avec cet ordre : plus d'affichage d'avance.
    el.model = { ...el.model!, rooms: [room(1, "Cuisine", { order: 2 }), room(2, "Séjour", { order: 1 })] } as unknown as MapModel;
    await el.updateComplete;
    expect(el.mapState().order).toBeUndefined();
  });
});
