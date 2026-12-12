// @vitest-environment happy-dom
// Outil « Zone de nettoyage » : zones nommées gardées par HA (nom demandé à l'ajout, unique),
// renommables, nom affiché sur la carte au choix (œil) ; « Meubles » seulement pour un robot
// qui les gère.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/editor-section";
import type { DcEditorSection } from "../../src/views/editor-section";
import type { DeviceInfo } from "../../src/api";
import type { MapModel } from "../../src/map/model";
import type { CleaningZone } from "../../src/map/local-map";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

const SOFA: CleaningZone = { id: "a1b2c3", name: "Canapé", x: 1000, y: 500, width: 1500, height: 900, angle: 0, show_name: false };

const mount = async (opts: { furnitures?: boolean; zones?: CleaningZone[] } = {}) => {
  const calls: Array<Record<string, unknown>> = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3 } } },
    callWS: async (msg: Record<string, unknown>) => {
      calls.push(msg);
      return null;
    },
    callService: async () => undefined,
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  const model = {
    floorId: 3,
    rooms: [],
    noGo: [],
    noMop: [],
    walls: [],
    furnitures: [],
    furnituresSupported: !!opts.furnitures,
  } as unknown as MapModel;
  const el = document.createElement("dc-editor-section") as DcEditorSection;
  Object.assign(el, { hass, device, model, localFloor: { zones: opts.zones ?? [] }, mapView: { centerMm: () => [2000, 2000] } });
  document.body.append(el);
  await el.updateComplete;
  return { el, calls };
};
const root = (el: DcEditorSection) => el.shadowRoot!;
const tools = (el: DcEditorSection) => [...root(el).querySelectorAll<HTMLButtonElement>(".fold-body.open .segmented button")];
const openTool = async (el: DcEditorSection, label: string) => {
  tools(el).find((b) => b.textContent!.trim() === label)!.click();
  await el.updateComplete;
};
const button = (el: DcEditorSection, text: string) =>
  [...root(el).querySelectorAll<HTMLButtonElement>(".fold-body.open button")].find((b) => b.textContent!.trim() === text || b.title === text)!;
const newName = (el: DcEditorSection) => root(el).querySelector<HTMLInputElement>('.fold-body.open input[placeholder="Nom de la zone"]')!;
const listNames = (el: DcEditorSection) => [...root(el).querySelectorAll<HTMLInputElement>(".fold-body.open .list input")];
const type = async (el: DcEditorSection, input: HTMLInputElement, value: string) => {
  input.value = value;
  input.dispatchEvent(new Event("input"));
  await el.updateComplete;
};
const zoneCalls = (calls: Array<Record<string, unknown>>) => calls.filter((c) => c.type === "dreame_control/local_map/zones");

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("Zone de nettoyage", () => {
  it("« Meubles » seulement pour un robot qui les gère ; « Zone de nettoyage » pour tous", async () => {
    expect(tools((await mount()).el).map((b) => b.textContent!.trim())).toEqual(["Interdites", "Murs", "Zone de nettoyage"]);
    document.body.innerHTML = "";
    expect(tools((await mount({ furnitures: true })).el).map((b) => b.textContent!.trim())).toEqual(["Interdites", "Murs", "Meubles", "Zone de nettoyage"]);
  });

  it("plus de choix de type de meuble : un nom est demandé, puis la zone est enregistrée dans HA", async () => {
    const { el, calls } = await mount();
    await openTool(el, "Zone de nettoyage");
    expect(root(el).querySelector(".fold-body.open select")).toBeNull();
    const add = () => button(el, "Ajouter");
    expect(add().disabled).toBe(true);
    await type(el, newName(el), "  Canapé ");
    add().click();
    await el.updateComplete;
    expect(listNames(el).map((i) => i.value)).toEqual(["Canapé"]);
    expect(newName(el).value).toBe("");
    button(el, "Enregistrer").click();
    await settle(el);
    const [sent] = zoneCalls(calls);
    expect(sent).toMatchObject({ entry_id: "e1", floor: 3 });
    const zones = sent.zones as CleaningZone[];
    expect(zones).toHaveLength(1);
    expect(zones[0]).toMatchObject({ name: "Canapé", x: 2000, y: 2000, width: 1200, height: 1200, angle: 0, show_name: false });
    // Identifiant accepté par le serveur (bouton HA de la zone).
    expect(zones[0].id).toMatch(/^[0-9a-z]{6,32}$/);
  });

  it("nom déjà pris (sans accents ni majuscules) ou vide : ajout et enregistrement refusés, avec la raison", async () => {
    const { el, calls } = await mount({ zones: [SOFA] });
    await openTool(el, "Zone de nettoyage");
    await type(el, newName(el), "CANAPE");
    expect(button(el, "Ajouter").disabled).toBe(true);
    expect(root(el).querySelector('[role="alert"]')!.textContent).toBe("Ce nom est déjà pris par une autre zone.");
    await type(el, newName(el), "");
    // Renommée à vide dans la liste : enregistrement bloqué tant que ce n'est pas corrigé.
    await type(el, listNames(el)[0], " ");
    expect(button(el, "Enregistrer").disabled).toBe(true);
    expect(root(el).querySelector('[role="alert"]')!.textContent).toBe("Donnez un nom à chaque zone.");
    // Depuis un autre outil aussi : tout est enregistré ensemble.
    await openTool(el, "Interdites");
    button(el, "Zone interdite").click();
    await el.updateComplete;
    expect(button(el, "Enregistrer").disabled).toBe(true);
    expect(root(el).querySelector('[role="alert"]')!.textContent).toBe("Donnez un nom à chaque zone.");
    await openTool(el, "Zone de nettoyage");
    await type(el, listNames(el)[0], "Sofa");
    expect(button(el, "Enregistrer").disabled).toBe(false);
    button(el, "Enregistrer").click();
    await settle(el);
    expect(zoneCalls(calls)[0].zones).toEqual([{ ...SOFA, name: "Sofa" }]);
    expect(calls.some((c) => c.type === "dreame_control/restrictions/save")).toBe(true);
  });

  it("l'œil affiche ou masque le nom sur la carte (masqué par défaut), enregistré avec la zone", async () => {
    const { el, calls } = await mount({ zones: [SOFA] });
    await openTool(el, "Zone de nettoyage");
    const eye = () => button(el, "Afficher le nom sur la carte") ?? button(el, "Masquer le nom sur la carte");
    expect(eye().getAttribute("aria-pressed")).toBe("false");
    eye().click();
    await el.updateComplete;
    expect(eye().getAttribute("aria-pressed")).toBe("true");
    expect(eye().title).toBe("Masquer le nom sur la carte");
    // Nom écrit sur la forme de l'éditeur.
    expect(el.mapState().shapes.find((s) => s.style === "cleaning-zone")).toMatchObject({ label: "Canapé", meta: { show: 1 } });
    button(el, "Enregistrer").click();
    await settle(el);
    expect(zoneCalls(calls)[0].zones).toEqual([{ ...SOFA, show_name: true }]);
  });

  it("refus du serveur (nom pris sur un autre étage) : message, rien n'est perdu", async () => {
    const { el } = await mount({ zones: [SOFA] });
    el.hass = {
      ...el.hass!,
      callWS: async () => Promise.reject({ code: "duplicate_name", message: "Bureau" }),
    } as HomeAssistant;
    await openTool(el, "Zone de nettoyage");
    await type(el, listNames(el)[0], "Bureau");
    button(el, "Enregistrer").click();
    await settle(el);
    expect(root(el).querySelector(".message.error, .error")?.textContent).toContain("Nom de zone déjà utilisé (ici ou sur un autre étage) (Bureau)");
    expect(listNames(el)[0].value).toBe("Bureau");
    expect(button(el, "Enregistrer").disabled).toBe(false);
  });
});
