// @vitest-environment happy-dom
// Calque des formes : point visé, murs (segments), cadre de l'image de fond, nom des zones
// affiché, croix de suppression au clavier.

import { render } from "lit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderShapeLayer, type ShapeLayerHost } from "../../src/map/shape-layer";
import type { Shape } from "../../src/map/shapes";

/** Hôte factice : projection identité divisée par 10 (mm → px), gestes espionnés. */
const fakeHost = () => {
  const host = {
    project: (x: number, y: number) => [x / 10, y / 10] as [number, number],
    onDown: vi.fn(),
    onMove: vi.fn(),
    onUp: vi.fn(),
    onDelete: vi.fn(),
    deleteLabel: "Supprimer",
  } satisfies ShapeLayerHost;
  return host;
};

const mount = (shapes: Shape[], host = fakeHost()) => {
  const root = document.createElement("div");
  document.body.append(root);
  render(renderShapeLayer(shapes, host), root);
  return { root, host };
};

const down = () => new PointerEvent("pointerdown", { bubbles: true, composed: true, pointerId: 1 });

afterEach(() => {
  document.body.innerHTML = "";
});

describe("calque des formes", () => {
  it("point visé : cible au point projeté, saisie de toute la forme, ni poignée ni croix", () => {
    const point: Shape = { id: "p", kind: "point", style: "target", points: [500, 300, 500, 300] };
    const { root, host } = mount([point]);
    const g = root.querySelector("g.target")!;
    expect(g.getAttribute("transform")).toBe("translate(50 30)");
    expect(root.querySelectorAll("circle.handle")).toHaveLength(0);
    expect(root.querySelector("g.delete")).toBeNull();
    g.dispatchEvent(down());
    expect(host.onDown).toHaveBeenCalledWith(expect.any(PointerEvent), point, "move");
  });

  it("mur (segment) : ligne entre les deux points, croix au-dessus du milieu, poignées aux extrémités", () => {
    const wall: Shape = { id: "w", kind: "line", style: "wall", points: [0, 0, 1000, 200] };
    const { root, host } = mount([wall]);
    const line = root.querySelector("line.body.wall")!;
    expect([line.getAttribute("x1"), line.getAttribute("y1"), line.getAttribute("x2"), line.getAttribute("y2")]).toEqual(["0", "0", "100", "20"]);
    // Croix : milieu (50, 10), 22 px plus haut.
    expect(root.querySelector("g.delete")!.getAttribute("transform")).toBe("translate(50 -12)");
    line.dispatchEvent(down());
    expect(host.onDown).toHaveBeenLastCalledWith(expect.any(PointerEvent), wall, "move");
    const handles = root.querySelectorAll("circle.handle");
    expect(handles).toHaveLength(2);
    handles[1].dispatchEvent(down());
    expect(host.onDown).toHaveBeenLastCalledWith(expect.any(PointerEvent), wall, 1);
  });

  it("cadre de l'image de fond : intérieur sans geste, poignée centrale de déplacement, pas de croix", () => {
    const frame: Shape = { id: "bg", kind: "rect", style: "background", points: [0, 0, 2000, 1000] };
    const { root, host } = mount([frame]);
    const polygon = root.querySelector("polygon.frame.background")!;
    polygon.dispatchEvent(down());
    expect(host.onDown).not.toHaveBeenCalled();
    expect(root.querySelector("g.delete")).toBeNull();
    const move = root.querySelector("g.move-handle")!;
    expect(move.getAttribute("transform")).toBe("translate(100 50)");
    move.dispatchEvent(down());
    expect(host.onDown).toHaveBeenCalledWith(expect.any(PointerEvent), frame, "move");
    const handles = root.querySelectorAll("circle.handle");
    handles[0].dispatchEvent(down());
    expect(host.onDown).toHaveBeenLastCalledWith(expect.any(PointerEvent), frame, 0);
  });

  it("zone nommée : nom au centre seulement si l'œil est activé", () => {
    const named: Shape = { id: "z", kind: "rect", style: "cleaning-zone", points: [0, 0, 400, 200], label: "Canapé", meta: { show: 1 } };
    const hidden: Shape = { ...named, id: "z2", meta: { show: 0 } };
    const { root } = mount([named, hidden]);
    const labels = root.querySelectorAll("text.shape-label");
    expect(labels).toHaveLength(1);
    expect(labels[0].textContent).toBe("Canapé");
    expect([labels[0].getAttribute("x"), labels[0].getAttribute("y")]).toEqual(["20", "10"]);
  });

  it("croix de suppression : clic, Entrée, Espace, Suppr et Retour arrière suppriment ; autre touche non", () => {
    const zone: Shape = { id: "z", kind: "rect", style: "zone", points: [0, 0, 400, 400] };
    const { root, host } = mount([zone]);
    const del = root.querySelector("g.delete")!;
    expect(del.getAttribute("aria-label")).toBe("Supprimer");
    del.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(host.onDelete).toHaveBeenCalledTimes(1);
    for (const key of ["Enter", " ", "Delete", "Backspace"]) {
      const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      del.dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(true);
    }
    expect(host.onDelete).toHaveBeenCalledTimes(5);
    expect(host.onDelete).toHaveBeenLastCalledWith(expect.any(KeyboardEvent), zone);
    const other = new KeyboardEvent("keydown", { key: "a", bubbles: true, cancelable: true });
    del.dispatchEvent(other);
    expect(other.defaultPrevented).toBe(false);
    expect(host.onDelete).toHaveBeenCalledTimes(5);
  });

  it("appui sur la croix : ne commence pas un déplacement de la forme", () => {
    const zone: Shape = { id: "z", kind: "rect", style: "zone", points: [0, 0, 400, 400] };
    const { root } = mount([zone]);
    const seen = vi.fn();
    root.addEventListener("pointerdown", seen);
    root.querySelector("g.delete")!.dispatchEvent(down());
    expect(seen).not.toHaveBeenCalled();
  });

  it("déplacement et relâchement : écoutés une fois sur le calque", () => {
    const { root, host } = mount([]);
    const layer = root.querySelector("svg.shapes")!;
    layer.dispatchEvent(new PointerEvent("pointermove", { bubbles: true }));
    layer.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
    expect(host.onMove).toHaveBeenCalledTimes(1);
    expect(host.onUp).toHaveBeenCalledTimes(1);
  });
});
