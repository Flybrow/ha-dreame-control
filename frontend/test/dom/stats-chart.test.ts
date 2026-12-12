// @vitest-environment happy-dom
// Graphique d'activité : un refus de l'enregistreur est dit, il ne ressemble pas à « aucune activité ».

import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/stats-chart";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

const mount = async (statistics: () => Promise<unknown>, admin = true) => {
  const el = document.createElement("dc-stats-chart") as HTMLElement & { hass: unknown; device: unknown; updateComplete: Promise<boolean> };
  el.hass = {
    language: "fr",
    locale: { language: "fr" },
    user: { is_admin: admin },
    states: {},
    callWS: async (msg: { type: string }) =>
      msg.type === "recorder/statistics_during_period" ? statistics() : msg.type === "dreame_control/migration/plan" ? { available: false } : null,
  };
  el.device = { entry_id: "e1", name: "Robot", entities: { sensor: { total_cleaning_time: "sensor.robot_total_cleaning_time", total_cleaned_area: "sensor.robot_total_cleaned_area", cleaning_count: "sensor.robot_cleaning_count" } } };
  document.body.append(el);
  await settle(el);
  return el;
};

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("graphique d'activité", () => {
  it("statistiques refusées : erreur affichée, pas « aucune activité »", async () => {
    const el = await mount(async () => Promise.reject({ message: "enregistreur indisponible" }));
    expect(el.shadowRoot!.querySelector('[role="alert"]')?.textContent).toContain("enregistreur indisponible");
    expect(el.shadowRoot!.textContent).not.toContain("Pas encore de statistiques");
  });

  it("aucune donnée : « aucune activité »", async () => {
    const el = await mount(async () => ({}));
    expect(el.shadowRoot!.querySelector(`[role="alert"]`)).toBeNull();
    expect(el.shadowRoot!.textContent).toContain("Pas encore de statistiques");
  });

  it("non-administrateur : statistiques lues tout de suite (sans attendre un autre changement de HA)", async () => {
    let asked = 0;
    const el = await mount(async () => {
      asked++;
      return {};
    }, false);
    expect(asked).toBe(1);
    expect(el.shadowRoot!.textContent).toContain("Pas encore de statistiques");
  });

  it("réponse vide de l'enregistreur (aucune statistique) : « pas encore », pas une erreur", async () => {
    const el = await mount(async () => null);
    expect(el.shadowRoot!.querySelector(`[role="alert"]`)).toBeNull();
    expect(el.shadowRoot!.textContent).toContain("Pas encore de statistiques");
  });
});
