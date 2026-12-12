// @vitest-environment happy-dom
// Carte <dc-map-view> : recentrage sur le robot et vue d'ensemble, point au centre, cadrage
// gardé (redimensionnement, panneau du bas, carte agrandie), vue 3D, robot animé et fin du
// tracé, carte native et son fondu, image de fond, zones masquées, obstacles, gestes rares
// (clic droit, trois doigts, appui long, deux doigts en mode coopératif), formes (poignées,
// suppression) et carte impossible à dessiner.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MapModel, resetCanvasBudget, type RawMap } from "../../src/map/model";
import type { NativeImage } from "../../src/map/native-image";
import { readPalette } from "../../src/map/palette";
import type { Shape } from "../../src/map/shapes";
import type { Background, CleaningZone } from "../../src/map/local-map";

/** Membres (dont privés) de la vue utilisés par les tests. */
interface View extends HTMLElement {
  model?: MapModel;
  palette?: ReturnType<typeof readPalette>;
  shapes: Shape[];
  locked: boolean;
  cooperative: boolean;
  tilted: boolean;
  preview: boolean;
  insetBottom: number;
  hideRestrictions: boolean;
  native: NativeImage | null;
  background: Background | null;
  cleaningZones: readonly CleaningZone[];
  obstacleName?: (type: number) => string;
  renderFailedLabel: string;
  hintWheel: string;
  updateComplete: Promise<boolean>;
  locate(): void;
  resetView(): void;
  centerMm(): [number, number];
  _scale: number;
  _tx: number;
  _ty: number;
  _fit: number;
  _gesture: boolean;
  _matrix(): DOMMatrix;
  _matrixFor(model?: MapModel): DOMMatrix;
  _project(m: DOMMatrix, x: number, y: number): [number, number];
  _projectWith(model: MapModel, m: DOMMatrix, x: number, y: number): [number, number];
  _onPointerDown(ev: unknown): void;
  _onPointerMove(ev: unknown): void;
  _onPointerUp(ev: unknown): void;
  _onWheel(ev: unknown): void;
  _onShapeDown(ev: unknown, shape: Shape, mode: "move" | 0 | 1): void;
  _onShapeMove(ev: unknown): void;
  _onShapeUp(ev: unknown): void;
  _touchHandler: { handleEvent(ev: unknown): void };
}

type Raw = Partial<RawMap> & Record<string, unknown>;

const baseRaw: Raw = {
  size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
  data: { "1": [0, 0, 100] },
  map_id: 1,
  segments: [[1, 2500, 2500]],
};

const mapOf = (extra: Raw = {}) => new MapModel({ ...baseRaw, ...extra } as RawMap, {});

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

const wheel = (extra: Record<string, unknown> = {}) => ({ deltaY: -200, ctrlKey: false, clientX: 50, clientY: 50, preventDefault: () => undefined, ...extra });

/** Taille de la vue (happy-dom n'a pas de mise en page). */
const setSize = (view: View, w: number, h: number) => {
  Object.defineProperty(view, "clientWidth", { configurable: true, get: () => w });
  Object.defineProperty(view, "clientHeight", { configurable: true, get: () => h });
};

/** Rappels des ResizeObserver créés (déclenchés à la main). */
let resizeCallbacks: Array<() => void> = [];

const mount = async (opts: { model?: MapModel; size?: [number, number]; palette?: boolean; props?: Partial<View> } = {}) => {
  const view = document.createElement("dc-map-view") as unknown as View;
  if (opts.size) setSize(view, ...opts.size);
  view.model = opts.model ?? mapOf();
  if (opts.palette !== false) view.palette = readPalette(document.body, false);
  Object.assign(view, opts.props ?? {});
  document.body.append(view);
  await view.updateComplete;
  const events: Array<[string, unknown]> = [];
  for (const name of ["map-tap", "map-hold", "shape-tap", "shape-change", "shape-delete", "obstacle-tap", "map-too-large"])
    view.addEventListener(name, (e) => events.push([name, (e as CustomEvent).detail]));
  return { view, events };
};

const shadow = (view: View) => view.shadowRoot!;

beforeAll(async () => {
  await import("../../src/map/map-view");
});

beforeEach(() => {
  resetCanvasBudget();
  resizeCallbacks = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(cb: () => void) {
        resizeCallbacks.push(cb);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("recentrage et vue d'ensemble", () => {
  const robotAt = mapOf({ robot_position: [1000, 4000, 0] });

  it("1er appui : robot au centre de la place libre, zoomé ; 2e appui : vue d'ensemble", async () => {
    const { view } = await mount({ model: robotAt, size: [400, 448] });
    const fit = view._fit;
    view.locate();
    expect(view._scale).toBeCloseTo(fit * 2.5, 6);
    const [x, y] = view._project(view._matrix(), 1000, 4000);
    expect(x).toBeCloseTo(200, 6);
    // Sous la bande réservée en haut (48 px) : (448 + 48) / 2.
    expect(y).toBeCloseTo(248, 6);
    view.locate();
    expect(view._scale).toBe(fit);
    expect([view._tx, view._ty]).toEqual([200, 248]);
  });

  it("sans position du robot : vue d'ensemble, même après un zoom", async () => {
    const { view } = await mount({ size: [400, 448] });
    view._onWheel(wheel());
    expect(view._scale).not.toBe(view._fit);
    view.locate();
    expect(view._scale).toBe(view._fit);
  });

  it("point au centre de la vue (nouvelle forme) : suit le déplacement de la carte", async () => {
    const { view } = await mount({ size: [400, 448] });
    const s = view._scale;
    // Centre de la carte à (200, 248) ; centre de la vue à (200, 224), 24 px plus haut.
    const [x, y] = view.centerMm();
    expect(x).toBe(2500);
    expect(y).toBeCloseTo(2500 + (24 / (s * 6)) * 50, -0.5);
    // La carte glisse de 60 px vers la droite : le point au centre est 60 px plus à gauche sur la carte.
    view._onPointerDown(pointer(1, 10, 10, { pointerType: "mouse" }));
    view._onPointerMove(pointer(1, 70, 10, { pointerType: "mouse" }));
    const [x2] = view.centerMm();
    expect(x2).toBeCloseTo(2500 - (60 / (s * 6)) * 50, -0.5);
  });

  // Corrigé : _unproject lisait `this.model!.scale` avant le repli (TypeError sans carte).
  it("sans carte : point au centre [0, 0] (repli prévu)", async () => {
    const { view } = await mount();
    view.model = undefined;
    expect(view.centerMm()).toEqual([0, 0]);
  });

  it("resetView sans carte : rien ne change", async () => {
    const { view } = await mount({ size: [400, 448] });
    view._onWheel(wheel());
    const before = [view._scale, view._tx, view._ty];
    view.model = undefined;
    view.resetView();
    expect([view._scale, view._tx, view._ty]).toEqual(before);
  });
});

describe("cadrage gardé", () => {
  it("vue redimensionnée sans geste : carte recadrée entière", async () => {
    const { view } = await mount({ size: [400, 448] });
    const fit = view._fit;
    setSize(view, 800, 848);
    resizeCallbacks[0]();
    expect(view._fit).toBeCloseTo(fit * 2, 6);
    expect(view._scale).toBe(view._fit);
    expect([view._tx, view._ty]).toEqual([400, 448]);
  });

  it("vue redimensionnée après un zoom : même rapport de zoom, centre regardé gardé au centre", async () => {
    const { view } = await mount({ size: [400, 448] });
    view._onWheel(wheel({ clientX: 120, clientY: 100 }));
    const ratio = view._scale / view._fit;
    // Point de la carte au centre de la place libre (200, 248) avant le redimensionnement.
    const inv = view._matrix().inverse().transformPoint(new DOMPoint(200, 248));
    setSize(view, 800, 848);
    resizeCallbacks[0]();
    expect(view._scale / view._fit).toBeCloseTo(ratio, 6);
    const p = view._matrix().transformPoint(inv);
    expect(p.x).toBeCloseTo(400, 6);
    expect(p.y).toBeCloseTo(448, 6);
  });

  it("panneau du bas plus haut : carte recadrée au-dessus ; après un zoom, vue gardée", async () => {
    const { view } = await mount({ size: [400, 448] });
    const fit = view._fit;
    view.insetBottom = 200;
    await view.updateComplete;
    // Place libre : 448 − 48 − 200 = 200 px de haut au lieu de 400.
    expect(view._fit).toBeCloseTo(fit / 2, 6);
    expect(view._scale).toBe(view._fit);
    view._onWheel(wheel());
    const scale = view._scale;
    view.insetBottom = 0;
    await view.updateComplete;
    expect(view._scale).toBe(scale);
  });

  it("carte agrandie (même étage) après un zoom : ce qui est regardé reste en place", async () => {
    const before = mapOf();
    const { view } = await mount({ model: before, size: [400, 448] });
    view._onWheel(wheel({ clientX: 150, clientY: 120 }));
    const [mx, my] = before.toMm(before.bounds.x, before.bounds.y);
    const p0 = view._projectWith(before, view._matrixFor(before), mx, my);
    const bigger = mapOf({ size: [0, 0, 0, 0, 120, 110, 50, 0, [0, 0, 0, 0], null] });
    view.model = bigger;
    await view.updateComplete;
    const p1 = view._projectWith(bigger, view._matrixFor(bigger), mx, my);
    expect(p1[0]).toBeCloseTo(p0[0], 6);
    expect(p1[1]).toBeCloseTo(p0[1], 6);
  });

  it("carte agrandie (même étage) sans geste : recadrée entière", async () => {
    const { view } = await mount({ size: [400, 448] });
    const fit = view._fit;
    view.model = mapOf({ size: [0, 0, 0, 0, 200, 100, 50, 0, [0, 0, 0, 0], null] });
    await view.updateComplete;
    expect(view._fit).toBeCloseTo(fit / 2, 6);
    expect(view._scale).toBe(view._fit);
  });
});

describe("vue 3D", () => {
  it("inclinée : plateau en perspective, canvas agrandis d'une marge, étiquettes masquées le temps de la bascule", async () => {
    const { view } = await mount({ size: [400, 448], palette: true });
    expect((shadow(view).querySelector(".world") as HTMLElement).getAttribute("style")).toContain("transform:none");
    vi.useFakeTimers();
    view.tilted = true;
    await view.updateComplete;
    expect((shadow(view).querySelector(".world") as HTMLElement).getAttribute("style")).toContain("matrix3d");
    expect(shadow(view).querySelector("canvas.base")!.getAttribute("style")).toMatch(/^inset:-\d+px;width:calc\(100% \+ \d+px\)/);
    expect(shadow(view).querySelector(".labels")!.classList.contains("tilting")).toBe(true);
    vi.advanceTimersByTime(400);
    await view.updateComplete;
    expect(shadow(view).querySelector(".labels")!.classList.contains("tilting")).toBe(false);
  });

  it("inclinée : le point touché est ramené dans le plan incliné", async () => {
    const { view, events } = await mount({ size: [400, 448] });
    const flat = view.centerMm();
    view.tilted = true;
    await view.updateComplete;
    const tilted = view.centerMm();
    expect(tilted).not.toEqual(flat);
    view._onPointerDown(pointer(1, 200, 224));
    view._onPointerUp(pointer(1, 200, 224, { type: "pointerup" }));
    expect(events).toHaveLength(1);
    expect((events[0][1] as { mm: number[] }).mm).toEqual(tilted);
  });
});

describe("robot animé", () => {
  const A = mapOf({ robot_position: [2500, 2500, 0], path: [[1, 1000, 1000, 2000, 1000, 2500, 2500]] });
  const B = mapOf({ robot_position: [3000, 2500, 0], path: [[1, 1000, 1000, 2000, 1000, 2500, 2500, 3000, 2500]] });

  const animate = async () => {
    const frames: Array<() => void> = [];
    vi.stubGlobal("requestAnimationFrame", (cb: () => void) => frames.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const { view } = await mount({ model: A, palette: true });
    view.model = B;
    await view.updateComplete;
    return { view, frames, advance: (ms: number) => (now += ms) };
  };
  const translateOf = (el: Element) => (el as HTMLElement).style.transform.match(/translate\(([-\d.e]+)px, ([-\d.e]+)px\)/)!.slice(1).map(Number);

  it("pendant l'animation : robot et fin du tracé suivent la position interpolée", async () => {
    const { view, frames, advance } = await animate();
    const tail = shadow(view).querySelector("line.tail")!;
    // Fin du tracé affiché (image précédente) : (2500, 2500) → case (50, 50).
    expect([tail.getAttribute("x1"), tail.getAttribute("y1")]).toEqual(["50", "50"]);
    const robot = shadow(view).querySelector(".robot")!;
    const [x0] = translateOf(robot);
    advance(1250); // moitié de la durée (2,5 s)
    frames.shift()!();
    expect([tail.getAttribute("x2"), tail.getAttribute("y2")]).toEqual(["55", "50"]);
    const [x1] = translateOf(robot);
    expect(x1 - x0).toBeCloseTo(5 * B.scale * view._scale, 6);
    expect(robot.getAttribute("style")).toMatch(/rotate\([-\d.]+deg\)/);
  });

  it("fin de l'animation : tracé complet, plus de segment de liaison", async () => {
    const { view, frames, advance } = await animate();
    expect(shadow(view).querySelector("line.tail")).not.toBeNull();
    advance(5000);
    frames.shift()!();
    await view.updateComplete;
    expect(shadow(view).querySelector("line.tail")).toBeNull();
  });

  it("aperçu ouvert pendant l'animation : robot posé, plus animé", async () => {
    const { view } = await animate();
    view.preview = true;
    await view.updateComplete;
    expect(shadow(view).querySelector("line.tail")).toBeNull();
  });
});

describe("carte native", () => {
  const rich = mapOf({
    robot_position: [2500, 2500, 0],
    charger_position: [1000, 1000, 0],
    path: [[1, 1000, 1000, 2000, 1000, 2500, 2500]],
    no_go: [[500, 500, 1500, 500, 1500, 1500, 500, 1500]],
  });
  const stubImage = () =>
    vi.stubGlobal(
      "Image",
      class {
        onload?: () => void;
        onerror?: () => void;
        set src(_v: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );
  const settle = async (view: View) => {
    for (let i = 0; i < 4; i++) {
      await Promise.resolve();
      await view.updateComplete;
    }
  };

  it("image chargée : affichée sous le dessin, zones et base de l'image, robot et trajet masqués si demandé", async () => {
    stubImage();
    const { view } = await mount({ model: rich, palette: true });
    const root = shadow(view);
    expect(root.querySelector("polygon.no-go")).not.toBeNull();
    expect(root.querySelector(".robot")).not.toBeNull();
    expect(root.querySelectorAll("svg.overlay path").length).toBeGreaterThan(0);
    view.native = { src: "data:image/png;base64,AAAA", toImage: [1, 0, 0, 1, 0, 0], hideRobot: true, hidePath: true };
    await settle(view);
    const img = root.querySelector<HTMLImageElement>("img.native")!;
    expect(img.getAttribute("src")).toBe("data:image/png;base64,AAAA");
    expect(img.getAttribute("style")).toMatch(/^transform:matrix\(/);
    expect(root.querySelector("canvas.base")!.classList.contains("under-native")).toBe(true);
    expect(root.querySelector("canvas.selection")!.classList.contains("over-native")).toBe(true);
    expect(root.querySelector("polygon.no-go")).toBeNull();
    expect(root.querySelector(".charger")).toBeNull();
    expect(root.querySelector(".robot")).toBeNull();
    expect(root.querySelectorAll("svg.overlay path")).toHaveLength(0);
  });

  it("image native qui dessine robot et trajet : la vue les dessine quand même (robot animé)", async () => {
    stubImage();
    const { view } = await mount({ model: rich, palette: true });
    view.native = { src: "data:image/png;base64,BBBB", toImage: [1, 0, 0, 1, 0, 0] };
    await settle(view);
    const root = shadow(view);
    expect(root.querySelector("img.native")).not.toBeNull();
    expect(root.querySelector(".robot")).not.toBeNull();
    expect(root.querySelectorAll("svg.overlay path").length).toBeGreaterThan(0);
  });

  it("image retirée : gardée le temps du fondu, puis enlevée", async () => {
    stubImage();
    const { view } = await mount({ model: rich, palette: true });
    view.native = { src: "data:image/png;base64,CCCC", toImage: [1, 0, 0, 1, 0, 0] };
    await settle(view);
    vi.useFakeTimers();
    view.native = null;
    await settle(view);
    const root = shadow(view);
    expect(root.querySelector("img.native")).not.toBeNull();
    expect(root.querySelector("canvas.base")!.classList.contains("under-native")).toBe(false);
    vi.advanceTimersByTime(400);
    await settle(view);
    expect(root.querySelector("img.native")).toBeNull();
  });
});

describe("calques posés sur la carte", () => {
  const zone: CleaningZone = { id: "zone01", name: "canape", x: 2500, y: 2500, width: 1000, height: 1000, angle: 0 };
  const withNoGo = mapOf({ no_go: [[500, 500, 1500, 500, 1500, 1500, 500, 1500]] });

  it("image de fond : posée à son opacité", async () => {
    const background: Background = { image_id: "plan1", width: 100, height: 100, x: 2500, y: 2500, scale: 10, angle: 0, opacity: 0.5 };
    const { view } = await mount({ palette: true, props: { background } });
    const image = shadow(view).querySelector("image.background")!;
    expect(image.getAttribute("opacity")).toBe("0.5");
  });

  it("zones enregistrées masquées (éditeur) : ni zones interdites ni zones de nettoyage", async () => {
    const { view } = await mount({ model: withNoGo, palette: true, props: { cleaningZones: [zone] } });
    const root = shadow(view);
    expect(root.querySelector("rect.cleaning-zone")).not.toBeNull();
    expect(root.querySelector("polygon.no-go")).not.toBeNull();
    view.hideRestrictions = true;
    await view.updateComplete;
    expect(root.querySelector("rect.cleaning-zone")).toBeNull();
    expect(root.querySelector("polygon.no-go")).toBeNull();
  });

  it("obstacle : nommé selon son type, le toucher le signale", async () => {
    const model = mapOf({ obstacles: [["k1", 3000, 3000, 5, 0, null, 2]] });
    const { view, events } = await mount({ model, palette: true, props: { obstacleName: (t: number) => `Type ${t}` } });
    const button = shadow(view).querySelector<HTMLButtonElement>("button.obstacle")!;
    expect(button.getAttribute("aria-label")).toBe("Type 5");
    button.click();
    expect(events.map((e) => e[0])).toEqual(["obstacle-tap"]);
    expect(events[0][1]).toMatchObject({ key: "k1", type: 5 });
  });
});

describe("carte impossible à dessiner", () => {
  it("canvas toujours refusé : message après les essais, plus de nouvel essai", async () => {
    vi.useFakeTimers();
    const { view } = await mount({ palette: true, props: { renderFailedLabel: "Carte trop lourde" } });
    for (let i = 0; i < 6; i++) {
      vi.advanceTimersByTime(1000);
      await view.updateComplete;
    }
    expect(shadow(view).querySelector('.hint[role="status"]')!.textContent).toBe("Carte trop lourde");
  });

  it("grande carte refusée : la vue demande une carte plus petite", async () => {
    const big = mapOf({ size: [0, 0, 0, 0, 1000, 1000, 50, 0, [0, 0, 0, 0], null], data: { "1": [0, 0, 10] } });
    expect(big.scale).toBe(3);
    const view = document.createElement("dc-map-view") as unknown as View;
    const tooLarge = vi.fn();
    view.addEventListener("map-too-large", tooLarge);
    view.model = big;
    view.palette = readPalette(document.body, false);
    document.body.append(view);
    await view.updateComplete;
    expect(tooLarge).toHaveBeenCalledTimes(1);
  });
});

describe("gestes rares", () => {
  it("clic droit : menu de la carte au point cliqué (menu du navigateur évité), une seule fois", async () => {
    const { view, events } = await mount();
    const viewport = shadow(view).querySelector(".viewport")!;
    const ev = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 30, clientY: 40 });
    viewport.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(events.map((e) => e[0])).toEqual(["map-hold"]);
    expect(events[0][1]).toMatchObject({ x: 30, y: 40, room: expect.any(Number) });
    // Android : contextmenu juste après l'appui long, pas de second menu.
    viewport.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 30, clientY: 40 }));
    expect(events).toHaveLength(1);
  });

  it("appui long sur une carte retirée entre-temps : pas de menu", async () => {
    vi.useFakeTimers();
    const { view, events } = await mount();
    view._onPointerDown(pointer(1, 10, 10));
    view.model = undefined;
    vi.advanceTimersByTime(700);
    expect(events).toEqual([]);
  });

  it("doigt de l'appui long : ne fait plus glisser la carte (menu ouvert)", async () => {
    vi.useFakeTimers();
    const { view, events } = await mount();
    view._onPointerDown(pointer(1, 10, 10));
    vi.advanceTimersByTime(600);
    expect(events.map((e) => e[0])).toEqual(["map-hold"]);
    const [tx, ty] = [view._tx, view._ty];
    view._onPointerMove(pointer(1, 80, 90));
    expect([view._tx, view._ty]).toEqual([tx, ty]);
  });

  it("pointeur inconnu (posé ailleurs) : son déplacement ne fait rien", async () => {
    const { view } = await mount();
    const [tx, ty] = [view._tx, view._ty];
    view._onPointerMove(pointer(7, 80, 90));
    expect([view._tx, view._ty]).toEqual([tx, ty]);
  });

  it("trois doigts : rien ne bouge ; le troisième levé, l'écart de référence est repris", async () => {
    const { view } = await mount();
    const scale = view._scale;
    view._onPointerDown(pointer(1, 0, 0));
    view._onPointerDown(pointer(2, 100, 0));
    view._onPointerDown(pointer(3, 50, 50));
    const [tx, ty] = [view._tx, view._ty];
    view._onPointerMove(pointer(2, 300, 0));
    expect([view._tx, view._ty, view._scale]).toEqual([tx, ty, scale]);
    view._onPointerUp(pointer(3, 50, 50, { type: "pointerup" }));
    // Écart repris à 300 px : passer à 600 px double le zoom (et non ×6).
    view._onPointerMove(pointer(2, 600, 0));
    expect(view._scale / scale).toBeCloseTo(2, 6);
  });

  it("deux doigts au même point : déplacement sans zoom (écart nul), puis zoom", async () => {
    const { view } = await mount();
    const scale = view._scale;
    view._onPointerDown(pointer(1, 100, 100));
    view._onPointerDown(pointer(2, 100, 100));
    const tx = view._tx;
    view._onPointerMove(pointer(2, 200, 100));
    expect(view._scale).toBe(scale);
    expect(view._tx - tx).toBe(50);
    view._onPointerMove(pointer(2, 300, 100));
    expect(view._scale / scale).toBeCloseTo(2, 6);
  });

  it("carte saisie : classe « gesture » pendant le glissement, retirée au relâchement", async () => {
    const { view } = await mount();
    view._onPointerDown(pointer(1, 10, 10, { pointerType: "mouse" }));
    view._onPointerMove(pointer(1, 60, 10, { pointerType: "mouse" }));
    await view.updateComplete;
    expect(shadow(view).querySelector(".viewport")!.classList.contains("gesture")).toBe(true);
    view._onPointerUp(pointer(1, 60, 10, { type: "pointerup", pointerType: "mouse" }));
    await view.updateComplete;
    expect(shadow(view).querySelector(".viewport")!.classList.contains("gesture")).toBe(false);
  });

  it("indication (molette en mode coopératif) : affichée puis retirée après 1,6 s", async () => {
    const { view } = await mount({ palette: true, props: { cooperative: true, hintWheel: "Ctrl + molette" } });
    vi.useFakeTimers();
    view._onWheel(wheel());
    await view.updateComplete;
    expect(shadow(view).querySelector(".hint-live .hint")!.textContent).toBe("Ctrl + molette");
    vi.advanceTimersByTime(1700);
    await view.updateComplete;
    expect(shadow(view).querySelector(".hint-live .hint")).toBeNull();
  });
});

describe("deux doigts en mode coopératif (événements tactiles)", () => {
  const touchesAt = (target: EventTarget, ...pts: Array<[number, number]>) => pts.map(([x, y]) => ({ clientX: x, clientY: y, target }));
  const touchEv = (view: View, type: string, touches: unknown[]) => {
    const preventDefault = vi.fn();
    const viewport = shadow(view).querySelector(".viewport")!;
    view._touchHandler.handleEvent({ type, touches, currentTarget: viewport, target: viewport, cancelable: true, preventDefault });
    return preventDefault;
  };

  it("deux doigts sur la carte : la page ne défile pas, la carte suit et zoome ; doigts levés : fin du geste", async () => {
    const { view } = await mount({ props: { cooperative: true } });
    const canvas = shadow(view).querySelector("canvas.base")!;
    const scale = view._scale;
    const tx = view._tx;
    expect(touchEv(view, "touchstart", touchesAt(canvas, [100, 100], [200, 100]))).toHaveBeenCalled();
    expect([view._scale, view._tx]).toEqual([scale, tx]);
    expect(touchEv(view, "touchmove", touchesAt(canvas, [100, 100], [300, 100]))).toHaveBeenCalled();
    expect(view._scale / scale).toBeCloseTo(2, 6);
    expect(view._gesture).toBe(true);
    touchEv(view, "touchend", []);
    expect(view._gesture).toBe(false);
  });

  it("un doigt sur la carte et un ailleurs : la page défile (pas un pincement)", async () => {
    const { view } = await mount({ props: { cooperative: true } });
    const canvas = shadow(view).querySelector("canvas.base")!;
    const outside = document.createElement("div");
    document.body.append(outside);
    const touches = [...touchesAt(canvas, [100, 100]), ...touchesAt(outside, [200, 100])];
    expect(touchEv(view, "touchstart", touches)).not.toHaveBeenCalled();
  });

  it("carte verrouillée ou pas en mode coopératif : les doigts font défiler la page", async () => {
    const { view } = await mount({ props: { cooperative: true, locked: true } });
    const canvas = shadow(view).querySelector("canvas.base")!;
    expect(touchEv(view, "touchstart", touchesAt(canvas, [100, 100], [200, 100]))).not.toHaveBeenCalled();
    view.locked = false;
    view.cooperative = false;
    expect(touchEv(view, "touchstart", touchesAt(canvas, [100, 100], [200, 100]))).not.toHaveBeenCalled();
  });
});

describe("formes", () => {
  const zone: Shape = { id: "z", kind: "rect", style: "no-go", points: [1000, 1000, 2000, 2000] };

  it("croix de suppression : « shape-delete » avec la forme", async () => {
    const { view, events } = await mount({ props: { shapes: [zone] } });
    shadow(view).querySelector("g.delete")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(events).toEqual([["shape-delete", zone]]);
  });

  it("poignée tirée : seul ce coin bouge, la forme affichée suit pendant le glissé", async () => {
    const { view, events } = await mount({ props: { shapes: [zone] } });
    const polygon = () => shadow(view).querySelector("polygon.body")!.getAttribute("points");
    const initial = polygon();
    view._onShapeDown(pointer(1, 10, 10), zone, 1);
    view._onShapeMove(pointer(1, 60, 10));
    await view.updateComplete;
    expect(polygon()).not.toBe(initial);
    view._onShapeUp(pointer(1, 60, 10, { type: "pointerup" }));
    expect(events.map((e) => e[0])).toEqual(["shape-change"]);
    const changed = events[0][1] as Shape;
    expect(changed.points.slice(0, 2)).toEqual([1000, 1000]);
    expect(changed.points[2]).not.toBe(2000);
  });

  it("autre pointeur que celui qui tient la forme : ignoré (un toucher reste un toucher)", async () => {
    const { view, events } = await mount({ props: { shapes: [zone] } });
    view._onShapeDown(pointer(1, 10, 10), zone, "move");
    view._onShapeMove(pointer(2, 90, 90));
    view._onShapeUp(pointer(2, 90, 90, { type: "pointerup" }));
    view._onShapeUp(pointer(1, 10, 10, { type: "pointerup" }));
    expect(events.map((e) => e[0])).toEqual(["shape-tap"]);
  });
});
