// @vitest-environment happy-dom
// Fenêtre d'un obstacle touché sur la carte : photo (ou « pas de photo »), « Ignorer » envoyé au
// robot puis fenêtre fermée, erreur gardée dans la fenêtre, Échap, nouvelle ouverture remise à zéro.

import { html } from "lit";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import type { HomeAssistant } from "../../src/ha-types";
import { ViewBase } from "../../src/views/view-base";
import { mapLayerStyles } from "../../src/views/map-layer-styles";
import { MapModel, type Obstacle, type RawMap } from "../../src/map/model";
import { settle } from "./helpers";

class ObstacleView extends ViewBase {
  static styles = [mapLayerStyles];
  render() {
    return html`<div class="map">${this._renderMapLayer(false)}</div>`;
  }
}
customElements.define("dc-obstacle-test-view", ObstacleView);

const OBSTACLE: Obstacle = { key: "o1", x: 1200, y: -300, type: 1, hasPicture: true, ignoreStatus: 0 } as Obstacle;

const mount = async (callService: (...args: unknown[]) => Promise<unknown>) => {
  const view = document.createElement("dc-obstacle-test-view") as ObstacleView;
  view.hass = {
    language: "fr",
    locale: { language: "fr" },
    user: { is_admin: true },
    states: {
      "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: {} },
      "camera.robot_map": { entity_id: "camera.robot_map", state: "idle", attributes: { access_token: "tok" } },
    },
    themes: { darkMode: true },
    connection: { subscribeMessage: async () => async () => undefined, addEventListener: () => undefined, removeEventListener: () => undefined },
    callWS: async () => null,
    callService,
  } as unknown as HomeAssistant;
  view.device = {
    entry_id: "e1",
    name: "Robot",
    capabilities: { ai_detection: true },
    entities: { vacuum: { vacuum: "vacuum.robot" }, camera: { map_map: "camera.robot_map" } },
  } as never;
  document.body.append(view);
  await view.updateComplete;
  (view as unknown as { _model?: MapModel })._model = new MapModel(
    { size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null], data: { "1": [0, 0, 100] }, map_id: 3, segments: [] } as unknown as RawMap,
    {},
  );
  await settle(view);
  return view;
};
const root = (view: ObstacleView) => view.shadowRoot!;
const tap = async (view: ObstacleView, o: Obstacle = OBSTACLE) => {
  root(view).querySelector("dc-map-view")!.dispatchEvent(new CustomEvent("obstacle-tap", { detail: o, bubbles: true, composed: true }));
  await settle(view);
};
const popup = (view: ObstacleView) => root(view).querySelector<HTMLElement>(".popup");
const ignoreButton = (view: ObstacleView) => root(view).querySelector<HTMLButtonElement>(".popup .obstacle-ignore")!;

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("fenêtre d'un obstacle", () => {
  it("photo par la caméra de carte ; photo introuvable : « pas de photo » ; rouverte : photo retentée", async () => {
    const view = await mount(async () => undefined);
    await tap(view);
    expect(popup(view)!.getAttribute("role")).toBe("dialog");
    const img = root(view).querySelector<HTMLImageElement>(".popup img")!;
    expect(img.getAttribute("src")).toBe("/api/dreame_control/camera_map_obstacle_proxy/camera.robot_map?token=tok&index=o1");
    img.dispatchEvent(new Event("error"));
    await settle(view);
    expect(root(view).querySelector(".popup img")).toBeNull();
    expect(popup(view)!.textContent).toContain("Pas de photo pour cet obstacle.");
    await tap(view);
    expect(root(view).querySelector(".popup img")).not.toBeNull();
  });

  it("« Ignorer » : envoyé au robot, puis fenêtre fermée", async () => {
    const callService = vi.fn(async () => undefined);
    const view = await mount(callService);
    await tap(view);
    expect(ignoreButton(view).textContent!.trim()).toBe("Ignorer cet obstacle");
    ignoreButton(view).click();
    await settle(view);
    expect(callService).toHaveBeenCalledWith("dreame_control", "vacuum_set_obstacle_ignore", {
      entity_id: "vacuum.robot",
      x: 1200,
      y: -300,
      obstacle_ignored: true,
    });
    expect(popup(view)).toBeNull();
  });

  it("refus du robot : erreur dans la fenêtre, qui reste ouverte ; rouverte : erreur effacée", async () => {
    const view = await mount(async () => Promise.reject({ message: "robot occupé" }));
    await tap(view);
    ignoreButton(view).click();
    await settle(view);
    expect(popup(view)).not.toBeNull();
    expect(root(view).querySelector(".popup .chip.error")!.textContent).toContain("robot occupé");
    expect(ignoreButton(view).disabled).toBe(false);
    await tap(view);
    expect(root(view).querySelector(".popup .chip.error")).toBeNull();
  });

  it("Échap ferme ; obstacle d'une carte d'aperçu : ni photo ni « Ignorer »", async () => {
    const view = await mount(async () => undefined);
    await tap(view);
    popup(view)!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await settle(view);
    expect(popup(view)).toBeNull();
    // Déjà ignoré : « Ne plus l'ignorer ».
    await tap(view, { ...OBSTACLE, ignoreStatus: 1 } as Obstacle);
    expect(ignoreButton(view).textContent!.trim()).toBe("Ne plus l'ignorer");
  });
});
