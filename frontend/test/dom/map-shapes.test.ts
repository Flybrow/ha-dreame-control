// @vitest-environment happy-dom
// Formes sur la carte (DOM) : toucher une zone sans la déplacer, cadre de l'image de fond,
// glisser une forme au doigt sur une page qui défile (téléphone).

import { afterEach, describe, expect, it, vi } from "vitest";
import "../../src/map/map-view";
import type { DcMapView, ShapeTapDetail } from "../../src/map/map-view";
import { MapModel, type RawMap } from "../../src/map/model";
import { readPalette } from "../../src/map/palette";
import type { Shape } from "../../src/map/shapes";

const raw = {
  size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
  data: { "1": [0, 0, 100] },
  map_id: 1,
  segments: [],
} as unknown as RawMap;

const mount = async (shapes: Shape[]) => {
  const view = document.createElement("dc-map-view") as DcMapView;
  view.model = new MapModel(raw, {});
  view.palette = readPalette(document.body, false);
  view.shapes = shapes;
  document.body.append(view);
  await view.updateComplete;
  return view;
};

const pointer = (type: string, x: number, y: number, pointerType = "touch", button = 0) =>
  new PointerEvent(type, { bubbles: true, composed: true, pointerId: 1, clientX: x, clientY: y, pointerType, button });

afterEach(() => {
  document.body.innerHTML = "";
});

describe("formes sur la carte", () => {
  const zone: Shape = { id: "z", kind: "rect", style: "zone", points: [1000, 1000, 2000, 2000] };

  it("zone touchée sans être déplacée : « shape-tap » (pas de modification)", async () => {
    const view = await mount([zone]);
    const changed = vi.fn();
    const tapped = vi.fn();
    view.addEventListener("shape-change", changed);
    view.addEventListener("shape-tap", (e) => tapped((e as CustomEvent<ShapeTapDetail>).detail));
    const body = view.shadowRoot!.querySelector("polygon.body")!;
    (body as Element & { setPointerCapture?: () => void }).setPointerCapture = () => undefined;
    body.dispatchEvent(pointer("pointerdown", 100, 100));
    body.dispatchEvent(pointer("pointerup", 102, 101));
    expect(changed).not.toHaveBeenCalled();
    expect(tapped).toHaveBeenCalledTimes(1);
    expect(tapped.mock.calls[0][0].shape).toBe(zone);
  });

  it("zone glissée : modifiée, pas touchée", async () => {
    const view = await mount([zone]);
    const changed = vi.fn();
    const tapped = vi.fn();
    view.addEventListener("shape-change", changed);
    view.addEventListener("shape-tap", tapped);
    const body = view.shadowRoot!.querySelector("polygon.body")!;
    (body as Element & { setPointerCapture?: () => void }).setPointerCapture = () => undefined;
    body.dispatchEvent(pointer("pointerdown", 100, 100));
    body.dispatchEvent(pointer("pointermove", 140, 100));
    body.dispatchEvent(pointer("pointerup", 140, 100));
    expect(changed).toHaveBeenCalledTimes(1);
    expect(tapped).not.toHaveBeenCalled();
  });

  it("petit glisser (5 px à la souris) : la forme est déplacée, pas « touchée »", async () => {
    const view = await mount([zone]);
    const changed = vi.fn();
    const tapped = vi.fn();
    view.addEventListener("shape-change", changed);
    view.addEventListener("shape-tap", tapped);
    const body = view.shadowRoot!.querySelector("polygon.body")!;
    (body as Element & { setPointerCapture?: () => void }).setPointerCapture = () => undefined;
    body.dispatchEvent(pointer("pointerdown", 100, 100, "mouse"));
    body.dispatchEvent(pointer("pointermove", 105, 100, "mouse"));
    body.dispatchEvent(pointer("pointerup", 105, 100, "mouse"));
    expect(changed).toHaveBeenCalledTimes(1);
    expect(tapped).not.toHaveBeenCalled();
  });

  it("au doigt, un tremblement (3 px) reste un toucher : la forme ne bouge pas", async () => {
    const view = await mount([zone]);
    const changed = vi.fn();
    const tapped = vi.fn();
    view.addEventListener("shape-change", changed);
    view.addEventListener("shape-tap", tapped);
    const body = view.shadowRoot!.querySelector("polygon.body")!;
    (body as Element & { setPointerCapture?: () => void }).setPointerCapture = () => undefined;
    body.dispatchEvent(pointer("pointerdown", 100, 100));
    body.dispatchEvent(pointer("pointermove", 103, 100));
    body.dispatchEvent(pointer("pointerup", 103, 100));
    expect(changed).not.toHaveBeenCalled();
    expect(tapped).toHaveBeenCalledTimes(1);
  });

  it("clic droit ou appui long sur une zone : ni toucher ni modification", async () => {
    const view = await mount([zone]);
    const tapped = vi.fn();
    const changed = vi.fn();
    view.addEventListener("shape-tap", tapped);
    view.addEventListener("shape-change", changed);
    const body = view.shadowRoot!.querySelector("polygon.body")!;
    (body as Element & { setPointerCapture?: () => void }).setPointerCapture = () => undefined;
    body.dispatchEvent(pointer("pointerdown", 100, 100, "mouse", 2));
    body.dispatchEvent(pointer("pointerup", 100, 100, "mouse", 2));
    vi.useFakeTimers();
    try {
      body.dispatchEvent(pointer("pointerdown", 100, 100));
      vi.advanceTimersByTime(700);
      body.dispatchEvent(pointer("pointerup", 100, 100));
    } finally {
      vi.useRealTimers();
    }
    expect(tapped).not.toHaveBeenCalled();
    expect(changed).not.toHaveBeenCalled();
  });

  it("cadre de l'image de fond : intérieur laissé aux gestes de la carte, poignée centrale, pas de bouton supprimer", async () => {
    const frame: Shape = { id: "background", kind: "rect", style: "background", points: [0, 0, 5000, 5000] };
    const view = await mount([frame]);
    const root = view.shadowRoot!;
    expect(root.querySelector("polygon.body")).toBeNull();
    expect(root.querySelector("polygon.frame")).not.toBeNull();
    expect(root.querySelector(".move-handle")).not.toBeNull();
    expect(root.querySelectorAll(".handle")).toHaveLength(2);
    expect(root.querySelector(".delete")).toBeNull();
    // Un appui dans le cadre arrive jusqu'à la carte (zoom, déplacement au doigt).
    const reached = vi.fn();
    root.querySelector(".viewport")!.addEventListener("pointerdown", reached);
    root.querySelector("polygon.frame")!.dispatchEvent(pointer("pointerdown", 50, 50));
    expect(reached).toHaveBeenCalled();
  });
});

describe("formes au doigt sur une page qui défile (téléphone)", () => {
  const zone: Shape = { id: "z", kind: "rect", style: "zone", points: [1000, 1000, 2000, 2000] };
  // Un doigt : sans forme tenue, la page défile ; forme tenue, le navigateur ne doit pas défiler
  // (sinon il annule le geste par pointercancel et la forme revient à sa place).
  const touch = (type: string, target: Element) => {
    const ev = new Event(type, { bubbles: true, cancelable: true, composed: true });
    Object.defineProperty(ev, "touches", { value: [{ target, clientX: 100, clientY: 100 }] });
    return ev;
  };
  const coop = async () => {
    const view = await mount([zone]);
    view.cooperative = true;
    await view.updateComplete;
    const body = view.shadowRoot!.querySelector("polygon.body")!;
    (body as Element & { setPointerCapture?: () => void }).setPointerCapture = () => undefined;
    return { view, body, viewport: view.shadowRoot!.querySelector(".viewport")! };
  };

  it("forme tenue : le glissé ne fait pas défiler la page, l'appui reste possible (appui long, menu)", async () => {
    const { body } = await coop();
    body.dispatchEvent(pointer("pointerdown", 100, 100));
    const start = touch("touchstart", body);
    body.dispatchEvent(start);
    body.dispatchEvent(pointer("pointermove", 140, 100));
    const move = touch("touchmove", body);
    body.dispatchEvent(move);
    expect(start.defaultPrevented).toBe(false);
    expect(move.defaultPrevented).toBe(true);
  });

  it("un doigt hors des formes : la page défile toujours", async () => {
    const { viewport } = await coop();
    viewport.dispatchEvent(pointer("pointerdown", 10, 10));
    const move = touch("touchmove", viewport);
    viewport.dispatchEvent(move);
    expect(move.defaultPrevented).toBe(false);
  });

  it("forme tenue à la souris, doigt sur la carte ailleurs : la page défile toujours", async () => {
    const { body, viewport } = await coop();
    body.dispatchEvent(pointer("pointerdown", 100, 100, "mouse"));
    const move = touch("touchmove", viewport);
    viewport.dispatchEvent(move);
    expect(move.defaultPrevented).toBe(false);
  });

  for (const end of ["pointerup", "pointercancel"]) {
    it(`forme lâchée (${end}) : la page défile de nouveau`, async () => {
      const { body, viewport } = await coop();
      body.dispatchEvent(pointer("pointerdown", 100, 100));
      body.dispatchEvent(pointer(end, 100, 100));
      viewport.dispatchEvent(pointer("pointerdown", 10, 10));
      const move = touch("touchmove", viewport);
      viewport.dispatchEvent(move);
      expect(move.defaultPrevented).toBe(false);
    });
  }

  it("carte retirée pendant un glissé : rien ne reste bloqué", async () => {
    const { view, body } = await coop();
    body.dispatchEvent(pointer("pointerdown", 100, 100));
    view.remove();
    document.body.append(view);
    await view.updateComplete;
    // Un doigt posé ensuite sur la forme sans la tenir (le glissé interrompu ne compte plus).
    const shape = view.shadowRoot!.querySelector("polygon.body")!;
    const move = touch("touchmove", shape);
    shape.dispatchEvent(move);
    expect(move.defaultPrevented).toBe(false);
  });
});
