// @vitest-environment happy-dom
// Onglet Nettoyage, au-delà de « Démarrer » : pause / arrêt / base, modes rapides du robot,
// raccourcis de l'appli (lancer, renommer, supprimer), télécommande, mode Point (repère,
// aller ici, nettoyage localisé), zones par meuble ou zone nommée, pièce choisie depuis le
// menu de la carte, changement d'étage.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/clean-section";
import type { DcCleanSection } from "../../src/views/clean-section";
import { furnitureLabel } from "../../src/map/furniture-types";
import { MapModel, type RawMap } from "../../src/map/model";
import type { Shape } from "../../src/map/shapes";
import type { HassEntity } from "../../src/ha-types";
import { settle } from "./helpers";
import { FR, buttonText, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

/** Carte de 5 m × 5 m, un canapé du robot centré en (1000, 1000), trois pièces. */
const raw = (mapId = 3) =>
  ({
    size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
    data: { "1": [0, 0, 100] },
    map_id: mapId,
    segments: [
      [1, 500, 500],
      [2, 1500, 1500],
      [3, 2500, 2500],
    ],
    furnitures: [[1000, 1000, 2000, 800, 4, 0, 0, 1, 1, 1]],
  }) as unknown as RawMap;
const NAMES = { "1": "Salon", "2": "Cuisine", "3": "Chambre" };

interface Options {
  state?: string;
  extra?: HassEntity[];
  buttons?: Record<string, string>;
  selects?: Record<string, string>;
  admin?: boolean;
  callService?: (...args: unknown[]) => Promise<unknown>;
  zones?: unknown[];
}

const mount = async (opts: Options = {}) => {
  const fake = fakeHass({ states: [entity("vacuum.robot", opts.state ?? "docked"), ...(opts.extra ?? [])], admin: opts.admin, callService: opts.callService });
  (fake.hass as { formatEntityState?: (s: HassEntity, v?: string) => string }).formatEntityState = (_s, v) => `«${v}»`;
  const el = document.createElement("dc-clean-section") as DcCleanSection;
  Object.assign(el, {
    hass: fake.hass,
    device: fakeDevice({ vacuum: { vacuum: "vacuum.robot" }, button: opts.buttons ?? {}, select: opts.selects ?? {} }),
    model: new MapModel(raw(), NAMES),
    mapView: { centerMm: () => [4000, 4000] },
    localFloor: { zones: opts.zones ?? [] },
  });
  document.body.append(el);
  await settle(el);
  return { el, ...fake };
};
const root = (el: DcCleanSection) => el.shadowRoot!;
const click = async (el: DcCleanSection, text: string) => {
  const b = buttonText(root(el), text);
  if (!b) throw new Error(`bouton introuvable : ${text}`);
  b.click();
  await settle(el);
};
const byLabel = (el: DcCleanSection, label: string) => root(el).querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
const startButton = (el: DcCleanSection) => root(el).querySelector<HTMLButtonElement>("button.btn.primary.big")!;

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("nettoyage : commandes du robot", () => {
  it("robot absent de HA : rien", async () => {
    const fake = fakeHass();
    const el = document.createElement("dc-clean-section") as DcCleanSection;
    Object.assign(el, { hass: fake.hass, device: fakeDevice({ vacuum: { vacuum: "vacuum.robot" } }) });
    document.body.append(el);
    await settle(el);
    expect(root(el).children).toHaveLength(0);
  });

  it("nettoyage en cours : Pause, Arrêter, Base ; refus de HA sans rejet non géré", async () => {
    const { el, callService } = await mount({ state: "cleaning", callService: () => Promise.reject(new Error("refusé")) });
    await click(el, fr("pause"));
    byLabel(el, fr("stop")).click();
    byLabel(el, fr("dock")).click();
    await settle(el);
    expect(callService.mock.calls).toEqual([
      ["vacuum", "pause", { entity_id: "vacuum.robot" }],
      ["vacuum", "stop", { entity_id: "vacuum.robot" }],
      ["vacuum", "return_to_base", { entity_id: "vacuum.robot" }],
    ]);
  });
});

describe("nettoyage : modes rapides", () => {
  it("listes du robot proposées (au moins deux choix), choix envoyé ; les autres absentes", async () => {
    const { el, callService } = await mount({
      selects: { cleaning_mode: "select.robot_cleaning_mode", water_volume: "select.robot_water_volume", unrelated: "select.robot_unrelated" },
      extra: [
        entity("select.robot_cleaning_mode", "sweeping", { friendly_name: "Robot mode de nettoyage", options: ["sweeping", "mopping", "sweeping_and_mopping"] }),
        entity("select.robot_water_volume", "low", { friendly_name: "Robot débit d'eau", options: ["low"] }),
        entity("select.robot_unrelated", "a", { friendly_name: "Robot autre", options: ["a", "b"] }),
      ],
    });
    const group = root(el).querySelector('[role="group"][aria-label="Mode de nettoyage"]')!;
    expect([...group.querySelectorAll("button")].map((b) => b.textContent!.trim())).toEqual(["«sweeping»", "«mopping»", "«sweeping_and_mopping»"]);
    expect(root(el).querySelector('[aria-label="Débit d\'eau"]')).toBeNull();
    expect(root(el).querySelector('[aria-label="Autre"]')).toBeNull();
    group.querySelectorAll("button")[1].click();
    expect(callService).toHaveBeenCalledWith("select", "select_option", { entity_id: "select.robot_cleaning_mode", option: "mopping" });
  });
});

describe("nettoyage : raccourcis de l'appli", () => {
  const SHORTCUTS = {
    buttons: { shortcut_1: "button.robot_shortcut_1", shortcut_2: "button.robot_shortcut_2", reset_filter: "button.robot_reset_filter" },
    extra: [
      entity("button.robot_shortcut_1", "unknown", { friendly_name: "Robot cuisine rapide" }),
      entity("button.robot_shortcut_2", "unavailable", { friendly_name: "Robot ancien" }),
      entity("button.robot_reset_filter", "unknown", { friendly_name: "Robot filtre" }),
    ],
  };

  it("raccourcis disponibles seulement ; appui → bouton pressé", async () => {
    const { el, callService } = await mount(SHORTCUTS);
    expect(root(el).textContent).toContain(fr("shortcuts"));
    expect(buttonText(root(el), "Ancien")).toBeUndefined();
    expect(buttonText(root(el), "Filtre")).toBeUndefined();
    await click(el, "Cuisine rapide");
    expect(callService).toHaveBeenCalledWith("button", "press", { entity_id: "button.robot_shortcut_1" });
  });

  it("aucun raccourci : pas de rubrique", async () => {
    const { el } = await mount();
    expect(root(el).textContent).not.toContain(fr("shortcuts"));
  });

  it("renommer : nouveau nom envoyé au robot ; même nom ou annulé : rien", async () => {
    const prompt = vi.fn(() => "  Cuisine express ");
    vi.stubGlobal("prompt", prompt);
    const { el, callService } = await mount(SHORTCUTS);
    byLabel(el, `${fr("rename")} Cuisine rapide`).click();
    await settle(el);
    expect(prompt).toHaveBeenCalledWith(fr("shortcut_rename_prompt", { name: "Cuisine rapide" }), "Cuisine rapide");
    expect(callService).toHaveBeenCalledWith("dreame_control", "vacuum_rename_shortcut", { entity_id: "vacuum.robot", shortcut_id: 1, shortcut_name: "Cuisine express" });
    for (const answer of ["Cuisine rapide", null]) {
      prompt.mockReturnValue(answer as unknown as string);
      byLabel(el, `${fr("rename")} Cuisine rapide`).click();
    }
    expect(callService).toHaveBeenCalledTimes(1);
  });

  it("supprimer : confirmé → envoyé ; refusé → rien ; refus du robot → erreur affichée", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, callService } = await mount({ ...SHORTCUTS, callService: () => Promise.reject({ code: "offline", message: "x" }) });
    byLabel(el, `${fr("delete")} Cuisine rapide`).click();
    expect(confirm).toHaveBeenCalledWith(fr("shortcut_delete_confirm", { name: "Cuisine rapide" }));
    expect(callService).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    byLabel(el, `${fr("delete")} Cuisine rapide`).click();
    await settle(el);
    expect(callService).toHaveBeenCalledWith("dreame_control", "vacuum_delete_shortcut", { entity_id: "vacuum.robot", shortcut_id: 1 });
    expect(root(el).querySelector('[role="status"].error')!.textContent).toBe(fr("error_prefix", { error: fr("error_offline") }));
  });

  it("non-administrateur : lancer seulement (ni renommer ni supprimer)", async () => {
    const { el } = await mount({ ...SHORTCUTS, admin: false });
    expect(buttonText(root(el), "Cuisine rapide")).toBeDefined();
    expect(byLabel(el, `${fr("rename")} Cuisine rapide`)).toBeNull();
    expect(byLabel(el, `${fr("delete")} Cuisine rapide`)).toBeNull();
  });
});

describe("nettoyage : télécommande", () => {
  it("bouton : affiche puis masque la télécommande du robot", async () => {
    const { el } = await mount();
    await click(el, fr("remote_control"));
    const remote = root(el).querySelector("dc-remote") as HTMLElement & { entityId: string };
    expect(remote.entityId).toBe("vacuum.robot");
    expect(root(el).textContent).toContain(fr("remote_hint"));
    await click(el, fr("remote_control"));
    expect(root(el).querySelector("dc-remote")).toBeNull();
  });
});

describe("nettoyage : mode Point", () => {
  it("sans repère : boutons grisés ; carte touchée : repère arrondi, boutons actifs", async () => {
    const { el } = await mount();
    await click(el, fr("mode_point"));
    expect(root(el).textContent).toContain(fr("point_hint"));
    expect(buttonText(root(el), fr("go_here"))!.disabled).toBe(true);
    expect(el.mapState().shapes).toEqual([]);
    el.onMapTap({ room: 0, mm: [1234.4, 2345.6] } as never);
    await settle(el);
    const shapes = el.mapState().shapes;
    expect(shapes).toHaveLength(1);
    expect(shapes[0].points).toEqual([1234, 2346, 1234, 2346]);
    // Même tableau tant que le repère ne bouge pas (pas de redessin de la carte).
    expect(el.mapState().shapes).toBe(shapes);
    expect(root(el).textContent).toContain(fr("point_ready"));
    expect(buttonText(root(el), fr("go_here"))!.disabled).toBe(false);
  });

  it("repère déplacé puis « Aller ici » : position envoyée ; « Nettoyer autour » avec les passages", async () => {
    const { el, callService } = await mount();
    await click(el, fr("mode_point"));
    el.onMapTap({ room: 0, mm: [100, 200] } as never);
    el.onShapeChange({ id: "p", kind: "point", style: "target", points: [500, 600, 500, 600] });
    await settle(el);
    await click(el, fr("go_here"));
    expect(callService).toHaveBeenLastCalledWith("dreame_control", "vacuum_goto", { entity_id: "vacuum.robot", x: 500, y: 600 });
    await click(el, "2×");
    await click(el, fr("clean_spot"));
    expect(callService).toHaveBeenLastCalledWith("dreame_control", "vacuum_clean_spot", { entity_id: "vacuum.robot", points: [[500, 600]], repeats: 2 });
  });

  it("robot hors ligne : boutons grisés même avec un repère", async () => {
    const { el } = await mount({ state: "unavailable" });
    await click(el, fr("mode_point"));
    el.onMapTap({ room: 0, mm: [100, 200] } as never);
    await settle(el);
    expect(buttonText(root(el), fr("go_here"))!.disabled).toBe(true);
  });

  it("refus de HA : pas de rejet non géré, boutons de nouveau utilisables", async () => {
    const { el, callService } = await mount({ callService: () => Promise.reject(new Error("refusé")) });
    await click(el, fr("mode_point"));
    el.onMapTap({ room: 0, mm: [100, 200] } as never);
    await settle(el);
    await click(el, fr("go_here"));
    expect(callService).toHaveBeenCalledTimes(1);
    expect(buttonText(root(el), fr("go_here"))!.disabled).toBe(false);
  });
});

describe("nettoyage : zones par objet", () => {
  const ZONES = [{ id: "z1", name: "Entrée", x: 3000, y: 3000, width: 1000, height: 1000, angle: 0 }];

  it("liste : zones nommées puis meubles ; choisir → la zone posée d'office est remplacée", async () => {
    const { el, callService } = await mount({ zones: ZONES });
    await click(el, fr("mode_zone"));
    const group = root(el).querySelector(`[role="group"][aria-label="${fr("zone_objects")}"]`)!;
    const labels = [...group.querySelectorAll("button")].map((b) => b.textContent!.trim());
    expect(labels[0]).toBe("Entrée");
    expect(labels[1].startsWith(fr(furnitureLabel(4)))).toBe(true);
    group.querySelectorAll("button")[0].click();
    await settle(el);
    expect(group.querySelectorAll("button")[0].getAttribute("aria-pressed")).toBe("true");
    expect(el.mapState().shapes).toHaveLength(1);
    expect(startButton(el).textContent!.trim()).toBe(fr("clean_zones", { count: 1 }));
    startButton(el).click();
    await settle(el);
    const [, service, data] = callService.mock.calls[0] as [string, string, { zone: number[][] }];
    expect(service).toBe("vacuum_clean_zone");
    expect(data.zone).toHaveLength(1);
    const [x0, y0, x1, y1] = data.zone[0];
    // La zone entoure la zone nommée (centre 3000, 3000).
    expect(x0 <= 2500 && y0 <= 2500 && x1 >= 3500 && y1 >= 3500).toBe(true);
  });

  it("cinq zones au plus : ajout et objets non choisis grisés", async () => {
    const { el } = await mount({ zones: ZONES });
    await click(el, fr("mode_zone"));
    for (let i = 0; i < 4; i++) await click(el, fr("add_zone"));
    expect(el.mapState().shapes).toHaveLength(5);
    expect(buttonText(root(el), fr("add_zone"))!.disabled).toBe(true);
    const group = root(el).querySelector(`[role="group"][aria-label="${fr("zone_objects")}"]`)!;
    expect([...group.querySelectorAll("button")].every((b) => b.disabled)).toBe(true);
  });

  it("zone déplacée sur la carte : envoyée à sa nouvelle place ; supprimée : retirée", async () => {
    const { el, callService } = await mount();
    await click(el, fr("mode_zone"));
    const [zone] = el.mapState().shapes as Shape[];
    el.onShapeChange({ ...zone, points: [0, 0, 1000, 1000] });
    await settle(el);
    startButton(el).click();
    await settle(el);
    expect(callService).toHaveBeenCalledWith("dreame_control", "vacuum_clean_zone", { entity_id: "vacuum.robot", zone: [[0, 0, 1000, 1000]], repeats: 1 });
    el.onShapeDelete(el.mapState().shapes[0]);
    await settle(el);
    expect(startButton(el).disabled).toBe(true);
  });
});

describe("nettoyage : pièces", () => {
  it("pièce choisie depuis le menu de la carte : passe en mode Pièces, sélectionnée une fois", async () => {
    const { el } = await mount();
    el.selectRoom(2);
    el.selectRoom(2);
    await settle(el);
    expect(startButton(el).textContent!.trim()).toBe(fr("clean_rooms", { count: 1 }));
    const rooms = root(el).querySelector(`.actions[role="group"][aria-label="${fr("mode_rooms")}"]`)!;
    expect([...rooms.querySelectorAll('button[aria-pressed="true"]')].map((b) => b.textContent!.trim())).toEqual(["Cuisine"]);
  });

  it("carte touchée hors des pièces : rien ; autre étage : sélection oubliée", async () => {
    const { el } = await mount();
    await click(el, fr("mode_rooms"));
    el.onMapTap({ room: 0, mm: [0, 0] } as never);
    el.onMapTap({ room: 1, mm: [500, 500] } as never);
    await settle(el);
    expect(startButton(el).textContent!.trim()).toBe(fr("clean_rooms", { count: 1 }));
    el.model = new MapModel(raw(3), NAMES);
    await settle(el);
    expect(startButton(el).textContent!.trim()).toBe(fr("clean_rooms", { count: 1 }));
    el.model = new MapModel(raw(4), NAMES);
    await settle(el);
    expect(startButton(el).textContent!.trim()).toBe(fr("start"));
    expect(root(el).textContent).toContain(fr("select_rooms"));
  });
});
