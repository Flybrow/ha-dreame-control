// Canvas refusé sans bruit (WebKit, iOS) : agrandir un canvas qui a déjà un contexte
// peut échouer sans que `getContext` renvoie null ; les dessins ne font alors rien.
// Le rendu doit le détecter (pixel témoin) pour réduire le budget et réessayer.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MapModel, pixelKind, roomOfPixel, type RawMap } from "../src/map/model";
import type { Palette } from "../src/map/palette";
import { canvasAllocated, canvasFilterSupported, layerPasses, renderMap, renderSelection } from "../src/map/renderer";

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
  /** Modes de composition au moment de chaque drawImage (taches sur la sélection). */
  readonly drawModes: string[] = [];
  private _stack: string[] = [];
  save() {
    this._stack.push(this.globalCompositeOperation);
  }
  restore() {
    this.globalCompositeOperation = this._stack.pop() ?? "source-over";
  }
  setTransform() {}
  translate() {}
  fillRect() {}
  clearRect() {}
  drawImage() {
    this.drawModes.push(this.globalCompositeOperation);
  }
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

describe("types de case : murs d'une pièce et bords (comme le rendu de l'amont)", () => {
  // Pièce 5 : sol (5), mur rattaché (105, couleur de mur côté amont), bord (205, non dessiné).
  const rawWalls = (): RawMap => ({
    size: [0, 0, 0, 0, 40, 30, 50, 0, [0, 0, 0, 0], null],
    data: { "5": [2, 2, 30], "105": [2, 3, 30], "205": [2, 4, 30], "255": [1, 1, 35], "254": [2, 5, 10], "512": [2, 6, 3] },
    segments: [],
  });

  it("pixelKind : 1–99 pièce, 101–199 mur, 201–231 rien, 255/251 mur, 254/253/252 sol, 512 tapis", () => {
    expect(pixelKind(5)).toBe("room");
    expect(pixelKind(99)).toBe("room");
    expect(pixelKind(105)).toBe("wall");
    expect(pixelKind(199)).toBe("wall");
    expect(pixelKind(205)).toBe("none");
    expect(pixelKind(231)).toBe("none");
    expect(pixelKind(255)).toBe("wall");
    expect(pixelKind(251)).toBe("wall");
    expect(pixelKind(254)).toBe("floor");
    expect(pixelKind(253)).toBe("floor");
    expect(pixelKind(252)).toBe("floor");
    expect(pixelKind(512)).toBe("carpet");
  });

  it("passes : 105 avec les murs (relief 3D), jamais avec les sols ; 205 nulle part", () => {
    const model = new MapModel(rawWalls(), {});
    const { floors, walls } = layerPasses(model);
    expect(walls.sort()).toEqual([105, 255]);
    expect(floors.sort()).toEqual([254, 5]);
    // Un appui sur la bordure reste sur la pièce.
    expect(roomOfPixel(105)).toBe(5);
  });

  it("carte Wi-Fi : codes de signal dessinés par couleur, pas pris pour des murs de pièce", () => {
    const model = new MapModel({ ...rawWalls(), data: { "2": [1, 1, 5], "11": [2, 2, 5], "14": [3, 3, 5] } }, {}, false, true);
    expect(layerPasses(model).floors.sort()).toEqual([11, 14, 2]);
    expect(layerPasses(model).walls).toEqual([]);
  });
});

describe("calque de sélection : taches de mur", () => {
  it("redessinées seulement sur les pièces choisies (source-atop), pas par-dessus celles de la carte", () => {
    // Mur de structure (35 cases) et une tache isolée d'une case (pied de meuble).
    const model = new MapModel(
      { size: [0, 0, 0, 0, 40, 30, 50, 0, [0, 0, 0, 0], null], data: { "1": [2, 2, 30], "255": [1, 1, 35, 20, 20, 1] }, segments: [] },
      {},
    );
    const canvas = new FakeCanvas();
    expect(renderSelection(asCanvas(canvas), model, palette, new Set([1]))).toBe(true);
    const modes = (canvas.getContext() as unknown as { drawModes: string[] }).drawModes;
    // Sélection, taches (sur la sélection seulement), structure.
    expect(modes).toEqual(["source-over", "source-atop", "source-over"]);
  });
});

describe("ombre 3D", () => {
  it("flou de canvas absent (Safari) : détecté sur le prototype, pas par une affectation", () => {
    expect(canvasFilterSupported({ filter: "none" })).toBe(true);
    expect(canvasFilterSupported({})).toBe(false);
    expect(canvasFilterSupported(undefined)).toBe(false);
  });
});
