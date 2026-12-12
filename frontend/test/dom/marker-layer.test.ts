// @vitest-environment happy-dom
// Étiquettes et marqueurs de la carte : pièce sélectionnée, numéro d'ordre, progression du
// nettoyage, pièces masquées, noms des zones ; base, routeur, cibles, robot, obstacles, et
// ce que la carte native dessine déjà elle-même.

import { render } from "lit";
import { describe, expect, it, vi } from "vitest";
import { renderLabels, renderMarkers, type LabelsCtx, type MarkersCtx } from "../../src/map/marker-layer";
import type { MapModel, Obstacle } from "../../src/map/model";

const room = (id: number, name: string, order: number, hidden = false) => ({ id, name, order, hidden, x: id * 1000, y: 0 });
const OBSTACLE = { key: "o1", x: 50, y: 60, type: 3, hasPicture: true } as Obstacle;
const model = {
  rooms: [room(1, "Cuisine", 2), room(2, "Salon", 1), room(3, "Cave", 3, true)],
  charger: { x: 10, y: 20 },
  router: { x: 30, y: 40 },
  wifi: false,
  activePoints: [[70, 80]],
  obstacles: [OBSTACLE],
} as unknown as MapModel;
const project = (x: number, y: number): [number, number] => [x / 10, y / 10];

const mount = (tpl: unknown) => {
  const el = document.createElement("div");
  render(tpl, el);
  return el;
};
const labels = (ctx: Partial<LabelsCtx> = {}) =>
  mount(renderLabels({ model, project, iconBelow: 0, selected: new Set(), showOrder: false, zones: [], ...ctx }));
const markers = (ctx: Partial<MarkersCtx> = {}) =>
  mount(
    renderMarkers({
      model,
      project,
      native: false,
      hideRobot: false,
      pose: { x: 0, y: 0, angle: 0 },
      robotTransform: () => "translate(1px, 2px) rotate(3deg)",
      obstacleLabel: () => "Chaussure",
      onObstacle: vi.fn(),
      ...ctx,
    }),
  );
const text = (el: Element) => [...el.querySelectorAll(".label")].map((l) => l.textContent!.trim());

describe("renderLabels", () => {
  it("pièces visibles à leur centre ; sélectionnée mise en avant ; pièce masquée absente", () => {
    const el = labels({ selected: new Set([2]) });
    expect(text(el)).toEqual(["Cuisine", "Salon"]);
    const [cuisine, salon] = el.querySelectorAll<HTMLElement>(".label");
    expect(cuisine.getAttribute("style")).toBe("transform:translate(100px, 0px) translate(-50%, -50%)");
    expect(salon.classList.contains("selected")).toBe(true);
    expect(cuisine.classList.contains("selected")).toBe(false);
  });

  it("ordre de nettoyage : celui du robot, ou celui en cours de choix (0 : pas de numéro)", () => {
    expect([...labels({ showOrder: true }).querySelectorAll(".order")].map((o) => o.textContent)).toEqual(["2", "1"]);
    expect([...labels({ orderOverride: new Map([[1, 1]]) }).querySelectorAll(".order")].map((o) => o.textContent)).toEqual(["1"]);
    expect(labels().querySelector(".order")).toBeNull();
  });

  it("pendant un nettoyage : ✓ terminée, point en cours, hors tâche atténuée", () => {
    const el = labels({ roomStates: new Map([[1, "done"]]) });
    const [cuisine, salon] = el.querySelectorAll(".label");
    expect(cuisine.classList.contains("done")).toBe(true);
    expect(cuisine.querySelector(".done-mark")?.textContent).toBe("✓");
    expect(salon.classList.contains("out")).toBe(true);
    expect(labels({ roomStates: new Map([[2, "current"]]) }).querySelector(".current .pulse")).not.toBeNull();
  });

  it("carte native : étiquette sous l'icône de la pièce ; vue inclinée : point projeté", () => {
    expect(labels({ iconBelow: 14 }).querySelector(".label")!.getAttribute("style")).toContain("translate(100px, 14px)");
    const tilt = new DOMMatrix().translate(5, 7);
    expect(labels({ tilt }).querySelector(".label")!.getAttribute("style")).toContain("translate(105px, 7px)");
  });

  it("zones de nettoyage : seulement celles dont le nom est affiché", () => {
    const zones = [
      { id: "a", name: "Table", x: 500, y: 500, show_name: true },
      { id: "b", name: "Lit", x: 0, y: 0, show_name: false },
    ] as never;
    const el = labels({ zones });
    expect([...el.querySelectorAll(".zone-name")].map((z) => z.textContent)).toEqual(["Table"]);
    expect(el.querySelector(".zone-name")!.getAttribute("style")).toContain("translate(50px, 50px)");
  });
});

describe("renderMarkers", () => {
  it("base, cibles, robot et obstacle (nommé) ; pas de routeur hors carte Wi-Fi", () => {
    const el = markers();
    expect(el.querySelector(".charger")!.getAttribute("style")).toBe("transform:translate(1px, 2px)");
    expect(el.querySelectorAll(".charger")).toHaveLength(1);
    expect(el.querySelector(".target")!.getAttribute("style")).toBe("transform:translate(7px, 8px)");
    expect(el.querySelector(".robot")!.getAttribute("style")).toBe("transform:translate(1px, 2px) rotate(3deg)");
    const obstacle = el.querySelector<HTMLButtonElement>(".obstacle")!;
    expect(obstacle.getAttribute("aria-label")).toBe("Chaussure");
    expect(obstacle.classList.contains("photo")).toBe(true);
    expect(obstacle.getAttribute("style")).toBe("transform:translate(5px, 6px) translate(-50%, -50%)");
  });

  it("toucher un obstacle : signalé ; l'appui ne descend pas jusqu'à la carte", () => {
    const onObstacle = vi.fn();
    const el = markers({ onObstacle });
    const obstacle = el.querySelector<HTMLButtonElement>(".obstacle")!;
    const down = new Event("pointerdown", { bubbles: true });
    const reached = vi.fn();
    el.addEventListener("pointerdown", reached);
    obstacle.dispatchEvent(down);
    expect(reached).not.toHaveBeenCalled();
    obstacle.click();
    expect(onObstacle).toHaveBeenCalledWith(OBSTACLE);
  });

  it("carte Wi-Fi : routeur à la position indiquée", () => {
    const el = markers({ model: { ...model, wifi: true } as MapModel });
    expect(el.querySelectorAll(".charger")).toHaveLength(2);
    // Routeur avant la base (ordre d'empilement).
    expect([...el.querySelectorAll(".charger")].map((m) => m.getAttribute("style"))).toEqual(["transform:translate(3px, 4px)", "transform:translate(1px, 2px)"]);
  });

  it("carte native : base (et routeur) sur l'image ; robot masqué si l'image le dessine ; sans position, pas de robot", () => {
    const native = markers({ native: true, model: { ...model, wifi: true } as MapModel });
    expect(native.querySelector(".charger")).toBeNull();
    expect(native.querySelector(".robot")).not.toBeNull();
    expect(markers({ native: true, hideRobot: true }).querySelector(".robot")).toBeNull();
    expect(markers({ pose: undefined }).querySelector(".robot")).toBeNull();
  });
});
