// @vitest-environment happy-dom
// Graphique d'activité : 12 semaines (ou mois) jusqu'à aujourd'hui, total et unité du capteur,
// durées en heures, identifiants Dreame Vacuum (historique plus long) avant la bascule,
// réponse d'un ancien choix ignorée.

import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/stats-chart";
import { settle } from "./helpers";
import { FR, buttonText, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

type Chart = HTMLElement & { updateComplete: Promise<boolean> };
type Request = { statistic_ids: string[]; period: string; units: unknown; start_time: string };

const SENSORS = {
  total_cleaned_area: "sensor.robot_total_cleaned_area",
  total_cleaning_time: "sensor.robot_total_cleaning_time",
  cleaning_count: "sensor.robot_cleaning_count",
};
const DAY = 24 * 3600e3;

const mount = async (statistics: (req: Request) => unknown, opts: { plan?: unknown; unit?: string } = {}) => {
  const requests: Request[] = [];
  const fake = fakeHass({
    states: [entity(SENSORS.total_cleaned_area, "120", { unit_of_measurement: opts.unit ?? "m²" })],
    ws: {
      "dreame_control/migration/plan": opts.plan ?? { available: false },
      "recorder/statistics_during_period": (m: Record<string, unknown>) => {
        requests.push(m as unknown as Request);
        return statistics(m as unknown as Request);
      },
    },
  });
  const el = document.createElement("dc-stats-chart") as Chart;
  Object.assign(el, { hass: fake.hass, device: fakeDevice({ sensor: SENSORS }) });
  document.body.append(el);
  await settle(el);
  return { el, requests };
};
const root = (el: Chart) => el.shadowRoot!;
const total = (el: Chart) => root(el).querySelector(".total")!.textContent!.trim();
const answer = (id: string, points: Array<[number, number]>) => ({ [id]: points.map(([start, change]) => ({ start, change })) });

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("graphique d'activité : données", () => {
  it("12 semaines : surface totale, barres, unité du capteur ; demande en minutes, changements seulement", async () => {
    const now = Date.now();
    const { el, requests } = await mount((r) => answer(r.statistic_ids[0], [[now - 14 * DAY, 5], [now, 12.4], [now - 200 * DAY, 99]]), { unit: "ft²" });
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({ statistic_ids: [SENSORS.total_cleaned_area], period: "week", types: ["change"], units: { duration: "min" } });
    // Début : 12 semaines avant, en jours civils (à la minute près).
    const from = new Date(now);
    from.setDate(from.getDate() - 84);
    expect(Math.abs(from.getTime() - Date.parse(requests[0].start_time))).toBeLessThan(60_000);
    expect(root(el).querySelectorAll("rect.bar")).toHaveLength(12);
    // Valeur hors des 12 semaines ignorée.
    expect(total(el)).toBe(`17 ft² · ${fr("last_12_weeks")}`);
    expect(root(el).querySelector("svg")!.getAttribute("aria-label")).toBe(`${fr("total_area")} · 17 ft²`);
    // Libellés d'axe une semaine sur deux.
    expect(root(el).querySelectorAll("text.axis")).toHaveLength(6);
  });

  it("baisse d'un compteur (remise à zéro) : comptée 0, pas en négatif", async () => {
    const now = Date.now();
    const { el } = await mount((r) => answer(r.statistic_ids[0], [[now, 10], [now - 7 * DAY, -500]]));
    expect(total(el)).toBe(`10 m² · ${fr("last_12_weeks")}`);
  });

  it("durée : capteur de durée, convertie en heures avec une décimale", async () => {
    const now = Date.now();
    const { el, requests } = await mount((r) => answer(r.statistic_ids[0], [[now, 90]]));
    buttonText(root(el), fr("total_time"))!.click();
    await settle(el);
    expect(requests[1].statistic_ids).toEqual([SENSORS.total_cleaning_time]);
    expect(total(el)).toBe(`1.5 ${fr("unit_hours")} · ${fr("last_12_weeks")}`);
  });

  it("par mois : 12 mois demandés, tous les libellés d'axe… sauf au-delà de 6 barres", async () => {
    const now = Date.now();
    const { el, requests } = await mount((r) => answer(r.statistic_ids[0], [[now, 3]]));
    buttonText(root(el), fr("per_month"))!.click();
    await settle(el);
    expect(requests[1].period).toBe("month");
    expect(total(el)).toBe(`3 m² · ${fr("last_12_months")}`);
    expect(root(el).querySelectorAll("rect.bar")).toHaveLength(12);
  });

  it("avant la bascule : statistiques de Dreame Vacuum (historique plus long)", async () => {
    const plan = { available: true, renames: [{ key: "sensor.total_cleaned_area", from: "x", to: "sensor.ancien_total_cleaned_area" }] };
    const { requests } = await mount(() => ({}), { plan });
    expect(requests[0].statistic_ids).toEqual(["sensor.ancien_total_cleaned_area"]);
  });

  it("plan de bascule illisible : capteur de Dreame Control", async () => {
    const { requests } = await mount(() => ({}), { plan: () => Promise.reject(new Error("x")) });
    expect(requests[0].statistic_ids).toEqual([SENSORS.total_cleaned_area]);
  });

  it("réponse arrivée après un changement de choix : ignorée (pas le mauvais graphique)", async () => {
    const now = Date.now();
    const pending: Array<(v: unknown) => void> = [];
    const { el, requests } = await mount((r) => new Promise((resolve) => pending.push(() => resolve(answer(r.statistic_ids[0], [[now, r.period === "week" ? 7 : 30]])))));
    buttonText(root(el), fr("per_month"))!.click();
    await settle(el);
    expect(requests).toHaveLength(2);
    // Réponse du mois d'abord, puis l'ancienne (semaine) : elle ne remplace pas le mois.
    pending[1](undefined);
    await settle(el);
    pending[0](undefined);
    await settle(el);
    expect(total(el)).toBe(`30 m² · ${fr("last_12_months")}`);
  });

  it("refus arrivé après un changement de choix : pas d'erreur affichée pour le nouveau", async () => {
    const now = Date.now();
    let calls = 0;
    const reject: Array<(e: unknown) => void> = [];
    const { el } = await mount((r) => (++calls === 1 ? new Promise((_r, j) => reject.push(j)) : answer(r.statistic_ids[0], [[now, 4]])));
    buttonText(root(el), fr("per_month"))!.click();
    await settle(el);
    reject[0](new Error("trop tard"));
    await settle(el);
    expect(root(el).querySelector('[role="alert"]')).toBeNull();
    expect(total(el)).toBe(`4 m² · ${fr("last_12_months")}`);
  });

  it("robot sans capteur de statistiques : aucune demande", async () => {
    const fake = fakeHass({ ws: { "dreame_control/migration/plan": { available: false } } });
    const el = document.createElement("dc-stats-chart") as Chart;
    Object.assign(el, { hass: fake.hass, device: fakeDevice({}) });
    document.body.append(el);
    await settle(el);
    expect(fake.callWS.mock.calls.map(([m]) => m.type)).not.toContain("recorder/statistics_during_period");
  });
});
