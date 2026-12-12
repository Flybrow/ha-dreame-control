// @vitest-environment happy-dom
// Gestes de la carte (<dc-map-view>), figés avant refactorisation : toucher, appui long,
// déplacement, pincement, verrou, mode coopératif, molette, formes (déplacer, toucher).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { MapModel, type RawMap } from "../../src/map/model";
import type { Shape } from "../../src/map/shapes";

interface View extends HTMLElement {
  model?: MapModel;
  shapes: Shape[];
  locked: boolean;
  cooperative: boolean;
  updateComplete: Promise<boolean>;
  _scale: number;
  _tx: number;
  _ty: number;
  _fit: number;
  _hint?: string;
  _onPointerDown(ev: unknown): void;
  _onPointerMove(ev: unknown): void;
  _onPointerUp(ev: unknown): void;
  _onWheel(ev: unknown): void;
  _onShapeDown(ev: unknown, shape: Shape, mode: "move" | 0 | 1): void;
  _onShapeMove(ev: unknown): void;
  _onShapeUp(ev: unknown): void;
}

const raw = { size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null], data: { "1": [0, 0, 100] }, map_id: 1, segments: [] } as unknown as RawMap;

const pointer = (id: number, x: number, y: number, extra: Record<string, unknown> = {}) => ({
  pointerId: id,
  pointerType: "touch",
  button: 0,
  clientX: x,
  clientY: y,
  type: "pointermove",
  currentTarget: { setPointerCapture: () => undefined },
  stopPropagation: () => undefined,
  preventDefault: () => undefined,
  ...extra,
});

const mount = async () => {
  const view = document.createElement("dc-map-view") as unknown as View;
  view.model = new MapModel(raw, {});
  document.body.append(view);
  await view.updateComplete;
  const events: Array<[string, unknown]> = [];
  for (const name of ["map-tap", "map-hold", "shape-tap", "shape-change"]) view.addEventListener(name, (e) => events.push([name, (e as CustomEvent).detail]));
  return { view, events };
};

beforeAll(async () => {
  await import("../../src/map/map-view");
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("carte : toucher et appui long", () => {
  it("toucher bref (à quelques px près) : un map-tap ; la vue suit le doigt, sans zoom", async () => {
    const { view, events } = await mount();
    const before = [view._tx, view._ty, view._scale];
    view._onPointerDown(pointer(1, 10, 10));
    view._onPointerMove(pointer(1, 13, 12));
    view._onPointerUp(pointer(1, 13, 12, { type: "pointerup" }));
    expect(events.map((e) => e[0])).toEqual(["map-tap"]);
    expect(events[0][1]).toMatchObject({ room: expect.any(Number), mm: [expect.any(Number), expect.any(Number)] });
    expect([view._tx - before[0], view._ty - before[1], view._scale]).toEqual([3, 2, before[2]]);
  });

  it("appui long : map-hold (avec la position à l'écran), puis pas de map-tap au relâchement", async () => {
    vi.useFakeTimers();
    const { view, events } = await mount();
    view._onPointerDown(pointer(1, 20, 30));
    vi.advanceTimersByTime(600);
    view._onPointerUp(pointer(1, 20, 30, { type: "pointerup" }));
    expect(events.map((e) => e[0])).toEqual(["map-hold"]);
    expect(events[0][1]).toMatchObject({ x: 20, y: 30 });
  });

  it("défilement de la page (pointercancel) : pas un toucher", async () => {
    const { view, events } = await mount();
    view._onPointerDown(pointer(1, 10, 10));
    view._onPointerUp(pointer(1, 10, 10, { type: "pointercancel" }));
    expect(events).toEqual([]);
  });
});

describe("carte : déplacement et zoom", () => {
  it("un doigt qui glisse déplace la vue (et n'est plus un toucher)", async () => {
    const { view, events } = await mount();
    const [tx, ty] = [view._tx, view._ty];
    view._onPointerDown(pointer(1, 10, 10));
    view._onPointerMove(pointer(1, 40, 25));
    view._onPointerMove(pointer(1, 50, 35));
    view._onPointerUp(pointer(1, 50, 35, { type: "pointerup" }));
    expect([view._tx - tx, view._ty - ty]).toEqual([40, 25]);
    expect(events).toEqual([]);
  });

  it("deux doigts qui s'écartent : zoom autour de leur milieu, qui suit les doigts", async () => {
    const { view } = await mount();
    const scale = view._scale;
    view._onPointerDown(pointer(1, 100, 100));
    view._onPointerDown(pointer(2, 200, 100));
    view._onPointerMove(pointer(2, 300, 100));
    expect(view._scale / scale).toBeCloseTo(2, 5);
    view._onPointerUp(pointer(2, 300, 100, { type: "pointerup" }));
    view._onPointerUp(pointer(1, 100, 100, { type: "pointerup" }));
  });

  it("zoom borné par rapport à la carte entière", async () => {
    const { view } = await mount();
    view._onPointerDown(pointer(1, 100, 100));
    view._onPointerDown(pointer(2, 101, 100));
    view._onPointerMove(pointer(2, 5000, 100));
    expect(view._scale / view._fit).toBeCloseTo(14, 5);
    view._onPointerMove(pointer(2, 100.0001, 100));
    expect(view._scale / view._fit).toBeCloseTo(0.6, 5);
  });

  it("verrouillée : le glissement ne déplace rien, un toucher reste un toucher", async () => {
    const { view, events } = await mount();
    view.locked = true;
    const [tx, ty] = [view._tx, view._ty];
    view._onPointerDown(pointer(1, 10, 10));
    view._onPointerMove(pointer(1, 60, 60));
    view._onPointerUp(pointer(1, 60, 60, { type: "pointerup" }));
    expect([view._tx, view._ty]).toEqual([tx, ty]);
    view._onPointerDown(pointer(2, 10, 10));
    view._onPointerUp(pointer(2, 10, 10, { type: "pointerup" }));
    expect(events.map((e) => e[0])).toEqual(["map-tap"]);
  });

  it("mode coopératif : un doigt fait défiler la page (indication), la souris déplace la carte", async () => {
    const { view } = await mount();
    view.cooperative = true;
    const [tx, ty] = [view._tx, view._ty];
    view._onPointerDown(pointer(1, 10, 10));
    view._onPointerMove(pointer(1, 60, 60));
    view._onPointerUp(pointer(1, 60, 60, { type: "pointerup" }));
    expect([view._tx, view._ty]).toEqual([tx, ty]);
    expect(view._hint).toBeTruthy();
    view._onPointerDown(pointer(2, 10, 10, { pointerType: "mouse" }));
    view._onPointerMove(pointer(2, 30, 10, { pointerType: "mouse" }));
    expect(view._tx - tx).toBe(20);
  });

  it("molette : zoome ; en mode coopératif seulement avec Ctrl ; rien si verrouillée", async () => {
    const { view } = await mount();
    const wheel = (extra: Record<string, unknown> = {}) => ({ deltaY: -200, ctrlKey: false, clientX: 50, clientY: 50, preventDefault: () => undefined, ...extra });
    let scale = view._scale;
    view._onWheel(wheel());
    expect(view._scale).toBeGreaterThan(scale);
    view.cooperative = true;
    scale = view._scale;
    view._onWheel(wheel());
    expect(view._scale).toBe(scale);
    expect(view._hint).toBeTruthy();
    view._onWheel(wheel({ ctrlKey: true }));
    expect(view._scale).toBeGreaterThan(scale);
    view.locked = true;
    scale = view._scale;
    view._onWheel(wheel({ ctrlKey: true }));
    expect(view._scale).toBe(scale);
  });
});

describe("carte : formes", () => {
  const zone: Shape = { id: "z", kind: "rect", style: "no-go", points: [0, 0, 1000, 1000] };

  it("glisser une forme : shape-change avec la forme déplacée", async () => {
    const { view, events } = await mount();
    view.shapes = [zone];
    view._onShapeDown(pointer(1, 10, 10), zone, "move");
    view._onShapeMove(pointer(1, 40, 10));
    view._onShapeUp(pointer(1, 40, 10, { type: "pointerup" }));
    expect(events.map((e) => e[0])).toEqual(["shape-change"]);
    const moved = events[0][1] as Shape;
    expect(moved.id).toBe("z");
    expect(moved.points).not.toEqual(zone.points);
    // Déplacée de la même quantité en x0 et x1 (translation, pas redimensionnement).
    expect(moved.points[2] - moved.points[0]).toBeCloseTo(1000, 5);
  });

  it("toucher une forme sans bouger : shape-tap ; interrompu : rien", async () => {
    const { view, events } = await mount();
    view.shapes = [zone];
    view._onShapeDown(pointer(1, 10, 10), zone, "move");
    view._onShapeMove(pointer(1, 13, 11));
    view._onShapeUp(pointer(1, 13, 11, { type: "pointerup" }));
    view._onShapeDown(pointer(2, 10, 10), zone, "move");
    view._onShapeMove(pointer(2, 80, 80));
    view._onShapeUp(pointer(2, 80, 80, { type: "pointercancel" }));
    expect(events.map((e) => e[0])).toEqual(["shape-tap"]);
  });
});
