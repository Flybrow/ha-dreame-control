// @vitest-environment happy-dom
// Carte « Sauvegarde » : export du fichier (contenu, nom, zones en biais confirmées, erreur
// affichée) et cas d'échec de l'import (fichier illisible, versions refusées, autre étage,
// programmations interrompues), import au clavier.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/backup-card";
import type { MapModel } from "../../src/map/model";
import { buildConfig, newSchedule } from "../../src/views/automations";
import { settle } from "./helpers";
import { FR, buttonText, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

type Card = HTMLElement & { updateComplete: Promise<boolean> };

const SNAPSHOT = { id: "s1", ts: 1700000000, map_id: 3, floor_key: true, reason: "edit", data: { walls: [], zones: [[0, 0, 1000, 1000]], no_mops: [] } };
const AUTOMATION = buildConfig({ ...newSchedule(), time: "10:00", name: "Matin" }, { vacuum: "vacuum.robot" }, "dreame_control_matin", "Robot");
const BACKUP = {
  format: "dreame-control-backup",
  version: 1,
  created: "2026-12-01T10:00:00.000Z",
  device: "Robot salon",
  entry_id: "e1",
  map_id: 3,
  restrictions: { walls: [[0, 0, 500, 0]], zones: [[0, 0, 1000, 1000]], no_mops: [] },
  history: [SNAPSHOT],
  automations: [AUTOMATION],
};
/** Carte factice : un mur, une zone interdite (quadrilatère), pas de zone sans serpillière. */
const MODEL = {
  floorId: 3,
  angledZones: false,
  walls: [[0, 0, 500, 0, 7]],
  noGo: [
    [
      [100, 0],
      [300, 50],
      [250, 400],
      [0, 300],
    ],
  ],
  noMop: [],
} as unknown as MapModel;

const REGISTRIES = {
  "config/label_registry/list": [{ label_id: "dc", name: "Dreame Control" }],
  "config/category_registry/list": [{ category_id: "dc", name: "Dreame Control" }],
  "config/entity_registry/get": (m: Record<string, unknown>) => ({ entity_id: m.entity_id, platform: "automation", unique_id: "x", labels: ["dc"], categories: { automation: "dc" } }),
};

const mount = async (opts: { ws?: Record<string, unknown>; model?: MapModel; callApi?: (method: string, path: string) => Promise<unknown>; automation?: boolean } = {}) => {
  const automation = opts.automation === false ? [] : [entity("automation.matin", "on", { id: "dreame_control_matin", friendly_name: "Matin" })];
  const fake = fakeHass({
    states: [entity("vacuum.robot", "docked"), ...automation],
    ws: { "search/related": { automation: ["automation.matin"] }, "dreame_control/history/list": [SNAPSHOT], ...REGISTRIES, ...opts.ws },
    callApi: opts.callApi ?? (async (method: string) => (method === "GET" ? AUTOMATION : null)),
  });
  const el = document.createElement("dc-backup-card") as Card;
  Object.assign(el, {
    hass: fake.hass,
    device: fakeDevice({ vacuum: { vacuum: "vacuum.robot" } }, { name: "Robot salon", robot_id: "rid", device_ids: ["d1"] }),
    model: opts.model,
  });
  document.body.append(el);
  await settle(el);
  return { el, ...fake };
};
const root = (el: Card) => el.shadowRoot!;
const message = (el: Card) => root(el).querySelector('[role="status"]');
const startsWith = (el: Card, start: string) => [...root(el).querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim().startsWith(start));
const pick = async (el: Card, text: string) => {
  const input = root(el).querySelector<HTMLInputElement>("input[type=file]")!;
  Object.defineProperty(input, "files", { value: [new File([text], "sauvegarde.json", { type: "application/json" })], configurable: true });
  input.dispatchEvent(new Event("change"));
  await settle(el);
};

/** Fichiers « téléchargés » : contenu et nom. */
let downloads: Array<{ name: string; blob: Blob }>;
beforeAll(() => loadLanguage(FR));
beforeEach(() => {
  downloads = [];
  let last: Blob | undefined;
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    last = blob as Blob;
    return "blob:sauvegarde";
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    downloads.push({ name: this.download, blob: last! });
  });
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("sauvegarde : export", () => {
  it("fichier : robot, étage, rectangles des zones, murs sans leur type, versions, programmations ; nom daté", async () => {
    const { el } = await mount({ model: MODEL });
    buttonText(root(el), fr("export"))!.click();
    await settle(el, 12);
    expect(downloads).toHaveLength(1);
    expect(downloads[0].name).toMatch(/^dreame-control-robot-salon-\d{4}-\d{2}-\d{2}\.json$/);
    const data = JSON.parse(await downloads[0].blob.text());
    expect(data).toMatchObject({
      format: "dreame-control-backup",
      version: 1,
      device: "Robot salon",
      robot_id: "rid",
      entry_id: "e1",
      map_id: 3,
      restrictions: { walls: [[0, 0, 500, 0]], zones: [[0, 0, 300, 400]], no_mops: [] },
      history: [SNAPSHOT],
    });
    expect(data.automations).toHaveLength(1);
    expect(data.automations[0].id).toBe("dreame_control_matin");
    expect(downloads[0].name.slice(-15, -5)).toBe(data.created.slice(0, 10));
    expect(message(el)!.textContent).toBe(fr("export_done", { count: 1 }));
  });

  it("carte pas encore reçue : fichier sans zones ni étage", async () => {
    const { el } = await mount();
    buttonText(root(el), fr("export"))!.click();
    await settle(el, 12);
    const data = JSON.parse(await downloads[0].blob.text());
    expect(data.restrictions).toBeNull();
    expect(data.map_id).toBeNull();
  });

  it("zones en biais : confirmation ; refusée → aucun fichier", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, callWS } = await mount({ model: { ...MODEL, angledZones: true } as unknown as MapModel });
    buttonText(root(el), fr("export"))!.click();
    await settle(el);
    expect(confirm).toHaveBeenCalledWith(fr("export_angled_confirm"));
    expect(downloads).toHaveLength(0);
    expect(callWS.mock.calls.map(([m]) => m.type)).not.toContain("dreame_control/history/list");
  });

  it("lecture des versions refusée : erreur affichée, bouton de nouveau utilisable", async () => {
    const { el } = await mount({ ws: { "dreame_control/history/list": () => Promise.reject({ code: "offline", message: "x" }) } });
    const exportButton = buttonText(root(el), fr("export"))!;
    exportButton.click();
    await settle(el, 12);
    expect(downloads).toHaveLength(0);
    expect(message(el)!.textContent).toBe(fr("error_prefix", { error: fr("error_offline") }));
    expect(message(el)!.classList.contains("error")).toBe(true);
    expect(exportButton.disabled).toBe(false);
  });
});

describe("sauvegarde : import, échecs", () => {
  it("fichier qui n'est pas du JSON : erreur, rien à restaurer", async () => {
    const { el } = await mount();
    await pick(el, "pas du json {");
    expect(message(el)!.classList.contains("error")).toBe(true);
    expect(startsWith(el, "Restaurer")).toBeUndefined();
  });

  it("zones restaurées mais versions refusées (non confirmé par le robot) : les deux sont dits", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el } = await mount({
      ws: {
        "dreame_control/restrictions/save": { confirmed: false },
        "dreame_control/history/import": () => Promise.reject({ code: "busy", message: "occupé" }),
      },
    });
    await pick(el, JSON.stringify(BACKUP));
    startsWith(el, "Restaurer les zones")!.click();
    await settle(el);
    expect(message(el)!.textContent).toBe(`${fr("import_versions_failed", { error: fr("error_busy") })} ${fr("saved_unconfirmed")}`);
    expect(message(el)!.classList.contains("error")).toBe(true);
  });

  it("zones d'un autre étage refusées par le serveur : « autre étage », pas « la carte a changé »", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el } = await mount({ ws: { "dreame_control/restrictions/save": () => Promise.reject({ code: "other_map", message: "x" }) } });
    await pick(el, JSON.stringify(BACKUP));
    startsWith(el, "Restaurer les zones")!.click();
    await settle(el);
    expect(message(el)!.textContent).toBe(fr("error_prefix", { error: fr("error_other_floor") }));
  });

  it("ancienne sauvegarde sans carte : confirmation supplémentaire ; refusée → rien envoyé", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, callWS } = await mount();
    await pick(el, JSON.stringify({ ...BACKUP, map_id: undefined }));
    startsWith(el, "Restaurer les zones")!.click();
    await settle(el);
    expect(confirm.mock.calls).toEqual([[fr("import_zones_no_map")]]);
    expect(callWS.mock.calls.map(([m]) => m.type)).not.toContain("dreame_control/restrictions/save");
  });

  it("sans versions dans le fichier : « Restauré. », aucun import de versions", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, callWS } = await mount({ ws: { "dreame_control/restrictions/save": { confirmed: true } } });
    await pick(el, JSON.stringify({ ...BACKUP, history: [] }));
    startsWith(el, "Restaurer les zones")!.click();
    await settle(el);
    expect(message(el)!.textContent).toBe(fr("import_done"));
    expect(callWS.mock.calls.map(([m]) => m.type)).not.toContain("dreame_control/history/import");
  });

  it("programmations : écriture refusée → import arrêté, nombre fait / total et raison", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el } = await mount({
      automation: false,
      ws: { "search/related": {} },
      callApi: async (method: string) => {
        if (method === "POST") throw { message: "écriture refusée" };
        return null;
      },
    });
    await pick(el, JSON.stringify(BACKUP));
    startsWith(el, "Restaurer les programmations")!.click();
    await settle(el, 12);
    expect(message(el)!.textContent).toBe(fr("import_partial", { done: 0, total: 1, error: "écriture refusée" }));
  });

  it("programmation existante du même robot : mise à jour sous son identifiant, pas de doublon", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, callApi } = await mount();
    await pick(el, JSON.stringify(BACKUP));
    startsWith(el, "Restaurer les programmations")!.click();
    await settle(el, 12);
    const posts = callApi.mock.calls.filter(([method]) => method === "POST");
    expect(posts.map(([, path]) => path)).toEqual(["config/automation/config/dreame_control_matin"]);
    expect(message(el)!.textContent).toBe(fr("import_done"));
  });

  it("même identifiant qu'une automatisation hors de ce robot : jamais écrasée, comptée comme ignorée", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, callApi } = await mount({ ws: { "search/related": {} } });
    await pick(el, JSON.stringify(BACKUP));
    startsWith(el, "Restaurer les programmations")!.click();
    await settle(el, 12);
    expect(callApi.mock.calls.filter(([method]) => method === "POST")).toEqual([]);
    expect(message(el)!.textContent).toBe(fr("import_done_skipped", { count: 1 }));
  });

  it("« Importer » au clavier (Entrée, Espace) : ouvre le choix du fichier ; autre touche : rien", async () => {
    const { el } = await mount();
    const label = root(el).querySelector<HTMLElement>('label[role="button"]')!;
    const input = label.querySelector("input")!;
    const click = vi.spyOn(input, "click").mockImplementation(() => undefined);
    for (const key of ["Enter", " ", "a"]) label.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    expect(click).toHaveBeenCalledTimes(2);
  });
});
