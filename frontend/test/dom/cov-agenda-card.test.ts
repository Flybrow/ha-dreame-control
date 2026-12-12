// @vitest-environment happy-dom
// Carte Agenda : programmations simples (étage, plus proche), erreur de lecture, relecture après
// un enregistrement, réponse d'un ancien robot ignorée, dernier nettoyage, ouverture des onglets.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/agenda-card";
import type { DcAgendaCard } from "../../src/views/agenda-card";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { buildConfig, newSchedule, notifySchedulesChanged, type SimpleSchedule } from "../../src/views/automations";

const FRIDAY_NOON = new Date("2026-12-11T11:00:00Z");

/** Programmation simple enregistrée (configuration complète, comme le fichier de l'éditeur de HA). */
const simpleConfig = (id: string, patch: Partial<SimpleSchedule>) =>
  buildConfig({ ...newSchedule(), ...patch }, { vacuum: "vacuum.robot" }, id, "Robot");

interface Auto {
  entity: string;
  id: string;
  name: string;
  on?: boolean;
  config?: Record<string, unknown>;
}

interface MountOptions {
  autos?: Auto[];
  related?: (msg: Record<string, unknown>) => Promise<unknown>;
  robotTasks?: unknown[];
  history?: Record<string, unknown>;
  device?: Partial<DeviceInfo>;
}

const robotTask = (id: number, time: string) => ({
  id,
  enabled: true,
  invalid: false,
  time,
  repeats: "1111111",
  once: false,
  map_id: "0",
  suction_level: 1,
  water_volume: 2,
  options: null,
});

const makeHass = (opts: MountOptions) => {
  const autos = opts.autos ?? [];
  const states: Record<string, unknown> = {
    "vacuum.robot": {
      entity_id: "vacuum.robot",
      state: "docked",
      attributes: { selected_map_id: 3, timezone: "Europe/Paris", schedule: opts.robotTasks ?? [] },
    },
  };
  for (const a of autos) {
    states[a.entity] = { entity_id: a.entity, state: a.on === false ? "off" : "on", attributes: { id: a.id, friendly_name: a.name } };
  }
  if (opts.history) states["sensor.robot_history"] = { entity_id: "sensor.robot_history", state: "", attributes: opts.history };
  const callWS = vi.fn(async (msg: Record<string, unknown>) => {
    if (msg.type === "search/related") return opts.related ? opts.related(msg) : { automation: autos.map((a) => a.entity) };
    return {};
  });
  const callApi = vi.fn(async (_method: string, path: string) => autos.find((a) => path.endsWith(a.id))?.config ?? null);
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr", time_format: "24", time_zone: "server" },
    config: { time_zone: "Europe/Paris" },
    states,
    callWS,
    callApi,
  } as unknown as HomeAssistant;
  return { hass, callWS };
};

const flush = async (el: DcAgendaCard) => {
  for (let i = 0; i < 5; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
  }
};

const mount = async (opts: MountOptions = {}) => {
  const { hass, callWS } = makeHass(opts);
  const device = {
    entry_id: "e1",
    name: "Robot",
    device_ids: ["d1"],
    entities: { vacuum: { vacuum: "vacuum.robot" }, sensor: { cleaning_history: "sensor.robot_history" } },
    ...opts.device,
  } as unknown as DeviceInfo;
  const el = document.createElement("dc-agenda-card") as DcAgendaCard;
  Object.assign(el, { hass, device });
  document.body.append(el);
  await flush(el);
  return { el, callWS };
};

const values = (el: DcAgendaCard) => [...el.shadowRoot!.querySelectorAll(".row .value")].map((v) => v.textContent!.trim());

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("carte Agenda : programmations simples", () => {
  it("la plus proche des programmations actives de l'étage affiché ; celle d'un autre étage ou coupée est ignorée", async () => {
    vi.useFakeTimers({ now: FRIDAY_NOON, toFake: ["Date"] });
    const { el } = await mount({
      autos: [
        // Lundi 10:00 (vendredi 10:00 déjà passé).
        { entity: "automation.matin", id: "dc_matin", name: "Matin", config: simpleConfig("dc_matin", { time: "10:00" }) },
        // Vendredi 14:00 : la plus proche.
        { entity: "automation.aprem", id: "dc_aprem", name: "Après-midi", config: simpleConfig("dc_aprem", { time: "14:00" }) },
        // Plus proche encore, mais pièces d'un autre étage (4 ≠ 3) : ne partira pas.
        { entity: "automation.etage", id: "dc_etage", name: "Étage", config: simpleConfig("dc_etage", { time: "12:30", mode: "rooms", rooms: [1], mapId: 4 }) },
        // Plus proche aussi, mais désactivée.
        { entity: "automation.off", id: "dc_off", name: "Coupée", on: false, config: simpleConfig("dc_off", { time: "12:15" }) },
      ],
    });
    expect(values(el)[0]).toMatch(/14:00 · Après-midi$/);
  });

  it("pièces de l'étage affiché : programmation retenue", async () => {
    vi.useFakeTimers({ now: FRIDAY_NOON, toFake: ["Date"] });
    const { el } = await mount({
      autos: [{ entity: "automation.etage", id: "dc_etage", name: "Étage", config: simpleConfig("dc_etage", { time: "12:30", mode: "rooms", rooms: [1], mapId: 3 }) }],
    });
    expect(values(el)[0]).toMatch(/12:30 · Étage$/);
  });

  it("programmation HA et programmation du robot : la plus proche des deux est affichée", async () => {
    vi.useFakeTimers({ now: FRIDAY_NOON, toFake: ["Date"] });
    const { el } = await mount({
      autos: [{ entity: "automation.aprem", id: "dc_aprem", name: "Après-midi", config: simpleConfig("dc_aprem", { time: "14:00" }) }],
      // Deux programmations du robot : la plus proche (13:00) l'emporte aussi sur celle de HA.
      robotTasks: [robotTask(1, "20:00"), robotTask(2, "13:00")],
    });
    expect(values(el)[0]).toMatch(/13:00 · Programmation du robot$/);
  });

  it("automatisation sans configuration lisible (ni fichier ni entité) : pas de prochain départ", async () => {
    vi.useFakeTimers({ now: FRIDAY_NOON, toFake: ["Date"] });
    const { el } = await mount({ autos: [{ entity: "automation.vide", id: "dc_vide", name: "Vide" }] });
    expect(values(el)[0]).toBe("Aucun");
  });

  it("liste illisible (erreur de HA) : « Aucun », pas d'erreur", async () => {
    const { el, callWS } = await mount({ related: async () => Promise.reject(new Error("refus")) });
    expect(callWS).toHaveBeenCalled();
    expect(values(el)[0]).toBe("Aucun");
  });

  it("programmation enregistrée ailleurs : liste relue tout de suite (sans attendre 5 minutes)", async () => {
    const { el, callWS } = await mount();
    const reads = () => callWS.mock.calls.filter(([msg]) => msg.type === "search/related").length;
    expect(reads()).toBe(1);
    notifySchedulesChanged();
    await flush(el);
    expect(reads()).toBe(2);
    // Retirée de la page : plus d'écoute.
    el.remove();
    notifySchedulesChanged();
    await new Promise((r) => setTimeout(r, 0));
    expect(reads()).toBe(2);
  });

  it("réponse arrivée après un changement de robot : ignorée (pas la programmation de l'ancien robot)", async () => {
    vi.useFakeTimers({ now: FRIDAY_NOON, toFake: ["Date"] });
    let release: (v: unknown) => void = () => undefined;
    const first = new Promise((r) => (release = r));
    let call = 0;
    const { el } = await mount({
      autos: [{ entity: "automation.aprem", id: "dc_aprem", name: "Après-midi", config: simpleConfig("dc_aprem", { time: "14:00" }) }],
      // Première lecture (robot e1) retenue ; la seconde (robot e2) ne trouve rien.
      related: async () => (++call === 1 ? first : { automation: [] }),
    });
    el.device = { ...el.device!, entry_id: "e2" };
    await flush(el);
    release({ automation: ["automation.aprem"] });
    await flush(el);
    expect(values(el)[0]).toBe("Aucun");
  });
});

describe("carte Agenda : dernier nettoyage et navigation", () => {
  it("dernier nettoyage : date, surface et durée", async () => {
    const { el } = await mount({
      history: { "0": { timestamp: Date.parse("2026-12-10T08:30:00Z") / 1000, cleaning_time: "40 min", cleaned_area: "39 m²" } },
    });
    expect(values(el)[1]).toMatch(/· 39 m² · 40 min$/);
  });

  it("sans historique : « Aucun »", async () => {
    const { el } = await mount();
    expect(values(el)[1]).toBe("Aucun");
  });

  it("chaque ligne ouvre son onglet (Planning, Historique)", async () => {
    const { el } = await mount();
    const opened: unknown[] = [];
    el.addEventListener("open-section", (e) => opened.push((e as CustomEvent).detail));
    const rows = [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.row")];
    rows[0].click();
    rows[1].click();
    expect(opened).toEqual(["schedules", "history"]);
  });
});
