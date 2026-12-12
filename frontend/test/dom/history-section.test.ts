// @vitest-environment happy-dom
// Onglet Historique dans un DOM : par jour, bilan de la semaine, départs annulés repliés.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../../src/views/history-section";
import type { DcHistorySection } from "../../src/views/history-section";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";

// 2026-12-07 10:00 UTC (11:00 à Paris).
const NOW = 1796637600;
const H = 3600;
const item = (ts: number, time: string, area: string, completed: boolean, status = "Cleaning") => ({
  timestamp: ts,
  cleaning_time: time,
  cleaned_area: area,
  status,
  completed,
});

const hass = {
  language: "fr",
  locale: { language: "fr", time_zone: "server" },
  config: { time_zone: "Europe/Paris" },
  states: {
    "sensor.robot_cleaning_history": {
      entity_id: "sensor.robot_cleaning_history",
      state: "",
      attributes: {
        a: item(NOW, "40 min", "39 m²", true),
        b: item(NOW - 12 * H, "0 min", "0 m²", false),
        c: item(NOW - 15 * H, "20 min", "20 m²", true, "Room cleaning"),
        d: item(NOW - 16 * H, "0 min", "0 m²", false),
        e: item(NOW - 30 * H, "0 min", "0 m²", false),
        f: item(NOW - 9 * 24 * H, "45 min", "40 m²", true),
        friendly_name: "Historique",
      },
    },
  },
} as unknown as HomeAssistant;
const device = { entry_id: "e1", name: "Robot", entities: { sensor: { cleaning_history: "sensor.robot_cleaning_history" } } } as unknown as DeviceInfo;

const mount = async () => {
  const el = document.createElement("dc-history-section") as DcHistorySection;
  Object.assign(el, { hass, device });
  document.body.append(el);
  await el.updateComplete;
  return el;
};
const text = (el: Element, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)].map((n) => n.textContent!.replace(/\s+/g, " ").trim());

beforeAll(() => loadLanguage(hass));
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("historique (DOM)", () => {
  it("jours en titre, départs annulés repliés, bilan des 7 derniers jours", async () => {
    vi.useFakeTimers({ now: NOW * 1000, toFake: ["Date"] });
    const el = await mount();
    // 3 départs annulés repliés ; au-delà d'hier, le jour en toutes lettres.
    expect(text(el, ".row-label.day")).toEqual(["Aujourd'hui", "Hier", "Samedi 28 novembre"]);
    expect(text(el, ".item")).toHaveLength(3);
    expect(text(el, ".stat")).toEqual(["2 nettoyages", "1 h 00", "59 m²"]);
    const more = el.shadowRoot!.querySelector<HTMLButtonElement>(".more")!;
    expect(more.textContent!.trim()).toBe("Afficher les départs annulés (3)");
    more.click();
    await el.updateComplete;
    expect(text(el, ".item")).toHaveLength(6);
    expect(text(el, ".item").filter((t) => t.includes("départ annulé"))).toHaveLength(3);
    // Un départ annulé n'a pas de pastille « Interrompu ».
    expect(text(el, ".item").find((t) => t.includes("départ annulé"))).not.toContain("Interrompu");
    expect(more.getAttribute("aria-expanded")).toBe("true");
  });

  it("qui a lancé et arrêté, erreurs traduites ; explication du nettoyage ouvert", async () => {
    vi.useFakeTimers({ now: NOW * 1000, toFake: ["Date"] });
    const { el, calls } = await mountWithLog({ admin: false });
    // Lecture seule du journal, limitée au robot et à son capteur d'erreur.
    expect(calls.map((c) => c.type)).toEqual(["logbook/get_events"]);
    expect(calls[0].entity_ids).toEqual(["vacuum.robot", "sensor.robot_error"]);
    const row = () => text(el, ".item").find((t) => t.includes("Pièces"))!;
    expect(row()).toContain("Lancé par Erell (Aspiration cuisine) · arrêté par Moi");
    expect(row()).toContain("Erreur : Brosse principale emmêlée");
    expect(row()).not.toContain("Retirez");
    // Ouvert sur la carte : l'explication apparaît.
    [...el.shadowRoot!.querySelectorAll<HTMLElement>(".item")].find((n) => n.textContent!.includes("Pièces"))!.click();
    await settle(el);
    expect(row()).toContain("Retirez et nettoyez la brosse.");
  });

  it("départ signalé sans contexte : actions lues autour de cet instant (administrateur seulement)", async () => {
    vi.useFakeTimers({ now: NOW * 1000, toFake: ["Date"] });
    const lateStart = [{ when: START + 7, state: "cleaning", entity_id: "vacuum.robot" }, { when: START + 600, state: "returning", entity_id: "vacuum.robot" }];
    const automation = { context_event_type: "automation_triggered", context_domain: "automation", context_name: "Ménage du soir" };
    const actions = [{ when: START + 0.2, domain: "vacuum", service: "start", service_data: { entity_id: ["vacuum.robot"] }, ...automation }];
    const user = await mountWithLog({ admin: false, log: lateStart, actions });
    expect(user.calls.map((c) => c.type)).toEqual(["logbook/get_events"]);
    expect(text(user.el, ".item").find((t) => t.includes("Pièces"))).not.toContain("Lancé");
    document.body.innerHTML = "";

    const admin = await mountWithLog({ admin: true, log: lateStart, actions });
    // Deux petites fenêtres (90 s avant, 5 s après) : le départ et l'arrêt, tous deux sans contexte.
    expect(admin.calls.map((c) => c.type)).toEqual(["logbook/get_events", "logbook/get_action_calls", "logbook/get_action_calls"]);
    expect(admin.calls.slice(1).map((c) => Date.parse(c.end_time) - Date.parse(c.start_time))).toEqual([95_000, 95_000]);
    const row = text(admin.el, ".item").find((t) => t.includes("Pièces"));
    expect(row).toContain("Lancé par l'automatisation Ménage du soir");
    // Aucune action d'arrêt sur ce robot : arrêté par le robot (ou hors de HA).
    expect(row).toContain("arrêté par le robot ou hors de Home Assistant");
  });

  it("nouvelle valeur de hass : pas de relecture ; changement d'état du robot : relu 10 s plus tard", async () => {
    vi.useFakeTimers({ now: NOW * 1000, toFake: ["Date", "setTimeout", "clearTimeout"] });
    const { el, calls, hass } = await mountWithLog({ admin: false });
    expect(calls).toHaveLength(1);
    el.hass = { ...hass, states: { ...hass.states } } as HomeAssistant;
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(30_000);
    expect(calls).toHaveLength(1);
    el.hass = { ...hass, states: { ...hass.states, "vacuum.robot": { ...hass.states["vacuum.robot"], state: "returning" } } } as HomeAssistant;
    await el.updateComplete;
    expect(calls).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(calls).toHaveLength(2);
    // Nouveau nettoyage dans l'historique : lu tout de suite, puis relu une fois l'enregistreur à jour.
    const history = { ...hass.states["sensor.robot_cleaning_history"] };
    history.attributes = { z: item(NOW + 60, "5 min", "4 m²", true), ...history.attributes };
    el.hass = { ...hass, states: { ...hass.states, "sensor.robot_cleaning_history": history } } as HomeAssistant;
    await el.updateComplete;
    expect(calls).toHaveLength(3);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(calls).toHaveLength(4);
    // Onglet quitté pendant l'attente : pas de lecture après coup.
    el.hass = { ...hass, states: { ...hass.states, "sensor.robot_cleaning_history": history, "vacuum.robot": { ...hass.states["vacuum.robot"], state: "cleaning" } } } as HomeAssistant;
    await el.updateComplete;
    el.remove();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(calls).toHaveLength(4);
  });

  // Dernier test du fichier : il retient que la commande n'existe pas (état du module).
  it("HA sans logbook/get_action_calls : origine laissée inconnue, plus redemandée", async () => {
    vi.useFakeTimers({ now: NOW * 1000, toFake: ["Date"] });
    const lateStart = [{ when: START + 7, state: "cleaning", entity_id: "vacuum.robot" }, { when: START + 600, state: "returning", entity_id: "vacuum.robot" }];
    const first = await mountWithLog({ admin: true, log: lateStart, actionsError: { code: "unknown_command" } });
    expect(first.calls.filter((c) => c.type === "logbook/get_action_calls").length).toBeGreaterThan(0);
    expect(text(first.el, ".item").find((t) => t.includes("Pièces"))).not.toContain("Lancé");
    document.body.innerHTML = "";
    const again = await mountWithLog({ admin: true, log: lateStart });
    expect(again.calls.map((c) => c.type)).toEqual(["logbook/get_events"]);
  });
});

const START = NOW - 15 * H;
const settle = async (el: DcHistorySection) => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await el.updateComplete;
  }
};

/** Historique, journal et actions propres à chaque test (rien de partagé entre tests). */
const mountWithLog = async (opts: { admin: boolean; log?: Record<string, unknown>[]; actions?: Record<string, unknown>[]; actionsError?: unknown }) => {
  const calls: Record<string, any>[] = [];
  const log = opts.log ?? [
    { when: START + 2, state: "cleaning", entity_id: "vacuum.robot", context_user_id: "u-erell", context_domain: "script", context_service: "aspiration_cuisine", context_event_type: "call_service" },
    { when: START + 300, state: "brush", entity_id: "sensor.robot_error" },
    { when: START + 600, state: "returning", entity_id: "vacuum.robot", context_user_id: "u-me", context_domain: "vacuum", context_service: "return_to_base", context_event_type: "call_service" },
  ];
  const history = { ...hass.states["sensor.robot_cleaning_history"] };
  history.attributes = { ...history.attributes, c: item(START, "20 min", "20 m²", false, "Room cleaning") };
  const withLog = {
    ...hass,
    user: { is_admin: opts.admin, id: "u-me", name: "Moi" },
    states: {
      ...hass.states,
      "sensor.robot_cleaning_history": history,
      "person.erell": { entity_id: "person.erell", state: "home", attributes: { user_id: "u-erell", friendly_name: "Erell" } },
      "script.aspiration_cuisine": { entity_id: "script.aspiration_cuisine", state: "off", attributes: { friendly_name: "Aspiration cuisine" } },
      "sensor.robot_error": { entity_id: "sensor.robot_error", state: "no_error", attributes: {} },
      "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: {} },
    },
    formatEntityState: (obj: any, state?: string) => (obj.entity_id === "sensor.robot_error" ? ({ brush: "Brosse principale emmêlée" } as any)[state ?? ""] : state) ?? state,
    formatEntityAttributeValue: (_obj: any, attr: string, value?: unknown) =>
      attr === "description" && value === "brush" ? "Brosse principale emmêlée. Retirez et nettoyez la brosse." : String(value),
    callWS: async (msg: Record<string, any>) => {
      calls.push(msg);
      if (msg.type === "logbook/get_events") return log;
      if (msg.type === "logbook/get_action_calls") {
        if (opts.actionsError) throw opts.actionsError;
        return opts.actions ?? [];
      }
      return { map: { size: [0, 0, 0, 0, 10, 10, 50, 0, [0, 0, 0, 0], null], data: {}, segments: [] }, names: {} };
    },
  } as unknown as HomeAssistant;
  const el = document.createElement("dc-history-section") as DcHistorySection;
  Object.assign(el, {
    hass: withLog,
    device: { ...device, entities: { vacuum: { vacuum: "vacuum.robot" }, sensor: { ...device.entities.sensor, error: "sensor.robot_error" } } },
  });
  document.body.append(el);
  await settle(el);
  return { el, calls, hass: withLog as any };
};

describe("pièces bloquées d'un nettoyage passé", () => {
  it("nettoyage ouvert : noms de sa carte (autre étage possible), pas de la carte affichée", async () => {
    vi.useFakeTimers({ now: NOW * 1000, toFake: ["Date"] });
    const raw = (mapId: number) => ({
      size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
      data: { "1": [0, 0, 100] },
      map_id: mapId,
      segments: [[2, 0, 0]],
    });
    const local = {
      ...hass,
      states: {
        "sensor.robot_cleaning_history": {
          entity_id: "sensor.robot_cleaning_history",
          state: "",
          attributes: { a: { ...item(NOW, "40 min", "39 m²", false), blocked_rooms: { "2": "Blocked by door" } } },
        },
      },
      callWS: async (msg: Record<string, unknown>) =>
        msg.type === "dreame_control/map/history" ? { map: raw(4), names: { "2": "Bureau" } } : null,
    } as unknown as HomeAssistant;
    const { MapModel } = await import("../../src/map/model");
    const el = document.createElement("dc-history-section") as DcHistorySection;
    Object.assign(el, { hass: local, device, model: new MapModel(raw(3) as never, { "2": "Séjour" }) });
    document.body.append(el);
    await el.updateComplete;
    // Fermé : noms de la carte affichée (seuls connus).
    expect(text(el, ".warn-text").join(" ")).toContain("Séjour");
    el.shadowRoot!.querySelector<HTMLElement>(".item.clickable")!.click();
    await vi.waitFor(async () => {
      await el.updateComplete;
      expect(text(el, ".warn-text").join(" ")).toContain("Bureau");
    });
    expect(text(el, ".warn-text").join(" ")).not.toContain("Séjour");
  });

  it("autre nettoyage en cours de chargement : pas les noms de la carte du précédent", async () => {
    vi.useFakeTimers({ now: NOW * 1000, toFake: ["Date"] });
    const raw = (mapId: number) => ({ size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null], data: { "1": [0, 0, 100] }, map_id: mapId, segments: [[2, 0, 0]] });
    const blocked = (ts: number) => ({ ...item(ts, "40 min", "39 m²", false), blocked_rooms: { "2": "Blocked by door" } });
    let hold: Promise<void> | undefined;
    const local = {
      ...hass,
      states: { "sensor.robot_cleaning_history": { entity_id: "sensor.robot_cleaning_history", state: "", attributes: { a: blocked(NOW), b: blocked(NOW - H) } } },
      callWS: async (msg: Record<string, unknown>) => {
        if (msg.type !== "dreame_control/map/history") return null;
        if (msg.index === 2) await hold;
        return { map: raw(4), names: { "2": "Bureau" } };
      },
    } as unknown as HomeAssistant;
    const { MapModel } = await import("../../src/map/model");
    const el = document.createElement("dc-history-section") as DcHistorySection;
    Object.assign(el, { hass: local, device, model: new MapModel(raw(3) as never, { "2": "Séjour" }) });
    document.body.append(el);
    await el.updateComplete;
    const rows = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".item.clickable")];
    rows()[0].click();
    await vi.waitFor(async () => {
      await el.updateComplete;
      expect(text(el, ".warn-text")[0]).toContain("Bureau");
    });
    hold = new Promise(() => undefined); // le second ne répond pas
    rows()[1].click();
    await el.updateComplete;
    // Le second, ouvert mais pas encore chargé : noms de la carte affichée.
    expect(text(el, ".warn-text").join(" ")).toContain("Séjour");
  });

  it("carte d'un nettoyage illisible après un autre ouvert : plus la carte du précédent (aucune ligne ne la désigne)", async () => {
    vi.useFakeTimers({ now: NOW * 1000, toFake: ["Date"] });
    const raw = { size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null], data: { "1": [0, 0, 100] }, map_id: 4, segments: [] };
    const local = {
      ...hass,
      states: { "sensor.robot_cleaning_history": { entity_id: "sensor.robot_cleaning_history", state: "", attributes: { a: item(NOW, "40 min", "39 m²", false), b: item(NOW - H, "40 min", "39 m²", false) } } },
      callWS: async (msg: Record<string, unknown>) => {
        if (msg.type !== "dreame_control/map/history") return null;
        if (msg.index === 2) throw { code: "not_found", message: "carte disparue" };
        return { map: raw, names: {} };
      },
    } as unknown as HomeAssistant;
    const el = document.createElement("dc-history-section") as DcHistorySection;
    Object.assign(el, { hass: local, device });
    document.body.append(el);
    await el.updateComplete;
    const rows = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".item.clickable")];
    rows()[0].click();
    await vi.waitFor(async () => {
      await el.updateComplete;
      expect(el.mapState().override).toBeDefined();
    });
    rows()[1].click();
    await vi.waitFor(async () => {
      await el.updateComplete;
      expect(el.shadowRoot!.textContent).toContain("carte disparue");
    });
    expect(el.shadowRoot!.querySelector(".item.clickable.active")).toBeNull();
    expect(el.mapState().override).toBeUndefined();
  });
});
