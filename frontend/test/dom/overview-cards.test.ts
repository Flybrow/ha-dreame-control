// @vitest-environment happy-dom
// Cartes de la colonne « Contrôle » de la console : état du robot (anneau de batterie,
// chiffres, progression du nettoyage) et alertes d'entretien (erreur, station, consommables
// sous le seuil réglé), chaque alerte ouvrant l'onglet qui permet d'agir.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { forgetWearThreshold } from "../../src/api";
import type { HassEntity } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/care-card";
import "../../src/views/status-card";
import type { DcRobotRing } from "../../src/views/robot-ring";
import type { CleaningProgress } from "../../src/views/progress";
import { settle } from "./helpers";
import { FR, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

type Card = HTMLElement & { updateComplete: Promise<boolean>; hass: unknown; device: unknown; progress?: CleaningProgress };

let entryCount = 0;
const mount = async (tag: string, states: HassEntity[], opts: { sensors?: Record<string, string>; switches?: Record<string, string>; admin?: boolean; threshold?: () => unknown; progress?: CleaningProgress } = {}) => {
  // Seuil d'usure mis en cache par appareil : un appareil neuf par test.
  const entry_id = `care-${++entryCount}`;
  const fake = fakeHass({ states, admin: opts.admin, ws: { "dreame_control/settings/get": opts.threshold ?? (() => ({ settings: {} })) } });
  (fake.hass as { formatEntityState?: (s: HassEntity) => string }).formatEntityState = (s) => `«${s.state}»`;
  const el = document.createElement(tag) as Card;
  el.hass = fake.hass;
  el.device = fakeDevice({ vacuum: { vacuum: "vacuum.robot" }, sensor: opts.sensors ?? {}, switch: opts.switches ?? {} }, { entry_id, name: "Robot" });
  if (opts.progress) el.progress = opts.progress;
  document.body.append(el);
  await settle(el);
  return { el, entry_id, ...fake };
};
const rows = (el: Card) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.row")];
const opened = (el: Card) => {
  const sections: string[] = [];
  el.addEventListener("open-section", (e) => sections.push((e as CustomEvent<string>).detail));
  return sections;
};

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("carte Entretien", () => {
  it("rien à signaler : « tout va bien », ouvre l'onglet Entretien", async () => {
    const { el } = await mount("dc-care-card", [entity("sensor.robot_error", "no_error"), entity("sensor.robot_main_brush_left", "80", { unit_of_measurement: "%" })], {
      sensors: { error: "sensor.robot_error", main_brush_left: "sensor.robot_main_brush_left" },
    });
    const sections = opened(el);
    expect(rows(el).map((r) => r.textContent!.trim())).toEqual([fr("all_good")]);
    rows(el)[0].click();
    expect(sections).toEqual(["maintenance"]);
  });

  it("erreur du robot : en tête, texte de HA, ouvre l'onglet Contrôle", async () => {
    const { el } = await mount("dc-care-card", [entity("sensor.robot_error", "main_brush_jammed")], { sensors: { error: "sensor.robot_error" } });
    const sections = opened(el);
    expect(rows(el)).toHaveLength(1);
    expect(rows(el)[0].querySelector(".err")).not.toBeNull();
    expect(rows(el)[0].textContent).toContain("«main_brush_jammed»");
    rows(el)[0].click();
    expect(sections).toEqual(["clean"]);
  });

  it("station : sac à vérifier signalé (nom sans celui du robot), ouvre les Réglages", async () => {
    const { el } = await mount("dc-care-card", [entity("sensor.robot_dust_bag_status", "check", { friendly_name: "Robot sac à poussière" })], {
      sensors: { dust_bag_status: "sensor.robot_dust_bag_status" },
    });
    const sections = opened(el);
    expect(rows(el)[0].textContent).toContain("sac à poussière · «check»");
    expect(rows(el)[0].querySelector(".warn")).not.toBeNull();
    rows(el)[0].click();
    expect(sections).toEqual(["settings"]);
  });

  it("remplissage automatique actif : pas d'alerte de manque d'eau", async () => {
    const states = [entity("sensor.robot_low_water_warning", "no_water_left", { friendly_name: "Robot eau" }), entity("switch.robot_auto_water_refilling", "on")];
    const sensors = { low_water_warning: "sensor.robot_low_water_warning" };
    const { el: off } = await mount("dc-care-card", [states[0]], { sensors });
    expect(rows(off)[0].textContent).toContain("eau · «no_water_left»");
    const { el: on } = await mount("dc-care-card", states, { sensors, switches: { auto_water_refilling: "switch.robot_auto_water_refilling" } });
    expect(rows(on).map((r) => r.textContent!.trim())).toEqual([fr("all_good")]);
  });

  it("consommables : seuls les pourcentages sous le seuil (10 % par défaut) ; durées restantes ignorées", async () => {
    const pct = { unit_of_measurement: "%" };
    const { el } = await mount(
      "dc-care-card",
      [
        entity("sensor.robot_main_brush_left", "8", { ...pct, friendly_name: "Robot brosse principale" }),
        entity("sensor.robot_filter_left", "10", { ...pct, friendly_name: "Robot filtre" }),
        entity("sensor.robot_side_brush_left", "11", { ...pct, friendly_name: "Robot brosse latérale" }),
        entity("sensor.robot_mop_left", "unknown", pct),
        entity("sensor.robot_sensor_left", "5", { unit_of_measurement: "h" }),
        entity("sensor.robot_main_brush_time_left", "2", pct),
      ],
      {
        admin: false,
        sensors: {
          main_brush_left: "sensor.robot_main_brush_left",
          filter_left: "sensor.robot_filter_left",
          side_brush_left: "sensor.robot_side_brush_left",
          mop_left: "sensor.robot_mop_left",
          sensor_left: "sensor.robot_sensor_left",
          main_brush_time_left: "sensor.robot_main_brush_time_left",
        },
      },
    );
    expect(rows(el).map((r) => r.textContent!.trim())).toEqual(["brosse principale · 8 %", "filtre · 10 %"]);
  });

  it("seuil réglé dans les notifications (30 %) : appliqué ; changé ensuite : relu sans recharger la page", async () => {
    let threshold = 30;
    const brush = entity("sensor.robot_main_brush_left", "25", { unit_of_measurement: "%", friendly_name: "Robot brosse" });
    const { el, entry_id, callWS } = await mount("dc-care-card", [brush], {
      sensors: { main_brush_left: "sensor.robot_main_brush_left" },
      threshold: () => ({ settings: { consumable_threshold: threshold } }),
    });
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/settings/get", entry_id });
    expect(rows(el).map((r) => r.textContent!.trim())).toEqual(["brosse · 25 %"]);
    threshold = 20;
    // Changement pour un autre appareil : ignoré.
    forgetWearThreshold("autre");
    await settle(el);
    expect(rows(el).map((r) => r.textContent!.trim())).toEqual(["brosse · 25 %"]);
    forgetWearThreshold(entry_id);
    await settle(el);
    expect(rows(el).map((r) => r.textContent!.trim())).toEqual([fr("all_good")]);
  });

  it("retirée de la page : n'écoute plus les changements de seuil", async () => {
    const remove = vi.spyOn(window, "removeEventListener");
    const { el } = await mount("dc-care-card", []);
    el.remove();
    expect(remove).toHaveBeenCalledWith("dc-wear-threshold-changed", expect.any(Function));
    remove.mockRestore();
  });
});

describe("carte État", () => {
  const vac = (state: string, attributes: Record<string, unknown> = {}) => entity("vacuum.robot", state, attributes);
  const ring = (el: Card) => el.shadowRoot!.querySelector("dc-robot-ring") as DcRobotRing;
  const nums = (el: Card) => [...el.shadowRoot!.querySelectorAll(".num")].map((n) => n.textContent);

  it("robot absent de HA : rien", async () => {
    const { el } = await mount("dc-status-card", []);
    expect(el.shadowRoot!.children).toHaveLength(0);
  });

  it("nom, état traduit par HA, batterie, surface et durée", async () => {
    const { el } = await mount("dc-status-card", [vac("docked", { battery_level: 76, cleaned_area: 42, cleaning_time: 55 })]);
    expect(el.shadowRoot!.querySelector(".name")!.textContent).toBe("Robot");
    expect(el.shadowRoot!.querySelector(".big")!.textContent).toBe("«docked»");
    expect(nums(el)).toEqual(["76", "42", "55"]);
    expect(ring(el).battery).toBe(76);
    expect(ring(el).activity).toBe("idle");
  });

  it.each([
    ["cleaning", {}, "cleaning"],
    ["error", {}, "error"],
    ["docked", { charging: true }, "charging"],
    ["docked", { status: "charging" }, "charging"],
  ])("activité de l'anneau : %s %o → %s", async (state, attrs, activity) => {
    const { el } = await mount("dc-status-card", [vac(state, attrs)]);
    expect(ring(el).activity).toBe(activity);
  });

  it("attribut « battery » (autres intégrations) ; valeurs absentes : 0", async () => {
    const { el } = await mount("dc-status-card", [vac("docked", { battery: 33 })]);
    expect(nums(el)).toEqual(["33", "0", "0"]);
  });

  it("progression : pourcentage, surface restante, barre, pièces terminées / en cours / à faire", async () => {
    const progress: CleaningProgress = {
      rooms: [
        { id: 1, name: "Salon", area: 20, state: "done" },
        { id: 2, name: "Cuisine", area: 10, state: "current" },
        { id: 3, name: "Chambre", area: 12, state: "todo" },
      ],
      total: 42,
      cleaned: 17.6,
      ratio: 17.6 / 42,
    };
    const { el } = await mount("dc-status-card", [vac("cleaning")], { progress });
    const p = el.shadowRoot!.querySelector(".progress")!;
    expect(p.querySelector(".sub")!.textContent!.replace(/\s+/g, " ").trim()).toBe(`42 % · ${fr("progress_remaining", { area: 24 })}`);
    expect(p.querySelector<HTMLElement>(".bar > div")!.getAttribute("style")).toBe("width:42%");
    const rooms = [...p.querySelectorAll(".room")];
    expect(rooms.map((r) => r.className.replace(/\s+/g, " ").trim())).toEqual(["room done", "room current", "room todo"]);
    expect(rooms[0].textContent!.trim()).toBe("✓ Salon");
    expect(rooms[1].querySelector(".dot")).not.toBeNull();
  });

  it("progression sans surface prévue (zone) : surface nettoyée seule, pas de barre ni de pièces", async () => {
    const { el } = await mount("dc-status-card", [vac("cleaning")], { progress: { rooms: [], total: 0, cleaned: 3, ratio: undefined } });
    const p = el.shadowRoot!.querySelector(".progress")!;
    expect(p.querySelector(".sub")!.textContent!.trim()).toBe("3 m²");
    expect(p.querySelector(".bar")).toBeNull();
    expect(p.querySelector(".rooms")).toBeNull();
  });
});

describe("anneau de batterie", () => {
  const mountRing = async (battery: number) => {
    const el = document.createElement("dc-robot-ring") as DcRobotRing;
    el.battery = battery;
    document.body.append(el);
    await el.updateComplete;
    return el.shadowRoot!.querySelector("circle.level")!;
  };

  it.each([
    [80, "var(--success-color, #43a047)"],
    [51, "var(--success-color, #43a047)"],
    [50, "var(--warning-color, #ffa600)"],
    [21, "var(--warning-color, #ffa600)"],
    [20, "var(--error-color, #db4437)"],
  ])("%i %% → couleur %s", async (battery, color) => {
    expect((await mountRing(battery)).getAttribute("stroke")).toBe(color);
  });

  it("longueur de l'arc proportionnelle, bornée entre 0 et 100 %", async () => {
    const circ = 2 * Math.PI * 46;
    expect((await mountRing(50)).getAttribute("stroke-dasharray")).toBe(`${circ / 2} ${circ}`);
    expect((await mountRing(150)).getAttribute("stroke-dasharray")).toBe(`${circ} ${circ}`);
    expect((await mountRing(-5)).getAttribute("stroke-dasharray")).toBe(`0 ${circ}`);
  });

  it("activité reflétée en attribut (animations CSS)", async () => {
    const el = document.createElement("dc-robot-ring") as DcRobotRing;
    el.activity = "charging";
    document.body.append(el);
    await el.updateComplete;
    expect(el.getAttribute("activity")).toBe("charging");
  });
});
