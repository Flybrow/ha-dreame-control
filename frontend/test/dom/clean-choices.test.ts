// @vitest-environment happy-dom
// Onglet Nettoyage : un choix refusé par HA (robot hors ligne) part bien et n'ajoute pas de rejet
// non géré (Home Assistant affiche déjà son erreur). Limite : happy-dom ne fait pas remonter ce
// rejet (le test passait aussi avant la correction) ; il garde l'appel envoyé et l'absence d'erreur.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/clean-section";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("choix de l'onglet Nettoyage", () => {
  it("aspiration refusée : appel envoyé, aucun rejet non géré", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    const callService = vi.fn(async () => Promise.reject(new Error("robot hors ligne")));
    const el = document.createElement("dc-clean-section") as HTMLElement & { hass: unknown; device: unknown; updateComplete: Promise<boolean> };
    el.hass = {
      language: "fr",
      locale: { language: "fr" },
      user: { is_admin: true },
      states: {
        "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: {} },
        "select.robot_suction_level": { entity_id: "select.robot_suction_level", state: "standard", attributes: { options: ["quiet", "standard", "strong"] } },
      },
      callService,
      callWS: async () => null,
      formatEntityState: (_o: unknown, s: string) => s,
    };
    el.device = { entry_id: "e1", name: "Robot", entities: { vacuum: { vacuum: "vacuum.robot" }, select: { suction_level: "select.robot_suction_level" } } };
    document.body.append(el);
    await settle(el);
    [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim() === "strong")!.click();
    await settle(el);
    await new Promise((r) => setTimeout(r, 20));
    process.off("unhandledRejection", unhandled);
    expect(callService).toHaveBeenCalledWith("select", "select_option", { entity_id: "select.robot_suction_level", option: "strong" });
    expect(unhandled).not.toHaveBeenCalled();
  });
});
