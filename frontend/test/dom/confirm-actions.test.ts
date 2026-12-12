// @vitest-environment happy-dom
// Actions à confirmer : décision sur la carte temporaire (garder / revenir à l'ancienne) et
// remise à zéro d'un consommable. Refus : aucun envoi ; accord : un seul envoi, au bon robot.
// Bandeau d'erreur : « Effacer » l'avertissement (sans confirmation, par conception).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/temp-map-banner";
import "../../src/views/maintenance-section";
import "../../src/views/error-banner";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

type El = HTMLElement & { updateComplete: Promise<boolean> };

const ent = (entity_id: string, state: string, attributes: Record<string, unknown> = {}) => ({ entity_id, state, attributes, last_changed: "", last_updated: "" });

const mount = async (tag: string, states: Record<string, unknown>, entities: Record<string, Record<string, string>>) => {
  const ws: Array<Record<string, unknown>> = [];
  const callService = vi.fn(async (..._args: unknown[]) => undefined);
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states,
    formatEntityState: (obj: { state: string }) => obj.state,
    callWS: async (msg: Record<string, unknown>) => {
      ws.push(msg);
      if (msg.type === "dreame_control/settings/get") return { settings: {} };
      if (msg.type === "dreame_control/migration/plan") return { available: false };
      return {};
    },
    callService,
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities } as unknown as DeviceInfo;
  const el = document.createElement(tag) as El;
  Object.assign(el, { hass, device });
  document.body.append(el);
  await settle(el);
  return { el, ws, callService };
};
const button = (el: El, text: string) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim() === text)!;

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("carte temporaire après une cartographie", () => {
  const banner = () =>
    mount("dc-temp-map-banner", { "vacuum.robot": ent("vacuum.robot", "docked", { has_temporary_map: true }) }, { vacuum: { vacuum: "vacuum.robot" } });
  const decisions = (ws: Array<Record<string, unknown>>) => ws.filter((m) => m.type === "dreame_control/map/temporary");

  it.each([
    ["Garder la nouvelle carte", "Garder la nouvelle carte ?"],
    ["Revenir à l'ancienne carte", "Supprimer la nouvelle carte et revenir à la précédente ?"],
  ])("« %s » refusé : rien n'est envoyé au robot", async (label, question) => {
    const confirm = vi.fn((_text: string) => false);
    vi.stubGlobal("confirm", confirm);
    const { el, ws } = await banner();
    button(el, label).click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirm.mock.calls[0][0]).toContain(question);
    expect(decisions(ws)).toEqual([]);
  });

  it.each([
    ["Garder la nouvelle carte", "keep"],
    ["Revenir à l'ancienne carte", "discard"],
  ])("« %s » confirmé : une seule décision « %s » pour ce robot", async (label, op) => {
    vi.stubGlobal("confirm", () => true);
    const { el, ws } = await banner();
    button(el, label).click();
    await settle(el);
    expect(decisions(ws)).toEqual([{ type: "dreame_control/map/temporary", entry_id: "e1", op }]);
  });

  it("décision refusée par le robot : erreur affichée dans le bandeau", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el } = await banner();
    const hass = (el as unknown as { hass: HomeAssistant }).hass;
    hass.callWS = (async () => Promise.reject({ message: "robot occupé" })) as HomeAssistant["callWS"];
    button(el, "Garder la nouvelle carte").click();
    await settle(el);
    expect(el.shadowRoot!.querySelector(".error")!.textContent).toContain("robot occupé");
    expect(button(el, "Garder la nouvelle carte").disabled).toBe(false);
  });
});

describe("maintenance : remise à zéro d'un consommable", () => {
  const section = () =>
    mount(
      "dc-maintenance-section",
      {
        "vacuum.robot": ent("vacuum.robot", "docked"),
        "sensor.robot_main_brush_left": ent("sensor.robot_main_brush_left", "12", { unit_of_measurement: "%", friendly_name: "Robot Brosse principale" }),
        "sensor.robot_filter_left": ent("sensor.robot_filter_left", "80", { unit_of_measurement: "%", friendly_name: "Robot Filtre" }),
      },
      {
        vacuum: { vacuum: "vacuum.robot" },
        sensor: { main_brush_left: "sensor.robot_main_brush_left", filter_left: "sensor.robot_filter_left" },
        button: { reset_main_brush: "button.robot_reset_main_brush", reset_filter: "button.robot_reset_filter" },
      },
    );
  const resetOf = (el: El, name: string) =>
    [...el.shadowRoot!.querySelectorAll(".item")].find((i) => i.textContent!.includes(name))!.querySelector<HTMLButtonElement>("button")!;

  it("refusée : aucun bouton pressé", async () => {
    const confirm = vi.fn((_text: string) => false);
    vi.stubGlobal("confirm", confirm);
    const { el, callService } = await section();
    resetOf(el, "Brosse principale").click();
    await settle(el);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirm.mock.calls[0][0]).toBe("Remettre « Brosse principale » à zéro après remplacement ?");
    expect(callService).not.toHaveBeenCalled();
  });

  it("confirmée : un seul button.press, sur le bouton de ce consommable", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, callService } = await section();
    resetOf(el, "Filtre").click();
    await settle(el);
    expect(callService.mock.calls).toEqual([["button", "press", { entity_id: "button.robot_reset_filter" }]]);
  });
});

describe("bandeau d'erreur : « Effacer »", () => {
  const banner = (clearState = "unknown") =>
    mount(
      "dc-error-banner",
      {
        "vacuum.robot": ent("vacuum.robot", "docked"),
        "sensor.robot_error": ent("sensor.robot_error", "brush_stuck", { value: 5, description: "Brosse coincée." }),
        "button.robot_clear_warning": ent("button.robot_clear_warning", clearState),
      },
      {
        vacuum: { vacuum: "vacuum.robot" },
        sensor: { error: "sensor.robot_error" },
        button: { clear_warning: "button.robot_clear_warning" },
      },
    );
  const open = async (el: El) => {
    el.shadowRoot!.querySelector<HTMLButtonElement>("button.head")!.click();
    await settle(el);
  };

  it("un clic : un seul button.press sur « clear_warning » (pas de confirmation demandée)", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, callService } = await banner();
    await open(el);
    button(el, "Effacer").click();
    await settle(el);
    expect(confirm).not.toHaveBeenCalled();
    expect(callService.mock.calls).toEqual([["button", "press", { entity_id: "button.robot_clear_warning" }]]);
  });

  it("bouton indisponible : « Effacer » n'est pas proposé", async () => {
    const { el, callService } = await banner("unavailable");
    await open(el);
    expect(button(el, "Effacer")).toBeUndefined();
    expect(callService).not.toHaveBeenCalled();
  });
});
