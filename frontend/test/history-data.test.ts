// Historique : départs annulés, regroupement par jour, bilan des 7 derniers jours.

import { describe, expect, it } from "vitest";
import { dayKey, formatMinutes, previousDay } from "../src/views/format";
import { groupByDay, historyEntries, isCancelled, recentSummary, type HistoryEntry } from "../src/views/history-data";
import type { HomeAssistant } from "../src/ha-types";

const entry = (timestamp: number, duration: string, area: string, completed?: boolean): HistoryEntry => ({
  index: 0,
  timestamp,
  duration,
  area,
  status: "Cleaning",
  completed,
});

// 2026-12-07 10:00 UTC
const NOW = 1796637600;
const H = 3600;

describe("isCancelled", () => {
  it("ni durée ni surface et pas terminé : départ annulé", () => {
    expect(isCancelled(entry(NOW, "0 min", "0 m²", false))).toBe(true);
    // Modèle qui ne dit pas « terminé » : même règle.
    expect(isCancelled(entry(NOW, "0 min", "0 m²"))).toBe(true);
  });

  it("un vrai nettoyage, même court ou interrompu, reste affiché", () => {
    expect(isCancelled(entry(NOW, "1 min", "2 m²", false))).toBe(false);
    expect(isCancelled(entry(NOW, "0 min", "1 m²", false))).toBe(false);
    expect(isCancelled(entry(NOW, "0 min", "0 m²", true))).toBe(false);
  });
});

describe("groupByDay", () => {
  it("entrées consécutives du même jour ensemble, ordre conservé", () => {
    const list = [entry(NOW, "40 min", "39 m²"), entry(NOW - 12 * H, "0 min", "0 m²"), entry(NOW - 13 * H, "20 min", "20 m²"), entry(NOW - 48 * H, "45 min", "40 m²")];
    const paris = { locale: { time_zone: "server" }, config: { time_zone: "Europe/Paris" } } as unknown as HomeAssistant;
    const groups = groupByDay(list, (ts) => dayKey(paris, ts));
    expect(groups.map((g) => g.entries.length)).toEqual([1, 2, 1]);
    expect(groups[1].entries[0]).toBe(list[1]);
  });

  it("jour dans le fuseau du serveur quand le profil le demande", () => {
    // 2026-12-06 23:30 UTC : le 7 à Paris, le 6 à New York.
    const hass = (zone: string) => ({ locale: { time_zone: "server" }, config: { time_zone: zone } }) as unknown as HomeAssistant;
    const ts = 1796599800;
    expect(dayKey(hass("Europe/Paris"), ts)).toBe("2026-12-07");
    expect(dayKey(hass("America/New_York"), ts)).toBe("2026-12-06");
  });
});

describe("previousDay", () => {
  it("veille civile, même le lendemain du passage à l'heure d'été (jour de 23 h)", () => {
    expect(previousDay("2027-03-29")).toBe("2027-03-28");
    expect(previousDay("2026-03-01")).toBe("2026-02-28");
    expect(previousDay("2027-01-01")).toBe("2026-12-31");
  });
});

describe("recentSummary", () => {
  it("7 derniers jours seulement, départs annulés exclus", () => {
    const list = [
      entry(NOW - H, "40 min", "39 m²", true),
      entry(NOW - 2 * H, "0 min", "0 m²", false),
      entry(NOW - 30 * H, "4 min", "9 m²", false),
      entry(NOW - 8 * 24 * H, "45 min", "40 m²", true),
    ];
    expect(recentSummary(list, NOW)).toEqual({ count: 2, minutes: 44, area: 48 });
  });

  it("rien ces 7 derniers jours : zéro", () => {
    expect(recentSummary([entry(NOW - 9 * 24 * H, "45 min", "40 m²")], NOW)).toEqual({ count: 0, minutes: 0, area: 0 });
  });
});

describe("formatMinutes", () => {
  it("minutes sous une heure, sinon heures et minutes sur deux chiffres", () => {
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(125)).toBe("2 h 05");
    expect(formatMinutes(60)).toBe("1 h 00");
  });
});

describe("historyEntries: rooms not reached and cleaning mode", () => {
  const hassWith = (attrs: Record<string, unknown>) =>
    ({ states: { "sensor.history": { entity_id: "sensor.history", state: "", attributes: attrs } } }) as unknown as HomeAssistant;
  const device = { entry_id: "e", name: "R", model: null, firmware: null, entities: { sensor: { cleaning_history: "sensor.history" } } };

  it("reads the blocked rooms with their reason and a non-default mode", () => {
    const [e] = historyEntries(
      hassWith({
        "12-08 10:00": {
          timestamp: 1,
          cleaning_time: "20 min",
          cleaned_area: "15 m²",
          blocked_rooms: { "3": "Blocked by door", "5": "Passage too low", x: "Blocked by carpet" },
          cleanup_method: "Customized cleaning",
        },
      }),
      device,
    );
    expect(e.blocked).toEqual([
      { room: 3, reason: "blocked_by_door" },
      { room: 5, reason: "passage_too_low" },
    ]);
    expect(e.method).toBe("customized_cleaning");
  });

  it("leaves both out when the robot does not report them or uses the default mode", () => {
    const [e] = historyEntries(hassWith({ a: { timestamp: 1, cleanup_method: "Default mode", blocked_rooms: {} } }), device);
    expect("blocked" in e).toBe(false);
    expect("method" in e).toBe(false);
  });
});
