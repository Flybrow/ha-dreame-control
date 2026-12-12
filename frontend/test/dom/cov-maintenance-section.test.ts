// @vitest-environment happy-dom
// Onglet Entretien : couleur d'usure selon le seuil réglé (relu quand il change), temps
// restant, consommables ignorés (mesure inconnue, pas en %), remise à zéro par le bouton
// « reset_<x> » ou « reset_<x sans _dirty> », statistiques cumulées et leurs unités.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { forgetWearThreshold, WEAR_THRESHOLD_CHANGED } from "../../src/api";
import type { HassEntity } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/maintenance-section";
import { entity, FR, fakeDevice, fakeHass, fr } from "./fake-hass";
import { settle } from "./helpers";

type El = HTMLElement & { hass?: unknown; device?: unknown; updateComplete: Promise<boolean> };

const GREEN = "var(--success-color, #43a047)";
const ORANGE = "var(--warning-color, #ffa600)";
const RED = "var(--error-color, #db4437)";

// Le seuil est mis en cache par appareil (module api) : un entry_id différent par test.
let n = 0;
const nextEntry = () => `maint-${++n}`;

const mount = async (opts: {
  states: HassEntity[];
  sensor: Record<string, string>;
  button?: Record<string, string>;
  admin?: boolean;
  threshold?: () => number | undefined;
  callService?: (...args: unknown[]) => Promise<unknown>;
  entry?: string;
}) => {
  const fake = fakeHass({
    states: opts.states,
    admin: opts.admin,
    callService: opts.callService,
    ws: { "dreame_control/settings/get": () => ({ settings: { consumable_threshold: opts.threshold?.() } }) },
  });
  const device = fakeDevice({ sensor: opts.sensor, button: opts.button ?? {} }, { entry_id: opts.entry ?? nextEntry() });
  const el = document.createElement("dc-maintenance-section") as El;
  Object.assign(el, { hass: fake.hass, device });
  document.body.append(el);
  await settle(el);
  return { el, ...fake, device };
};

const items = (el: El) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".item")];
const barColor = (item: HTMLElement) => item.querySelector<HTMLElement>(".bar > div")!.getAttribute("style")!;
const subOf = (el: El, title: string) => items(el).find((i) => i.querySelector(".title")!.textContent === title)!.querySelector(".sub")!.textContent!.trim();
const titles = (el: El) => [...el.shadowRoot!.querySelectorAll(".block-title")].map((h) => h.textContent);
const stats = (el: El) =>
  Object.fromEntries([...el.shadowRoot!.querySelectorAll(".stat")].map((s) => [s.querySelector(".sub")!.textContent, s.querySelector(".value")!.textContent]));
const settingsCalls = (callWS: { mock: { calls: Array<[Record<string, unknown>]> } }) => callWS.mock.calls.filter(([m]) => m.type === "dreame_control/settings/get");

const brush = (pct: string, extra: Record<string, unknown> = {}) =>
  entity("sensor.robot_main_brush_left", pct, { unit_of_measurement: "%", friendly_name: "Robot Brosse principale", ...extra });
const BRUSH = { main_brush_left: "sensor.robot_main_brush_left" };

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("entretien : couleur d'usure et seuil", () => {
  it("seuil réglé (20 %) : 50 % orange (≤ 3 × seuil), 70 % vert, 15 % rouge", async () => {
    const states = [
      brush("50"),
      entity("sensor.robot_filter_left", "70", { unit_of_measurement: "%", friendly_name: "Robot Filtre" }),
      entity("sensor.robot_side_brush_left", "15", { unit_of_measurement: "%", friendly_name: "Robot Brosse latérale" }),
    ];
    const { el } = await mount({
      states,
      sensor: { ...BRUSH, filter_left: "sensor.robot_filter_left", side_brush_left: "sensor.robot_side_brush_left" },
      threshold: () => 20,
    });
    const byTitle = (t: string) => items(el).find((i) => i.querySelector(".title")!.textContent === t)!;
    expect(barColor(byTitle("Brosse principale"))).toContain(`background:${ORANGE}`);
    expect(barColor(byTitle("Filtre"))).toContain(`background:${GREEN}`);
    expect(barColor(byTitle("Brosse latérale"))).toContain(`background:${RED}`);
  });

  it("non-administrateur : réglages non lus, seuil par défaut (10 %) : 25 % orange, 31 % vert", async () => {
    const states = [brush("25"), entity("sensor.robot_filter_left", "31", { unit_of_measurement: "%", friendly_name: "Robot Filtre" })];
    const { el, callWS } = await mount({ states, sensor: { ...BRUSH, filter_left: "sensor.robot_filter_left" }, admin: false, threshold: () => 50 });
    expect(settingsCalls(callWS)).toHaveLength(0);
    expect(barColor(items(el)[0])).toContain(`background:${ORANGE}`);
    expect(barColor(items(el)[1])).toContain(`background:${GREEN}`);
  });

  it("seuil absent des réglages : seuil par défaut (10 %) ; 50 % vert", async () => {
    const { el } = await mount({ states: [brush("50")], sensor: BRUSH, threshold: () => undefined });
    expect(barColor(items(el)[0])).toContain(`background:${GREEN}`);
  });

  it("seuil modifié dans les notifications : relu tout de suite pour ce robot, pas pour un autre", async () => {
    let threshold = 10;
    const entry = nextEntry();
    const { el, callWS } = await mount({ states: [brush("50")], sensor: BRUSH, threshold: () => threshold, entry });
    expect(barColor(items(el)[0])).toContain(`background:${GREEN}`);
    expect(settingsCalls(callWS)).toHaveLength(1);
    // Autre robot : ignoré (pas de relecture).
    window.dispatchEvent(new CustomEvent(WEAR_THRESHOLD_CHANGED, { detail: "autre-robot" }));
    await settle(el);
    expect(settingsCalls(callWS)).toHaveLength(1);
    // Ce robot : seuil relu (40 %) → 50 % devient orange.
    threshold = 40;
    forgetWearThreshold(entry);
    await settle(el);
    expect(settingsCalls(callWS)).toHaveLength(2);
    expect(barColor(items(el)[0])).toContain(`background:${ORANGE}`);
  });

  it("section retirée de la page : un changement de seuil n'est plus suivi", async () => {
    const entry = nextEntry();
    const { el, callWS } = await mount({ states: [brush("50")], sensor: BRUSH, threshold: () => 10, entry });
    el.remove();
    forgetWearThreshold(entry);
    await new Promise((r) => setTimeout(r, 0));
    expect(settingsCalls(callWS)).toHaveLength(1);
  });

  it("barre bornée à 0–100 % (valeur hors limites)", async () => {
    const { el } = await mount({ states: [brush("130")], sensor: BRUSH, threshold: () => 10 });
    expect(barColor(items(el)[0])).toContain("width:100%");
    expect(subOf(el, "Brosse principale")).toBe("130 %");
  });
});

describe("entretien : consommables affichés", () => {
  it("temps restant converti en heures (minutes ou heures) ; inconnu : rien", async () => {
    const states = [
      brush("40"),
      entity("sensor.robot_main_brush_time_left", "600", { unit_of_measurement: "min" }),
      entity("sensor.robot_filter_left", "60", { unit_of_measurement: "%", friendly_name: "Robot Filtre" }),
      entity("sensor.robot_filter_time_left", "30", { unit_of_measurement: "h" }),
      entity("sensor.robot_mop_left", "80", { unit_of_measurement: "%", friendly_name: "Robot Serpillière" }),
      entity("sensor.robot_mop_time_left", "unknown", { unit_of_measurement: "h" }),
    ];
    const { el } = await mount({
      states,
      sensor: {
        ...BRUSH,
        main_brush_time_left: "sensor.robot_main_brush_time_left",
        filter_left: "sensor.robot_filter_left",
        filter_time_left: "sensor.robot_filter_time_left",
        mop_left: "sensor.robot_mop_left",
        mop_time_left: "sensor.robot_mop_time_left",
      },
    });
    expect(subOf(el, "Brosse principale")).toBe(`40 % · ${fr("hours_left", { hours: 10 })}`);
    expect(subOf(el, "Filtre")).toBe(`60 % · ${fr("hours_left", { hours: 30 })}`);
    expect(subOf(el, "Serpillière")).toBe("80 %");
  });

  it("mesure inconnue, indisponible, non numérique ou pas en % : consommable non affiché ; aucun : pas de bloc", async () => {
    const states = [
      brush("unknown"),
      entity("sensor.robot_filter_left", "unavailable", { unit_of_measurement: "%" }),
      entity("sensor.robot_mop_left", "abc", { unit_of_measurement: "%" }),
      entity("sensor.robot_drying_left", "45", { unit_of_measurement: "min" }),
    ];
    const { el } = await mount({
      states,
      sensor: { ...BRUSH, filter_left: "sensor.robot_filter_left", mop_left: "sensor.robot_mop_left", drying_left: "sensor.robot_drying_left", absent_left: "sensor.absent" },
    });
    expect(items(el)).toHaveLength(0);
    expect(titles(el)).not.toContain(fr("consumables"));
  });

  it("capteur « sensor_dirty » : remis à zéro par le bouton « reset_sensor » ; sans bouton : pas de « Remettre à zéro »", async () => {
    vi.stubGlobal("confirm", () => true);
    const states = [
      entity("sensor.robot_sensor_dirty_left", "5", { unit_of_measurement: "%", friendly_name: "Robot Capteurs" }),
      entity("sensor.robot_filter_left", "60", { unit_of_measurement: "%", friendly_name: "Robot Filtre" }),
    ];
    const { el, callService } = await mount({
      states,
      sensor: { sensor_dirty_left: "sensor.robot_sensor_dirty_left", filter_left: "sensor.robot_filter_left" },
      button: { reset_sensor: "button.robot_reset_sensor" },
    });
    const [sensorItem, filterItem] = items(el);
    expect(filterItem.querySelector("button")).toBeNull();
    const reset = sensorItem.querySelector("button")!;
    expect(reset.textContent).toBe(fr("reset"));
    reset.click();
    expect(callService.mock.calls).toEqual([["button", "press", { entity_id: "button.robot_reset_sensor" }]]);
  });

  it("remise à zéro refusée par HA : erreur absorbée (pas de rejet non géré)", async () => {
    vi.stubGlobal("confirm", () => true);
    const callService = vi.fn(async () => {
      throw new Error("refus");
    });
    const { el } = await mount({ states: [brush("5")], sensor: BRUSH, button: { reset_main_brush: "button.reset_brush" }, callService });
    items(el)[0].querySelector("button")!.click();
    await settle(el);
    expect(callService).toHaveBeenCalledWith("button", "press", { entity_id: "button.reset_brush" });
  });
});

describe("entretien : statistiques", () => {
  it("surface (unité du capteur), durée en heures, nombre de nettoyages, premier nettoyage", async () => {
    const states = [
      entity("sensor.robot_total_cleaned_area", "1234", { unit_of_measurement: "ft²" }),
      entity("sensor.robot_total_cleaning_time", "6000", { unit_of_measurement: "min" }),
      entity("sensor.robot_cleaning_count", "42"),
      entity("sensor.robot_first_cleaning_date", "2024-01-15T10:00:00+00:00"),
    ];
    const { el } = await mount({
      states,
      sensor: {
        total_cleaned_area: "sensor.robot_total_cleaned_area",
        total_cleaning_time: "sensor.robot_total_cleaning_time",
        cleaning_count: "sensor.robot_cleaning_count",
        first_cleaning_date: "sensor.robot_first_cleaning_date",
      },
    });
    expect(titles(el)).toContain(fr("statistics"));
    const s = stats(el);
    expect(s[fr("total_area")]).toBe(`${(1234).toLocaleString("fr")} ft²`);
    expect(s[fr("total_time")]).toBe(fr("hours_short", { count: "100" }));
    expect(s[fr("total_count")]).toBe("42");
    expect(s[fr("first_clean")]).toMatch(/2024/);
  });

  it("surface sans unité : m² ; date illisible et compteur non numérique : omis", async () => {
    const states = [
      entity("sensor.robot_total_cleaned_area", "12"),
      entity("sensor.robot_cleaning_count", "beaucoup"),
      entity("sensor.robot_first_cleaning_date", "pas une date"),
    ];
    const { el } = await mount({
      states,
      sensor: { total_cleaned_area: "sensor.robot_total_cleaned_area", cleaning_count: "sensor.robot_cleaning_count", first_cleaning_date: "sensor.robot_first_cleaning_date" },
    });
    expect(stats(el)).toEqual({ [fr("total_area")]: "12 m²" });
  });

  it("aucune statistique lisible : pas de bloc « Statistiques »", async () => {
    const states = [entity("sensor.robot_total_cleaned_area", "unknown"), entity("sensor.robot_total_cleaning_time", "x", { unit_of_measurement: "min" })];
    const { el } = await mount({ states, sensor: { total_cleaned_area: "sensor.robot_total_cleaned_area", total_cleaning_time: "sensor.robot_total_cleaning_time" } });
    expect(titles(el)).not.toContain(fr("statistics"));
    expect(el.shadowRoot!.querySelectorAll(".stat")).toHaveLength(0);
  });
});
