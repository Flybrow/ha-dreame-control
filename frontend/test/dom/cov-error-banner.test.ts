// @vitest-environment happy-dom
// Bandeau d'erreur : titre et description (préfixe répété retiré), avertissement ou erreur,
// illustration de la solution (réponse périmée ignorée, échec sans image), actions selon
// l'état du robot (« Reprendre » seulement pour une tâche interrompue, « Base » hors base).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { DeviceInfo } from "../../src/api";
import type { HassEntity, HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/error-banner";
import { buttonText, entity, FR, fakeDevice, fakeHass, fr } from "./fake-hass";
import { settle } from "./helpers";

type El = HTMLElement & { hass?: HomeAssistant; device?: DeviceInfo; updateComplete: Promise<boolean> };

const ENTITIES = {
  vacuum: { vacuum: "vacuum.robot" },
  sensor: { error: "sensor.robot_error" },
  binary_sensor: { problem: "binary_sensor.robot_problem" },
};

const error = (state: string, attrs: Record<string, unknown> = {}) => entity("sensor.robot_error", state, { value: 5, ...attrs });

const mount = async (states: HassEntity[], opts: { ws?: Record<string, unknown>; entities?: Record<string, Record<string, string>>; callService?: (...a: unknown[]) => Promise<unknown> } = {}) => {
  const fake = fakeHass({ states, ws: opts.ws, callService: opts.callService });
  const el = document.createElement("dc-error-banner") as El;
  Object.assign(el, { hass: fake.hass, device: fakeDevice(opts.entities ?? ENTITIES) });
  document.body.append(el);
  await settle(el);
  return { el, ...fake };
};
const root = (el: El) => el.shadowRoot!;
const open = async (el: El) => {
  root(el).querySelector<HTMLButtonElement>("button.head")!.click();
  await settle(el);
};
/** Remplace les états de HA (nouvel objet, comme HA). */
const setStates = async (el: El, states: HassEntity[]) => {
  el.hass = { ...el.hass!, states: Object.fromEntries(states.map((s) => [s.entity_id, s])) } as HomeAssistant;
  await settle(el);
};

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("bandeau d'erreur : contenu", () => {
  it("pas d'erreur (« no_error », indisponible) : rien d'affiché", async () => {
    const { el, callWS } = await mount([error("no_error")]);
    expect(root(el).querySelector(".banner")).toBeNull();
    await setStates(el, [error("unavailable")]);
    expect(root(el).querySelector(".banner")).toBeNull();
    expect(callWS).not.toHaveBeenCalled();
  });

  it("sans formatEntityState : titre = état brut ; description sans le titre répété ; image de la solution", async () => {
    const { el, callWS } = await mount([error("brush_stuck", { description: "brush_stuck. : Retirez la brosse." })], {
      ws: { "dreame_control/error": { code: 5, name: "brush", image: "QUJD" } },
    });
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/error", entry_id: "e1" });
    expect(root(el).querySelector(".title")!.textContent).toBe("brush_stuck");
    expect(root(el).querySelector(".body")).toBeNull();
    await open(el);
    expect(root(el).querySelector("button.head")!.getAttribute("aria-expanded")).toBe("true");
    expect(root(el).querySelector(".body p")!.textContent).toBe("Retirez la brosse.");
    expect(root(el).querySelector(".body img")!.getAttribute("src")).toBe("data:image/png;base64,QUJD");
  });

  it("avertissement (problème de type « warning ») : bandeau orange ; sans description ni image", async () => {
    const { el } = await mount([error("bin_full"), entity("binary_sensor.robot_problem", "on", { type: "warning" })], {
      ws: { "dreame_control/error": { code: 5, name: "bin", image: null } },
    });
    expect(root(el).querySelector(".banner")!.classList.contains("warning")).toBe(true);
    await open(el);
    expect(root(el).querySelector(".body p")).toBeNull();
    expect(root(el).querySelector(".body img")).toBeNull();
  });

  it("détails refusés par le serveur : pas d'image, le bandeau reste utilisable", async () => {
    const { el } = await mount([error("brush_stuck", { description: "Autre texte" })], {
      ws: {
        "dreame_control/error": () => {
          throw new Error("hors ligne");
        },
      },
    });
    expect(root(el).querySelector(".banner")!.classList.contains("error")).toBe(true);
    await open(el);
    expect(root(el).querySelector(".body p")!.textContent).toBe("Autre texte");
    expect(root(el).querySelector(".body img")).toBeNull();
  });

  it("réponse d'une erreur précédente arrivée en retard : ignorée (image de l'erreur en cours)", async () => {
    const pending: Array<(v: unknown) => void> = [];
    const { el, callWS } = await mount([error("brush_stuck", { value: 5 })], {
      ws: { "dreame_control/error": () => new Promise((r) => pending.push(r)) },
    });
    await setStates(el, [error("wheel_stuck", { value: 6 })]);
    expect(callWS).toHaveBeenCalledTimes(2);
    pending[1]({ code: 6, name: "wheel", image: "NEW" });
    await settle(el);
    pending[0]({ code: 5, name: "brush", image: "OLD" });
    await settle(el);
    await open(el);
    expect(root(el).querySelector(".body img")!.getAttribute("src")).toBe("data:image/png;base64,NEW");
  });

  it("erreur résolue puis nouvelle erreur : bandeau refermé, détails relus", async () => {
    const { el, callWS } = await mount([error("brush_stuck")], { ws: { "dreame_control/error": { code: 5, name: "b", image: null } } });
    await open(el);
    await setStates(el, [error("no_error")]);
    expect(root(el).querySelector(".banner")).toBeNull();
    await setStates(el, [error("brush_stuck")]);
    expect(root(el).querySelector("button.head")!.getAttribute("aria-expanded")).toBe("false");
    expect(root(el).querySelector(".body")).toBeNull();
    expect(callWS).toHaveBeenCalledTimes(2);
  });
});

describe("bandeau d'erreur : actions", () => {
  it("tâche interrompue (en pause) hors base : « Reprendre » relance, « Base » renvoie à la base", async () => {
    const { el, callService } = await mount([error("brush_stuck"), entity("vacuum.robot", "paused")]);
    await open(el);
    buttonText(root(el), fr("resume"))!.click();
    buttonText(root(el), fr("dock"))!.click();
    await settle(el);
    expect(callService.mock.calls).toEqual([
      ["vacuum", "start", { entity_id: "vacuum.robot" }],
      ["vacuum", "return_to_base", { entity_id: "vacuum.robot" }],
    ]);
  });

  it("robot à la base, rien d'interrompu : ni « Reprendre » ni « Base »", async () => {
    const { el } = await mount([error("brush_stuck"), entity("vacuum.robot", "docked")]);
    await open(el);
    expect(buttonText(root(el), fr("resume"))).toBeUndefined();
    expect(buttonText(root(el), fr("dock"))).toBeUndefined();
  });

  it("robot en erreur sans tâche lancée (started = false) : pas de « Reprendre », « Base » proposé", async () => {
    const { el } = await mount([error("brush_stuck"), entity("vacuum.robot", "error", { started: false })]);
    await open(el);
    expect(buttonText(root(el), fr("resume"))).toBeUndefined();
    expect(buttonText(root(el), fr("dock"))).toBeDefined();
  });

  it("service refusé par HA : erreur absorbée (pas de rejet non géré)", async () => {
    const callService = vi.fn(async () => {
      throw new Error("refus");
    });
    const { el } = await mount([error("brush_stuck"), entity("vacuum.robot", "paused")], { callService });
    await open(el);
    buttonText(root(el), fr("resume"))!.click();
    await settle(el);
    expect(callService).toHaveBeenCalledWith("vacuum", "start", { entity_id: "vacuum.robot" });
  });

  it("robot sans aspirateur connu : aucune action proposée", async () => {
    const { el } = await mount([error("brush_stuck")], { entities: { sensor: { error: "sensor.robot_error" } } });
    await open(el);
    expect(root(el).querySelectorAll(".actions button")).toHaveLength(0);
  });
});
