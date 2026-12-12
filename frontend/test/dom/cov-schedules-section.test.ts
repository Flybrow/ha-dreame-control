// @vitest-environment happy-dom
// Planning (<dc-schedules-section>) : liste (bascule, lancement, autre étage, automatisation
// avancée, non-administrateur, liste illisible), éditeur (pièces, zones, aspiration, plusieurs
// passages, zones nommées, programmation d'un autre étage) et enregistrement (configuration écrite,
// rangement refusé).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import type { MapTapDetail } from "../../src/map/map-view";
import type { Shape } from "../../src/map/shapes";
import { buildConfig, newSchedule, notifySchedulesChanged, type SimpleSchedule } from "../../src/views/automations";
import "../../src/views/schedules-section";
import type { MapState } from "../../src/views/section";
import { fr } from "./fake-hass";
import { settle } from "./helpers";

interface Section extends HTMLElement {
  hass: HomeAssistant;
  device: DeviceInfo;
  model: unknown;
  mapView: unknown;
  localFloor: unknown;
  shadowRoot: ShadowRoot;
  updateComplete: Promise<boolean>;
  mapState(): MapState;
  isDirty(): boolean;
  onMapTap(detail: MapTapDetail): void;
  onShapeChange(shape: Shape): void;
  onShapeDelete(shape: Shape): void;
  _draft?: { schedule: SimpleSchedule };
}

interface Auto {
  entity: string;
  id: string;
  name: string;
  on?: boolean;
  config: Record<string, unknown>;
}

/** Programmation simple enregistrée par l'éditeur (fichier de l'éditeur de HA). */
const simple = (entity: string, id: string, name: string, patch: Partial<SimpleSchedule> = {}, on = true): Auto => ({
  entity,
  id,
  name,
  on,
  config: buildConfig({ ...newSchedule(), name, ...patch }, { vacuum: "vacuum.robot" }, id, "Robot"),
});

/** Automatisation que l'éditeur simple ne sait pas lire (modifiable dans HA seulement). */
const advanced = (): Auto => ({
  entity: "automation.avancee",
  id: "avancee",
  name: "Avancée",
  config: { id: "avancee", alias: "Avancée", triggers: [{ trigger: "sun", event: "sunset" }], conditions: [], actions: [{ action: "script.turn_on" }] },
});

const MODEL = {
  floorId: 3,
  mapId: 3,
  rooms: [
    { id: 1, name: "Cuisine", order: 0, x: 100, y: 200, hidden: false },
    { id: 2, name: "Salon", order: 1, x: 300, y: 400, hidden: false },
  ],
};

interface Options {
  autos?: Auto[];
  admin?: boolean;
  selectedMap?: number | null;
  suctions?: string[];
  related?: () => Promise<unknown>;
  /** Rangement (étiquette) refusé par HA après l'enregistrement. */
  organiseFails?: boolean;
  noVacuum?: boolean;
}

const setup = async (opts: Options = {}) => {
  const autos = opts.autos ?? [];
  const configs = new Map(autos.map((a) => [a.id, a.config]));
  const states: Record<string, unknown> = {
    "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: opts.selectedMap === undefined ? 3 : opts.selectedMap, maps: [{ id: 3 }, { id: 4 }] } },
    "select.robot_suction_level": { entity_id: "select.robot_suction_level", state: "standard", attributes: { options: opts.suctions ?? [] } },
  };
  for (const a of autos) states[a.entity] = { entity_id: a.entity, state: a.on === false ? "off" : "on", attributes: { id: a.id, friendly_name: a.name } };
  const posted: Array<Record<string, any>> = [];
  const callApi = vi.fn(async (method: string, path: string, data?: Record<string, unknown>) => {
    const id = decodeURIComponent(path.split("/").pop()!);
    if (method === "GET") return structuredClone(configs.get(id) ?? null);
    if (method === "POST") {
      posted.push(data!);
      configs.set(id, data!);
      states[`automation.${id}`] = { entity_id: `automation.${id}`, state: "on", attributes: { id } };
    }
    return {};
  });
  const callWS = vi.fn(async (msg: Record<string, unknown>) => {
    switch (msg.type) {
      case "search/related":
        return opts.related ? opts.related() : { automation: autos.map((a) => a.entity) };
      case "dreame_control/schedules/list":
        return { automations: autos.map((a) => ({ entity_id: a.entity, id: a.id, name: a.name, config: a.config })) };
      case "config/label_registry/list":
        if (opts.organiseFails) throw new Error("étiquettes indisponibles");
        return [{ label_id: "l", name: "Dreame Control" }];
      case "config/category_registry/list":
        return [{ category_id: "c", name: "Dreame Control" }];
      case "config/entity_registry/get":
        return { entity_id: msg.entity_id, platform: "automation", unique_id: "x", labels: ["l"], categories: { automation: "c" } };
      default:
        return null;
    }
  });
  const callService = vi.fn(async (..._args: unknown[]) => undefined);
  const hass = {
    user: { is_admin: opts.admin ?? true },
    language: "fr",
    locale: { language: "fr" },
    states,
    callApi,
    callWS,
    callService,
    formatEntityState: (_obj: unknown, s: string) => s,
  } as unknown as HomeAssistant;
  const device = {
    entry_id: "e1",
    name: "Robot",
    device_ids: ["d1"],
    entities: { ...(opts.noVacuum ? {} : { vacuum: { vacuum: "vacuum.robot" } }), select: { suction_level: "select.robot_suction_level" } },
  } as unknown as DeviceInfo;
  const el = document.createElement("dc-schedules-section") as Section;
  Object.assign(el, { hass, device, model: MODEL });
  document.body.append(el);
  await settle(el);
  return { el, callApi, callWS, callService, posted };
};

const buttons = (el: Section) => [...el.shadowRoot.querySelectorAll<HTMLButtonElement>("button")];
const byText = (el: Section, text: string) => buttons(el).find((b) => b.textContent!.trim() === text);
const byLabel = (el: Section, label: string) => el.shadowRoot.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
const itemLabel = (key: "run_now" | "edit" | "open_in_ha", name: string) => fr("label_value", { label: fr(key), value: name });
const click = async (el: Section, b: HTMLButtonElement | null | undefined) => {
  expect(b).toBeTruthy();
  b!.click();
  await settle(el);
};
const openList = (el: Section) => click(el, el.shadowRoot.querySelector<HTMLButtonElement>("button.fold"));
const message = (el: Section) => el.shadowRoot.querySelector("[role=status]")?.textContent?.trim();
const newDraft = async (el: Section) => {
  await openList(el);
  await click(el, byText(el, fr("new_schedule")));
};
const save = (el: Section) => click(el, byText(el, fr("save")));
const clean = (config: Record<string, any>) => (config.actions as Array<Record<string, any>>).find((a) => String(a.alias).startsWith("dc:clean"))!;

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Planning : liste des programmations", () => {
  it("interrupteur d'une programmation : coupée si elle est active (état réel de HA), puis liste relue", async () => {
    const { el, callService, callWS } = await setup({ autos: [simple("automation.matin", "matin", "Matin")] });
    await openList(el);
    const reads = callWS.mock.calls.filter(([m]) => m.type === "search/related").length;
    await click(el, el.shadowRoot.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="Matin"]'));
    expect(callService).toHaveBeenCalledWith("automation", "turn_off", { entity_id: "automation.matin" });
    expect(callWS.mock.calls.filter(([m]) => m.type === "search/related").length).toBeGreaterThan(reads);
  });

  it("programmation coupée : l'interrupteur la remet en marche", async () => {
    const { el, callService } = await setup({ autos: [simple("automation.matin", "matin", "Matin", {}, false)] });
    await openList(el);
    await click(el, el.shadowRoot.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="Matin"]'));
    expect(callService).toHaveBeenCalledWith("automation", "turn_on", { entity_id: "automation.matin" });
  });

  it("lancer maintenant : conditions sautées, « lancée » ; avec attente « maison vide », le délai est dit", async () => {
    const { el, callService } = await setup({
      autos: [simple("automation.matin", "matin", "Matin"), simple("automation.attente", "attente", "Attente", { presence: "wait", waitHours: 3 })],
    });
    await openList(el);
    await click(el, byLabel(el, itemLabel("run_now", "Matin")));
    expect(callService).toHaveBeenLastCalledWith("automation", "trigger", { entity_id: "automation.matin", skip_condition: true });
    expect(message(el)).toBe(fr("schedule_started"));
    await click(el, byLabel(el, itemLabel("run_now", "Attente")));
    expect(callService).toHaveBeenLastCalledWith("automation", "trigger", { entity_id: "automation.attente", skip_condition: true });
    expect(message(el)).toBe(fr("schedule_started_wait", { hours: 3 }));
  });

  it("lancer une programmation de pièces d'un autre étage que celui du robot : refusé, expliqué", async () => {
    const { el, callService } = await setup({ autos: [simple("automation.etage", "etage", "Étage", { mode: "rooms", rooms: [5], mapId: 4 })] });
    await openList(el);
    await click(el, byLabel(el, itemLabel("run_now", "Étage")));
    expect(callService).not.toHaveBeenCalled();
    expect(message(el)).toBe(fr("schedule_run_other_map"));
  });

  it("étage du robot inconnu (attribut absent) : celui de la carte affichée sert de repère", async () => {
    const { el, callService } = await setup({ selectedMap: null, autos: [simple("automation.ici", "ici", "Ici", { mode: "rooms", rooms: [1], mapId: 3 })] });
    await openList(el);
    await click(el, byLabel(el, itemLabel("run_now", "Ici")));
    expect(callService).toHaveBeenCalledWith("automation", "trigger", { entity_id: "automation.ici", skip_condition: true });
  });

  it("automatisation avancée : lancement confirmé d'abord (refus : rien), « ouvrir dans HA » au lieu de « modifier »", async () => {
    const confirm = vi.fn((_text: string) => false);
    vi.stubGlobal("confirm", confirm);
    const pushState = vi.spyOn(history, "pushState").mockImplementation(() => undefined);
    const { el, callService } = await setup({ autos: [advanced()] });
    await openList(el);
    expect(byLabel(el, itemLabel("edit", "Avancée"))).toBeNull();
    await click(el, byLabel(el, itemLabel("run_now", "Avancée")));
    expect(confirm).toHaveBeenCalledWith(fr("run_advanced_confirm", { name: "Avancée" }));
    expect(callService).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    await click(el, byLabel(el, itemLabel("run_now", "Avancée")));
    expect(callService).toHaveBeenCalledWith("automation", "trigger", { entity_id: "automation.avancee", skip_condition: true });
    await click(el, byLabel(el, itemLabel("open_in_ha", "Avancée")));
    expect(pushState.mock.calls[0][2]).toBe("/config/automation/edit/avancee");
  });

  it("non-administrateur : liste lue par le serveur, ni modifier ni nouvelle programmation", async () => {
    const { el, callWS } = await setup({ admin: false, autos: [simple("automation.matin", "matin", "Matin")] });
    await openList(el);
    expect(callWS.mock.calls.some(([m]) => m.type === "dreame_control/schedules/list")).toBe(true);
    expect(el.shadowRoot.textContent).toContain("Matin");
    expect(byLabel(el, itemLabel("edit", "Matin"))).toBeNull();
    expect(byText(el, fr("new_schedule"))).toBeUndefined();
    expect(el.shadowRoot.textContent).toContain(fr("admin_only_schedules"));
  });

  it("liste illisible : erreur affichée, pas de nombre dans le titre", async () => {
    const { el } = await setup({ related: async () => Promise.reject({ message: "refusé" }) });
    expect(message(el)).toBe(fr("error_prefix", { error: "refusé" }));
    const title = el.shadowRoot.querySelector("button.fold")!.textContent!.trim();
    expect(title).toBe(fr("ha_schedules"));
  });

  it("échec d'une ancienne relecture arrivé après une plus récente : ignoré (liste et pas d'erreur)", async () => {
    let fail: (e: unknown) => void = () => undefined;
    let call = 0;
    const { el } = await setup({
      autos: [simple("automation.matin", "matin", "Matin")],
      related: () => (++call === 1 ? new Promise((_, reject) => (fail = reject)) : Promise.resolve({ automation: ["automation.matin"] })),
    });
    notifySchedulesChanged();
    await settle(el);
    fail({ message: "trop tard" });
    await settle(el);
    expect(message(el)).toBeUndefined();
    expect(el.shadowRoot.querySelector("button.fold")!.textContent!.trim()).toBe(`${fr("ha_schedules")} (1)`);
  });
});

describe("Planning : éditeur", () => {
  it("pièces : touchées sur la carte ou par leurs boutons, montrées sur la carte, enregistrées avec l'étage", async () => {
    const { el, posted } = await setup();
    await newDraft(el);
    await click(el, byText(el, fr("mode_rooms")));
    expect(el.shadowRoot.textContent).toContain(fr("select_rooms"));
    // Toucher hors d'une pièce : rien.
    el.onMapTap({ mm: [0, 0] } as MapTapDetail);
    el.onMapTap({ room: 2, mm: [300, 400] } as MapTapDetail);
    await click(el, byText(el, "Cuisine"));
    expect([...el.mapState().selected].sort()).toEqual([1, 2]);
    expect(el.shadowRoot.textContent).toContain(fr("rooms_selected", { count: 2 }));
    el.onMapTap({ room: 2, mm: [300, 400] } as MapTapDetail);
    await settle(el);
    expect([...el.mapState().selected]).toEqual([1]);
    expect(el.isDirty()).toBe(true);
    await save(el);
    expect(posted).toHaveLength(1);
    expect(clean(posted[0]).data.segments).toEqual([1]);
    expect(posted[0].conditions).toContainEqual(expect.objectContaining({ alias: "dc:map", value_template: expect.stringContaining("== 3") }));
    expect(message(el)).toBe(fr("saved_automation"));
    expect(el._draft).toBeUndefined();
  });

  it("autre étage affiché pendant l'édition : les pièces choisies sont oubliées", async () => {
    const { el } = await setup();
    await newDraft(el);
    await click(el, byText(el, fr("mode_rooms")));
    await click(el, byText(el, "Cuisine"));
    expect(el.mapState().selected.size).toBe(1);
    el.model = { ...MODEL, floorId: 4, mapId: 4 };
    await settle(el);
    expect(el.mapState().selected.size).toBe(0);
  });

  it("zones : ajoutées au centre de la carte (décalées), 5 au plus, déplacées, retirées, enregistrées", async () => {
    const { el, posted } = await setup();
    await newDraft(el);
    await click(el, byText(el, fr("mode_zone")));
    const add = () => byText(el, fr("add_zone"))!;
    // Pas encore de carte : rien n'est ajouté.
    await click(el, add());
    expect(el.mapState().shapes).toHaveLength(0);
    el.mapView = { centerMm: () => [1000, 2000] };
    await settle(el);
    await click(el, add());
    await click(el, add());
    const shapes = el.mapState().shapes;
    expect(shapes.map((s) => s.points)).toEqual([
      [250, 1250, 1750, 2750],
      [550, 950, 2050, 2450],
    ]);
    for (let i = 0; i < 3; i++) await click(el, add());
    expect(el.mapState().shapes).toHaveLength(5);
    expect(add().disabled).toBe(true);
    // Une forme déplacée remplace l'ancienne ; une retirée disparaît.
    const [first, second] = el.mapState().shapes;
    el.onShapeChange({ ...first, points: [2000, 3000, 0, 0] });
    for (const s of el.mapState().shapes.slice(1)) el.onShapeDelete(s);
    await settle(el);
    expect(el.mapState().shapes.map((s) => s.id)).toEqual([first.id]);
    expect(el.mapState().shapes.some((s) => s.id === second.id)).toBe(false);
    await save(el);
    // Rectangle normalisé (coin bas-gauche, coin haut-droit).
    expect(clean(posted[0]).data.zone).toEqual([[0, 0, 2000, 3000]]);
  });

  it("aspiration : « Inchangée » par défaut, puissance choisie enregistrée", async () => {
    const { el, posted } = await setup({ suctions: ["quiet", "strong"] });
    await newDraft(el);
    const row = [...el.shadowRoot.querySelectorAll(".row")].find((r) => r.textContent!.includes(fr("suction")))!;
    expect([...row.querySelectorAll("button")].map((b) => b.textContent!.trim())).toEqual([fr("unchanged"), "quiet", "strong"]);
    await click(el, [...row.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim() === "strong"));
    await save(el);
    expect(posted[0].actions).toContainEqual(expect.objectContaining({ alias: "dc:suction", data: { option: "strong" } }));
  });

  it("nettoyage complet en plusieurs passages : toutes les pièces de l'étage, dans leur ordre", async () => {
    const { el, posted } = await setup();
    await newDraft(el);
    await click(el, byText(el, "2×"));
    expect(el.shadowRoot.textContent).toContain(fr("passes_all_rooms"));
    await save(el);
    expect(clean(posted[0])).toMatchObject({ alias: "dc:clean_all", data: { segments: [1, 2], repeats: 2 } });
  });

  it("zones nommées : enregistrées par leur nom", async () => {
    const { el, posted } = await setup();
    el.localFloor = { zones: [{ id: "a1b2c3", name: "Canapé", x: 0, y: 0, width: 1000, height: 1000, angle: 0 }] };
    await newDraft(el);
    await click(el, byText(el, fr("mode_named_zones")));
    await click(el, byText(el, "Canapé"));
    await save(el);
    expect(clean(posted[0])).toMatchObject({ action: "dreame_control.vacuum_clean_named_zone", data: { zone: ["Canapé"] } });
  });

  it("annuler : retour à la liste sans rien enregistrer", async () => {
    const { el, callApi } = await setup();
    await newDraft(el);
    await click(el, byText(el, fr("cancel")));
    expect(el._draft).toBeUndefined();
    expect(byText(el, fr("new_schedule"))).toBeTruthy();
    expect(callApi.mock.calls.some(([m]) => m === "POST")).toBe(false);
  });

  it("robot sans aspirateur connu : rien n'est enregistré", async () => {
    const { el, callApi } = await setup({ noVacuum: true });
    await newDraft(el);
    await save(el);
    expect(callApi.mock.calls.some(([m]) => m === "POST")).toBe(false);
    expect(el._draft).toBeDefined();
  });

  it("rangement refusé par HA après l'enregistrement : programmation enregistrée, message gardé", async () => {
    const { el, posted } = await setup({ organiseFails: true });
    await newDraft(el);
    await save(el);
    expect(posted).toHaveLength(1);
    expect(el._draft).toBeUndefined();
    expect(message(el)).toBe(fr("category_not_applied", { error: "étiquettes indisponibles" }));
  });
});

describe("Planning : programmation existante", () => {
  it("d'un autre étage : pièces verrouillées (carte vide, gestes ignorés), étage d'origine gardé à l'enregistrement", async () => {
    const { el, posted } = await setup({ autos: [simple("automation.etage", "etage", "Étage", { mode: "rooms", rooms: [5], mapId: 4 })] });
    await openList(el);
    await click(el, byLabel(el, itemLabel("edit", "Étage")));
    expect(el.shadowRoot.textContent).toContain(fr("schedule_locked_other_map"));
    // Pas de choix « Que nettoyer », pas de boutons de pièces.
    expect(byText(el, fr("mode_all"))).toBeUndefined();
    expect(el.mapState().selected.size).toBe(0);
    el.onMapTap({ room: 1, mm: [100, 200] } as MapTapDetail);
    const zone: Shape = { id: "z", kind: "rect", style: "zone", points: [0, 0, 1, 1] };
    el.onShapeChange(zone);
    el.onShapeDelete(zone);
    expect(el.isDirty()).toBe(false);
    await save(el);
    expect(clean(posted[0]).data.segments).toEqual([5]);
    expect(posted[0].conditions).toContainEqual(expect.objectContaining({ alias: "dc:map", value_template: expect.stringContaining("== 4") }));
  });

  it("zones enregistrées : remises sur la carte à l'ouverture", async () => {
    const { el } = await setup({ autos: [simple("automation.zones", "zones", "Zones", { mode: "zone", zones: [[0, 0, 1000, 1000]], mapId: 3 })] });
    await openList(el);
    await click(el, byLabel(el, itemLabel("edit", "Zones")));
    expect(el.mapState().shapes.map((s) => s.points)).toEqual([[0, 0, 1000, 1000]]);
  });

  it("sans heure fixe, nom par défaut (« Robot · Quand tout le monde part ») : champ vide, il suivra le déclencheur", async () => {
    const away = fr("trigger_kind_away");
    const auto = simple("automation.depart", "depart", `Robot · ${away}`, {
      timeEnabled: false,
      triggers: [{ kind: "away", minutes: 10 }],
      conditions: [{ kind: "time", after: "08:00", before: "20:00" }],
    });
    const { el } = await setup({ autos: [auto] });
    await openList(el);
    await click(el, byLabel(el, itemLabel("edit", `Robot · ${away}`)));
    expect(el.shadowRoot.querySelector<HTMLInputElement>('input[type="text"]')!.value).toBe("");
    // Déclencheur et condition repris (copies modifiables).
    expect(el._draft!.schedule.triggers).toEqual([{ kind: "away", minutes: 10 }]);
    expect(el._draft!.schedule.conditions).toEqual([{ kind: "time", after: "08:00", before: "20:00" }]);
  });

  it("nom par défaut de son heure (« Robot 10:00 ») : champ vide, il suivra l'heure", async () => {
    const { el } = await setup({ autos: [simple("automation.dix", "dix", "Robot 10:00")] });
    await openList(el);
    await click(el, byLabel(el, itemLabel("edit", "Robot 10:00")));
    expect(el.shadowRoot.querySelector<HTMLInputElement>('input[type="text"]')!.value).toBe("");
    // Nom choisi par l'utilisateur : gardé.
    document.body.innerHTML = "";
    const named = await setup({ autos: [simple("automation.matin", "matin", "Matin")] });
    await openList(named.el);
    await click(named.el, byLabel(named.el, itemLabel("edit", "Matin")));
    expect(named.el.shadowRoot.querySelector<HTMLInputElement>('input[type="text"]')!.value).toBe("Matin");
  });

  it("« Ouvrir dans HA » depuis l'éditeur : l'éditeur d'automatisations de HA s'ouvre sur elle", async () => {
    const pushState = vi.spyOn(history, "pushState").mockImplementation(() => undefined);
    const { el } = await setup({ autos: [simple("automation.matin", "matin", "Matin")] });
    await openList(el);
    await click(el, byLabel(el, itemLabel("edit", "Matin")));
    await click(el, buttons(el).find((b) => b.classList.contains("btn") && b.textContent!.trim() === fr("open_in_ha")));
    expect(pushState.mock.calls[0][2]).toBe("/config/automation/edit/matin");
  });
});
