// Canvas refusé sans bruit (WebKit, iOS) : agrandir un canvas qui a déjà un contexte
// peut échouer sans que `getContext` renvoie null ; les dessins ne font alors rien.
// Le rendu doit le détecter (pixel témoin) pour réduire le budget et réessayer.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MapModel, type RawMap } from "../src/map/model";
import type { Palette } from "../src/map/palette";
import { canvasAllocated, renderMap, renderSelection } from "../src/map/renderer";

/** Surface au-delà de laquelle le faux navigateur refuse la mémoire. */
let limit = Infinity;

class FakeContext {
  fillStyle = "#000";
  strokeStyle = "#000";
  globalCompositeOperation = "source-over";
  globalAlpha = 1;
  filter = "none";
  lineWidth = 1;
  imageSmoothingEnabled = false;
  imageSmoothingQuality = "low";
  constructor(readonly canvas: FakeCanvas) {}
  /** Mémoire réellement allouée pour la taille actuelle du canvas. */
  private get _allocated() {
    return this.canvas.exempt || this.canvas.width * this.canvas.height <= limit;
  }
  getImageData(_x: number, _y: number, w: number, h: number) {
    const data = new Uint8ClampedArray(w * h * 4);
    // Canvas alloué : le pixel témoin peint en blanc opaque est relu ; sinon rien n'a été peint.
    if (this._allocated && w * h === 1) data.set([255, 255, 255, 255]);
    return { data, width: w, height: h };
  }
  save() {}
  restore() {}
  setTransform() {}
  translate() {}
  fillRect() {}
  clearRect() {}
  drawImage() {}
  putImageData() {}
  beginPath() {}
  moveTo() {}
  lineTo() {}
  stroke() {}
}

class FakeCanvas {
  /** Toujours alloué (pour isoler les canvas de travail). */
  exempt = false;
  width = 300;
  height = 150;
  private _ctx?: FakeContext;
  getContext() {
    // WebKit : un contexte existant est toujours rendu, même si l'agrandissement a échoué ;
    // un canvas neuf trop grand n'a pas de contexte.
    if (this._ctx) return this._ctx;
    if (this.width * this.height > limit) return null;
    return (this._ctx = new FakeContext(this));
  }
}

const g = globalThis as unknown as { document?: unknown };
let savedDocument: unknown;

beforeEach(() => {
  limit = Infinity;
  savedDocument = g.document;
  g.document = { createElement: () => new FakeCanvas() };
});

afterEach(() => {
  g.document = savedDocument;
});

const palette: Palette = {
  wall: "#111111",
  wallSide: "#222222",
  speck: "#333333",
  slab: "#444444",
  cleaned: "#555555",
  cleanedOpacity: 0.3,
  floor: "#666666",
  carpet: "#777777",
  rooms: ["#888888", "#999999"],
  selected: "#aaaaaa",
  primary: "#bbbbbb",
  error: "#cccccc",
  info: "#dddddd",
  path: "#eeeeee",
  text: "#000000",
  background: "#ffffff",
};

/** Carte de 40 × 30 cases : une pièce (1) et un mur (255). */
const raw = (): RawMap => ({
  size: [0, 0, 0, 0, 40, 30, 50, 0, [0, 0, 0, 0], null],
  data: { "1": [2, 2, 30, 2, 3, 30], "255": [1, 1, 35] },
  segments: [],
});

const asCanvas = (c: FakeCanvas) => c as unknown as HTMLCanvasElement;

describe("canvas refusé sans bruit après agrandissement", () => {
  it("canvasAllocated : vrai si le pixel témoin est relu, faux sinon", () => {
    const canvas = new FakeCanvas();
    const ctx = canvas.getContext()! as unknown as CanvasRenderingContext2D;
    expect(canvasAllocated(ctx)).toBe(true);
    limit = 100;
    expect(canvasAllocated(ctx)).toBe(false);
  });

  it("carte affichée : le canvas gardé d'un rendu à l'autre est agrandi en vain → échec signalé", () => {
    const model = new MapModel(raw(), {});
    const canvas = new FakeCanvas();
    expect(renderMap(asCanvas(canvas), model, palette)).toBe(true);
    // La carte suivante est plus grande que ce que le navigateur accepte encore.
    const area = canvas.width * canvas.height;
    limit = area - 1;
    expect(renderMap(asCanvas(canvas), model, palette)).toBe(false);
  });

  it("calque de sélection : même contrôle", () => {
    const model = new MapModel(raw(), {});
    const canvas = new FakeCanvas();
    const selected = new Set([1]);
    expect(renderSelection(asCanvas(canvas), model, palette, selected)).toBe(true);
    limit = canvas.width * canvas.height - 1;
    expect(renderSelection(asCanvas(canvas), model, palette, selected)).toBe(false);
  });

  it("canvas de travail : jamais réutilisés d'un rendu à l'autre (un refus est toujours vu)", () => {
    const model = new MapModel(raw(), {});
    const canvas = new FakeCanvas();
    canvas.exempt = true;
    expect(renderMap(asCanvas(canvas), model, palette)).toBe(true);
    // Le canvas affiché tient, mais plus la mémoire pour les canvas de travail.
    limit = 10;
    const created: FakeCanvas[] = [];
    g.document = { createElement: () => created[created.push(new FakeCanvas()) - 1] };
    expect(renderMap(asCanvas(canvas), model, palette)).toBe(false);
    // Tous libérés, même après l'échec.
    expect(created.length).toBeGreaterThan(0);
    for (const c of created) expect(c.width * c.height).toBe(0);
  });
});
