// @vitest-environment happy-dom
// Éditeur de carte, zones dessinées : ajout au centre de la carte, enregistrement (étage,
// zones en biais, meubles expérimentaux, erreurs, écriture partielle), annulation, autre étage,
// historique ; délégation à l'image de fond et à l'aperçu d'une carte.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/editor-section";
import type { DcEditorSection } from "../../src/views/editor-section";
import type { DeviceInfo } from "../../src/api";
import type { MapModel } from "../../src/map/model";
import type { DcMapView } from "../../src/map/map-view";
import type { HomeAssistant } from "../../src/ha-types";
import type { Shape } from "../../src/map/shapes";
import { settle } from "./helpers";
import { fr } from "./fake-hass";

const baseModel = (floorId = 3, extra: Record<string, unknown> = {}) =>
  ({
    floorId,
    rooms: [],
    noGo: [],
    noMop: [],
    walls: [],
    furnitures: [],
    toScreen: (x: number, y: number) => [x / 50, y / 50],
    roomAt: () => 5,
    ...extra,
  }) as unknown as MapModel;

interface SetupOptions {
  admin?: boolean;
  model?: MapModel;
  vacuumAttrs?: Record<string, unknown>;
  ws?: (msg: Record<string, any>) => unknown;
  mapView?: boolean;
}

const setup = async (opts: SetupOptions = {}) => {
  const sent: Record<string, any>[] = [];
  const hass = {
    user: { is_admin: opts.admin ?? true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3, ...(opts.vacuumAttrs ?? {}) } } },
    callWS: async (msg: Record<string, any>) => {
      sent.push(msg);
      return opts.ws ? opts.ws(msg) : null;
    },
    callService: async () => undefined,
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", model: null, firmware: null, entities: { vacuum: { vacuum: "vacuum.robot" } } } as DeviceInfo;
  const el = document.createElement("dc-editor-section") as DcEditorSection;
  // Carte : seul le centre de la vue sert ici (là où une forme est ajoutée).
  const mapView = opts.mapView === false ? undefined : ({ centerMm: () => [5000, 5000] } as unknown as DcMapView);
  Object.assign(el, { hass, device, model: opts.model ?? baseModel(), mapView });
  document.body.append(el);
  await el.updateComplete;
  return { el, sent };
};

const root = (el: DcEditorSection) => el.shadowRoot!;
const button = (el: DcEditorSection, text: string) =>
  [...root(el).querySelectorAll<HTMLButtonElement>(".fold-body.open button")].find((b) => b.textContent!.trim() === text);
const tool = async (el: DcEditorSection, label: string) => {
  [...root(el).querySelectorAll<HTMLButtonElement>(".fold-body.open .segmented button")].find((b) => b.textContent!.trim() === label)!.click();
  await el.updateComplete;
};
const tools = (el: DcEditorSection) => [...root(el).querySelectorAll<HTMLButtonElement>(".fold-body.open .segmented button")].map((b) => b.textContent!.trim());
/** Bouton « + … » d'ajout (le libellé peut être aussi celui d'un outil : « Tapis »). */
const add = async (el: DcEditorSection, label: string) => {
  [...root(el).querySelectorAll<HTMLButtonElement>(".fold-body.open button.btn.outline")].find((b) => b.textContent!.trim() === label)!.click();
  await el.updateComplete;
};
const saveButton = (el: DcEditorSection) => root(el).querySelector<HTMLButtonElement>(".fold-body.open button.btn.primary.big")!;
const save = async (el: DcEditorSection) => {
  saveButton(el).click();
  await settle(el);
};
const count = (el: DcEditorSection) => root(el).querySelector(".fold-body.open .actions .hint")?.textContent!.trim();
const message = (el: DcEditorSection) => root(el).querySelector("[role=status].message");
const ofType = (sent: Record<string, any>[], type: string) => sent.filter((m) => m.type === `dreame_control/${type}`);

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("droits et outils proposés", () => {
  it("non-administrateur : seulement « réservé aux administrateurs »", async () => {
    const { el } = await setup({ admin: false });
    expect(root(el).querySelector(".hint.center")!.textContent).toBe(fr("admin_only"));
    expect(root(el).querySelector("button")).toBeNull();
  });

  it("serpillière, tapis, seuils, rideaux : outils selon le robot et la carte", async () => {
    const { el } = await setup({ vacuumAttrs: { water_volume: "low" }, model: baseModel(3, { carpets: [], virtualThresholds: [], curtains: [] }) });
    expect(tools(el)).toEqual([fr("tool_no_go"), fr("tool_no_mop"), fr("tool_wall"), fr("tool_carpet"), fr("tool_threshold"), fr("tool_cleaning_zone"), fr("tool_curtain")]);
    const { el: plain } = await setup();
    expect(tools(plain)).toEqual([fr("tool_no_go"), fr("tool_wall"), fr("tool_cleaning_zone")]);
  });
});

describe("ajout et enregistrement des zones", () => {
  it("zone interdite ajoutée au centre de la vue, enregistrée avec l'étage ; attente de la carte", async () => {
    const { el, sent } = await setup();
    expect(saveButton(el).disabled).toBe(true);
    await add(el, fr("add_no_go"));
    expect(count(el)).toBe(fr("restrictions_count", { count: 1 }));
    expect(el.isDirty()).toBe(true);
    await save(el);
    expect(ofType(sent, "restrictions/save")).toEqual([
      { type: "dreame_control/restrictions/save", entry_id: "e1", walls: [], zones: [[4500, 4500, 5500, 5500]], no_mops: [], map_id: 3 },
    ]);
    expect(message(el)!.textContent).toBe(fr("saved"));
    expect(el.isDirty()).toBe(false);
    // Carte pas encore à jour (sans la zone) : la zone envoyée reste affichée.
    el.model = baseModel(3);
    await el.updateComplete;
    expect(count(el)).toBe(fr("restrictions_count", { count: 1 }));
    // La carte la montre : formes relues depuis la carte.
    el.model = baseModel(3, { noGo: [[[4500, 4500], [5500, 4500], [5500, 5500], [4500, 5500]]] });
    await el.updateComplete;
    expect(el.mapState().shapes.map((s) => s.points)).toEqual([[4500, 4500, 5500, 5500]]);
  });

  it("zones envoyées sans accusé de réception : « pas encore confirmé »", async () => {
    const { el } = await setup({ ws: (m) => (m.type === "dreame_control/restrictions/save" ? { confirmed: false } : null) });
    await add(el, fr("add_no_go"));
    await save(el);
    expect(message(el)!.textContent).toBe(fr("saved_unconfirmed"));
  });

  it("sans carte affichée : rien n'est ajouté", async () => {
    const { el } = await setup({ mapView: false });
    await add(el, fr("add_no_go"));
    expect(count(el)).toBe(fr("restrictions_count", { count: 0 }));
    expect(el.isDirty()).toBe(false);
  });

  it("murs, seuils et rideaux : des lignes ; rideaux expérimentaux", async () => {
    const { el } = await setup({ model: baseModel(3, { virtualThresholds: [], curtains: [] }) });
    await tool(el, fr("tool_wall"));
    await add(el, fr("add_wall"));
    await tool(el, fr("tool_threshold"));
    await add(el, fr("add_threshold"));
    await tool(el, fr("tool_curtain"));
    expect(root(el).querySelector(".fold-body.open .message")!.textContent).toBe(fr("experimental_hint"));
    await add(el, fr("add_curtain"));
    expect(el.mapState().shapes.map((s) => [s.kind, s.style])).toEqual([
      ["line", "wall"],
      ["line", "threshold"],
      ["line", "curtain"],
    ]);
  });

  it("zone sans serpillière : un rectangle de ce style", async () => {
    const { el } = await setup({ vacuumAttrs: { water_volume: "low" } });
    await tool(el, fr("tool_no_mop"));
    await add(el, fr("add_no_mop"));
    expect(el.mapState().shapes.map((s) => [s.kind, s.style])).toEqual([["rect", "no-mop"]]);
  });

  it("annuler les modifications : formes de la carte, plus rien à enregistrer", async () => {
    const { el } = await setup();
    await add(el, fr("add_no_go"));
    root(el).querySelector<HTMLButtonElement>(`.fold-body.open button[title="${fr("discard")}"]`)!.click();
    await el.updateComplete;
    expect(count(el)).toBe(fr("restrictions_count", { count: 0 }));
    expect(el.isDirty()).toBe(false);
  });

  it("carte aux zones en biais : redressement refusé, rien n'est envoyé", async () => {
    const { el, sent } = await setup({ model: baseModel(3, { angledZones: true }) });
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    await add(el, fr("add_no_go"));
    await save(el);
    expect(confirm).toHaveBeenCalledWith(fr("angled_zones_confirm"));
    expect(sent).toEqual([]);
    expect(el.isDirty()).toBe(true);
  });

  it("refus du serveur : « Erreur : … », modifications gardées", async () => {
    const { el } = await setup({
      ws: (m) => {
        if (m.type === "dreame_control/restrictions/save") throw new Error("robot injoignable");
        return null;
      },
    });
    await add(el, fr("add_no_go"));
    await save(el);
    expect(message(el)!.classList.contains("error")).toBe(true);
    expect(message(el)!.textContent).toBe(fr("error_prefix", { error: "robot injoignable" }));
    expect(el.isDirty()).toBe(true);
  });
});

describe("meubles (expérimental)", () => {
  const furnitureModel = () => baseModel(3, { furnituresSupported: true });

  it("type choisi, ajouté dans la pièce du centre ; confirmation refusée : rien n'est envoyé", async () => {
    const { el, sent } = await setup({ model: furnitureModel() });
    await tool(el, fr("tool_furniture"));
    const select = root(el).querySelector<HTMLSelectElement>(".fold-body.open select")!;
    select.value = "6";
    select.dispatchEvent(new Event("change"));
    await el.updateComplete;
    await add(el, fr("add_furniture"));
    const [shape] = el.mapState().shapes;
    expect(shape.meta).toMatchObject({ type: 6, segmentId: 5, furnitureId: -1 });
    // Table de 1600 × 900 centrée sur la vue.
    expect(shape.points).toEqual([4200, 4550, 5800, 5450]);
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    await save(el);
    expect(confirm).toHaveBeenCalledWith(fr("experimental_confirm"));
    expect(sent).toEqual([]);
  });

  it("confirmé : envoyé par map_objects avec l'étage", async () => {
    const { el, sent } = await setup({ model: furnitureModel() });
    vi.stubGlobal("confirm", () => true);
    await tool(el, fr("tool_furniture"));
    await add(el, fr("add_furniture"));
    await save(el);
    const [msg] = ofType(sent, "map_objects/save");
    expect(msg.map_id).toBe(3);
    expect(msg.furnitures).toHaveLength(1);
    // [id, type, pièce, …] : nouveau meuble (id -1), canapé 2 places par défaut, pièce 5.
    expect(msg.furnitures[0].slice(0, 3)).toEqual([-1, 4, 5]);
    // Zones inchangées : pas réécrites.
    expect(ofType(sent, "restrictions/save")).toEqual([]);
    expect(message(el)!.textContent).toBe(fr("saved"));
  });

  it("zones enregistrées puis meubles refusés : écriture partielle dite précisément", async () => {
    const { el, sent } = await setup({
      model: furnitureModel(),
      ws: (m) => {
        if (m.type === "dreame_control/map_objects/save") throw new Error("meubles refusés");
        return null;
      },
    });
    vi.stubGlobal("confirm", () => true);
    await add(el, fr("add_no_go"));
    await tool(el, fr("tool_furniture"));
    await add(el, fr("add_furniture"));
    await save(el);
    expect(ofType(sent, "restrictions/save")).toHaveLength(1);
    expect(message(el)!.textContent).toBe(fr("saved_partial", { error: "meubles refusés" }));
    expect(el.isDirty()).toBe(true);
  });

  it("sauvegarde du robot impossible, continuer refusé : erreur, pas de nouvel essai", async () => {
    const { el, sent } = await setup({
      model: furnitureModel(),
      ws: (m) => {
        if (m.type === "dreame_control/map_objects/save") throw Object.assign(new Error("pas de sauvegarde"), { code: "backup_failed" });
        return null;
      },
    });
    // Expérimental : oui ; continuer sans sauvegarde : non.
    const answers = [true, false];
    vi.stubGlobal("confirm", () => answers.shift());
    await tool(el, fr("tool_furniture"));
    await add(el, fr("add_furniture"));
    await save(el);
    expect(ofType(sent, "map_objects/save")).toHaveLength(1);
    expect(message(el)!.classList.contains("error")).toBe(true);
  });
});

describe("tapis", () => {
  it("tapis ajouté : tapis ignorés connus renvoyés avec la liste", async () => {
    const { el, sent } = await setup({
      model: baseModel(3, { carpets: [], carpetEllipses: [], carpetInfo: [], deletedCarpets: [[1, 2, 3, 4, 9]] }),
    });
    await tool(el, fr("tool_carpet"));
    await add(el, fr("add_carpet"));
    await save(el);
    const [msg] = ofType(sent, "map_objects/save");
    expect(msg.carpets).toHaveLength(1);
    expect(msg.deleted_carpets).toEqual([[1, 2, 3, 4, 9]]);
  });
});

describe("formes modifiées sur la carte", () => {
  it("forme déplacée puis supprimée : modifications à enregistrer ; sections repliées : ignorées", async () => {
    const { el } = await setup();
    await add(el, fr("add_no_go"));
    const [shape] = el.mapState().shapes;
    const moved: Shape = { ...shape, points: [0, 0, 100, 100] };
    el.onShapeChange(moved);
    await el.updateComplete;
    expect(el.mapState().shapes).toEqual([moved]);
    el.onShapeDelete(moved);
    await el.updateComplete;
    expect(el.mapState().shapes).toEqual([]);
    expect(el.isDirty()).toBe(true);
    // Section repliée par son titre : la carte n'offre plus rien, les gestes sont ignorés.
    await add(el, fr("add_no_go"));
    const [again] = el.mapState().shapes;
    [...root(el).querySelectorAll<HTMLButtonElement>("button.fold")].find((b) => b.getAttribute("aria-expanded") === "true")!.click();
    await el.updateComplete;
    el.onShapeChange({ ...again, points: [1, 1, 2, 2] });
    el.onShapeDelete(again);
    expect(el.mapState().shapes).toEqual([]);
    const internal = el as unknown as { _shapes: Shape[] };
    expect(internal._shapes).toEqual([again]);
  });
});

describe("autre étage", () => {
  it("étage changé avec des modifications : abandonnées, et dit", async () => {
    const { el } = await setup();
    await add(el, fr("add_no_go"));
    el.model = baseModel(4);
    await el.updateComplete;
    expect(message(el)!.textContent).toBe(fr("edit_map_changed"));
    expect(el.isDirty()).toBe(false);
    expect(el.mapState().shapes).toEqual([]);
  });

  it("carte modifiée sur place (autre étage) avant l'enregistrement : refus, rien n'est envoyé", async () => {
    const model = baseModel(3);
    const { el, sent } = await setup({ model });
    await add(el, fr("add_no_go"));
    (model as unknown as { floorId: number }).floorId = 4;
    await save(el);
    expect(sent).toEqual([]);
    expect(message(el)!.textContent).toBe(fr("edit_map_changed"));
  });
});

describe("historique des zones", () => {
  const snapshot = { id: "s1", ts: 1_765_000_000_000, map_id: 3, floor_key: true, reason: "edit", data: { zones: [[0, 0, 1000, 1000]], no_mops: [], walls: [] } };

  it("historique replié par un second appui (pas de nouvelle lecture)", async () => {
    const { el, sent } = await setup({ ws: (m) => (m.type === "dreame_control/history/list" ? [snapshot] : null) });
    const history = () => root(el).querySelector<HTMLButtonElement>(`.fold-body.open button[title="${fr("history")}"]`)!;
    history().click();
    await settle(el);
    expect(button(el, fr("restore"))).toBeDefined();
    history().click();
    await settle(el);
    expect(button(el, fr("restore"))).toBeUndefined();
    expect(ofType(sent, "history/list")).toHaveLength(1);
  });

  it("lecture impossible : erreur affichée", async () => {
    const { el } = await setup({
      ws: (m) => {
        if (m.type === "dreame_control/history/list") throw new Error("historique illisible");
        return null;
      },
    });
    root(el).querySelector<HTMLButtonElement>(`.fold-body.open button[title="${fr("history")}"]`)!.click();
    await settle(el);
    expect(message(el)!.classList.contains("error")).toBe(true);
    expect(message(el)!.textContent).toContain("historique illisible");
  });

  it("restaurer avec des modifications en cours : avertissement d'abandon ; sans accusé : « pas encore confirmé »", async () => {
    const { el, sent } = await setup({
      ws: (m) => (m.type === "dreame_control/history/list" ? [snapshot] : m.type === "dreame_control/history/restore" ? { confirmed: false } : null),
    });
    await add(el, fr("add_no_go"));
    root(el).querySelector<HTMLButtonElement>(`.fold-body.open button[title="${fr("history")}"]`)!.click();
    await settle(el);
    const confirm = vi.fn(() => true);
    vi.stubGlobal("confirm", confirm);
    button(el, fr("restore"))!.click();
    await settle(el);
    expect(confirm).toHaveBeenCalledWith(fr("restore_discard_confirm"));
    expect(ofType(sent, "history/restore")).toEqual([{ type: "dreame_control/history/restore", entry_id: "e1", snapshot_id: "s1" }]);
    expect(message(el)!.textContent).toBe(fr("saved_unconfirmed"));
    expect(el.isDirty()).toBe(false);
    expect(el.mapState().shapes.map((s) => s.points)).toEqual([[0, 0, 1000, 1000]]);
  });
});

describe("cartes et image de fond", () => {
  const openMapGroup = async (el: DcEditorSection) => {
    [...root(el).querySelectorAll<HTMLButtonElement>("button.fold")].find((b) => b.textContent!.includes("Gestion de la carte"))!.click();
    await el.updateComplete;
  };

  it("aperçu d'une carte (outil Cartes) montré sur la carte, refermé depuis la carte", async () => {
    const { el } = await setup({ ws: (m) => (m.type === "dreame_control/maps/list" ? { maps: [], multi_map: false, can_recover: false, running: false } : null) });
    await openMapGroup(el);
    await tool(el, fr("tool_maps"));
    const panel = root(el).querySelector("dc-maps-panel")!;
    const clear = vi.fn();
    (panel as unknown as { clearPreview: () => void }).clearPreview = clear;
    const preview = { model: baseModel(9), label: "Ancienne carte" };
    panel.dispatchEvent(new CustomEvent("preview", { detail: preview }));
    await el.updateComplete;
    expect(el.mapState().override).toBe(preview);
    el.onOverrideClose();
    await el.updateComplete;
    expect(clear).toHaveBeenCalled();
    expect(el.mapState().override).toBeUndefined();
  });

  it("image de fond : cadre et image de l'éditeur sur la carte, cadre déplacé transmis ; réglage non enregistré protégé", async () => {
    const { el } = await setup();
    await openMapGroup(el);
    await tool(el, fr("tool_background"));
    const editor = root(el).querySelector("dc-background-editor") as unknown as {
      isDirty: () => boolean;
      mapPart: () => unknown;
      onFrameChange: (s: Shape) => void;
    } & HTMLElement;
    const frame: Shape = { id: "bg", kind: "rect", style: "background", points: [0, 0, 10, 10] };
    const background = { image: "x" };
    editor.mapPart = () => ({ shapes: [frame], background });
    editor.onFrameChange = vi.fn();
    editor.dispatchEvent(new CustomEvent("background-change"));
    await el.updateComplete;
    expect(el.mapState()).toMatchObject({ shapes: [frame], background });
    el.onShapeChange({ ...frame, points: [1, 1, 11, 11] });
    expect(editor.onFrameChange).toHaveBeenCalledWith({ ...frame, points: [1, 1, 11, 11] });
    // Réglage en cours : la section le signale, quitter l'outil demande confirmation.
    editor.isDirty = () => true;
    expect(el.isDirty()).toBe(true);
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    await tool(el, fr("tool_rooms"));
    expect(confirm).toHaveBeenCalledWith(fr("bg_discard_confirm"));
    expect(root(el).querySelector("dc-background-editor")).toBe(editor);
    // Image de fond sans brouillon : rien sur la carte.
    editor.mapPart = () => undefined;
    expect(el.mapState().shapes).toEqual([]);
  });
});
