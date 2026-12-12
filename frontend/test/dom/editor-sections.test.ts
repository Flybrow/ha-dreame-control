// @vitest-environment happy-dom
// Onglet Carte & zones : deux sections repliables (zones, carte), une seule dépliée à la fois,
// chacune avec son explication ; « Zone de nettoyage » pour tous les robots.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/editor-section";
import type { DcEditorSection } from "../../src/views/editor-section";
import type { DeviceInfo } from "../../src/api";
import type { MapModel } from "../../src/map/model";
import type { HomeAssistant } from "../../src/ha-types";

const mount = async () => {
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3 } } },
    callWS: async (msg: { type: string }) =>
      msg.type === "dreame_control/maps/list" ? { maps: [], multi_map: false, can_recover: false, running: false } : [],
    callService: async () => undefined,
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  const model = { floorId: 3, rooms: [{ id: 1, name: "Cuisine", order: 0, x: 0, y: 0, hidden: false, floorMaterial: 0, floorDirection: null }], noGo: [], noMop: [], walls: [], furnitures: [] } as unknown as MapModel;
  const el = document.createElement("dc-editor-section") as DcEditorSection;
  Object.assign(el, { hass, device, model });
  document.body.append(el);
  await el.updateComplete;
  return el;
};
const folds = (el: DcEditorSection) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.fold")];
const fold = (el: DcEditorSection, title: string) => folds(el).find((b) => b.textContent!.includes(title))!;
/** Outils de la section dépliée (le contenu des sections repliées reste en place, inerte). */
const tools = (el: DcEditorSection) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>(".fold-body.open .segmented button")].map((b) => b.textContent!.trim());
const active = (el: DcEditorSection) => el.shadowRoot!.querySelector(".fold-body.open .segmented button.on")?.textContent!.trim();
const toolButton = (el: DcEditorSection, label: string) =>
  [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>(".fold-body.open .segmented button")].find((b) => b.textContent!.trim() === label)!;
const click = async (el: DcEditorSection, button: HTMLButtonElement) => {
  button.click();
  await el.updateComplete;
};

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("Carte & zones : sections", () => {
  it("à l'arrivée : « Gestion des zones » dépliée sur Interdites, « Gestion de la carte » repliée ; explications", async () => {
    const el = await mount();
    expect(folds(el).map((b) => b.textContent!.trim())).toEqual(["Gestion des zones", "Gestion de la carte"]);
    expect(folds(el).map((b) => b.getAttribute("aria-expanded"))).toEqual(["true", "false"]);
    expect(active(el)).toBe("Interdites");
    // Outils des zones seulement ; « Zone de nettoyage » (robot sans meubles : pas d'outil Meubles).
    expect(tools(el)).toEqual(["Interdites", "Murs", "Zone de nettoyage"]);
    const descs = [...el.shadowRoot!.querySelectorAll(".fold-desc")].map((d) => d.textContent);
    expect(descs[0]).toMatch(/^Zones interdites, .*« Enregistrer »\.$/);
    expect(descs[1]).toMatch(/^Pièces .*image de fond \(à enregistrer\)\. Les autres actions s'appliquent tout de suite\.$/);
  });

  it("une seule dépliée : déplier la carte replie les zones et ouvre Pièces ; le titre ouvert la replie", async () => {
    const el = await mount();
    await click(el, fold(el, "Gestion de la carte"));
    expect(folds(el).map((b) => b.getAttribute("aria-expanded"))).toEqual(["false", "true"]);
    expect(tools(el)).toEqual(["Pièces", "Cartes", "Image de fond"]);
    expect(active(el)).toBe("Pièces");
    await click(el, fold(el, "Gestion de la carte"));
    expect(folds(el).map((b) => b.getAttribute("aria-expanded"))).toEqual(["false", "false"]);
    expect(tools(el)).toEqual([]);
    // Repliées : contenu inerte et masqué aux lecteurs d'écran, gardé pour l'animation.
    expect([...el.shadowRoot!.querySelectorAll(".fold-body")].map((b) => [b.hasAttribute("inert"), b.getAttribute("aria-hidden")])).toEqual([
      [true, "true"],
      [true, "true"],
    ]);
  });

  it("chaque section rouvre son dernier outil", async () => {
    const el = await mount();
    await click(el, toolButton(el, "Murs"));
    await click(el, fold(el, "Gestion de la carte"));
    await click(el, toolButton(el, "Cartes"));
    await click(el, fold(el, "Gestion des zones"));
    expect(active(el)).toBe("Murs");
    await click(el, fold(el, "Gestion de la carte"));
    expect(active(el)).toBe("Cartes");
  });

  it("réglages d'une pièce demandés (appui long), sections repliées : la carte se déplie, pièce choisie", async () => {
    const el = await mount();
    await click(el, fold(el, "Gestion des zones"));
    expect(folds(el).map((b) => b.getAttribute("aria-expanded"))).toEqual(["false", "false"]);
    el.openRoom(1);
    await el.updateComplete;
    expect(folds(el).map((b) => b.getAttribute("aria-expanded"))).toEqual(["false", "true"]);
    expect(active(el)).toBe("Pièces");
    expect([...el.mapState().selected]).toEqual([1]);
  });

  it("sections repliées : la carte n'offre rien à modifier (ni formes, ni sélection)", async () => {
    const el = await mount();
    const internals = el as unknown as { _shapes: Array<{ id: string; style: string; kind: string; points: number[] }>; _dirty: boolean };
    internals._shapes = [{ id: "z1", kind: "rect", style: "no-go", points: [0, 0, 1000, 1000] }];
    await click(el, fold(el, "Gestion des zones"));
    expect(el.mapState()).toMatchObject({ shapes: [], hideRestrictions: false });
    expect([...el.mapState().selected]).toEqual([]);
    el.onShapeDelete(internals._shapes[0] as never);
    el.onShapeChange({ ...internals._shapes[0], points: [5, 5, 900, 900] } as never);
    expect(internals._shapes).toEqual([{ id: "z1", kind: "rect", style: "no-go", points: [0, 0, 1000, 1000] }]);
    expect(internals._dirty).toBe(false);
    // Dépliée : les formes reviennent.
    await click(el, fold(el, "Gestion des zones"));
    expect(el.mapState().shapes).toHaveLength(1);
  });

  it("outil Pièces, section repliée : un appui sur la carte ne sélectionne rien", async () => {
    const el = await mount();
    await click(el, fold(el, "Gestion de la carte"));
    await click(el, fold(el, "Gestion de la carte"));
    el.onMapTap({ room: 1, mm: [0, 0] } as never);
    await click(el, fold(el, "Gestion de la carte"));
    expect(active(el)).toBe("Pièces");
    expect([...el.mapState().selected]).toEqual([]);
  });

  it("image de fond en cours de réglage : replier la section la garde (rien n'est perdu, rien à confirmer)", async () => {
    const el = await mount();
    await click(el, fold(el, "Gestion de la carte"));
    await click(el, toolButton(el, "Image de fond"));
    const editor = el.shadowRoot!.querySelector("dc-background-editor");
    expect(editor).not.toBeNull();
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    await click(el, fold(el, "Gestion de la carte"));
    expect(confirm).not.toHaveBeenCalled();
    expect(fold(el, "Gestion de la carte").getAttribute("aria-expanded")).toBe("false");
    // Même élément, toujours en place (son brouillon avec lui).
    expect(el.shadowRoot!.querySelector("dc-background-editor")).toBe(editor);
  });

  it("résultat d'une action : encore visible et annoncé une fois la section repliée", async () => {
    const el = await mount();
    (el as unknown as { _message: unknown })._message = { text: "Enregistré.", error: false };
    await el.updateComplete;
    await click(el, fold(el, "Gestion des zones"));
    expect(el.shadowRoot!.querySelector("[role=status]")!.textContent).toBe("Enregistré.");
  });
});
