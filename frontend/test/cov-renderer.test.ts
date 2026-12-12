// Rendu de la carte sur canvas (faux contexte qui enregistre les dessins) : couleurs des
// pièces, de la sélection et de la carte Wi-Fi, tapis, vue 3D (plancher, relief, ombre),
// murs hors cadre, canvas refusés et erreurs inattendues.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MapModel, type RawMap } from "../src/map/model";
import type { Palette } from "../src/map/palette";
import { canvasAllocated, canvasPadding, renderMap, renderSelection } from "../src/map/renderer";

/** Le faux navigateur refuse le contexte du petit canvas de conversion des couleurs. */
let refuseColorCanvas = false;
/** getContext lève une erreur inattendue (pas un refus de mémoire). */
let contextError: Error | null = null;

interface Draw {
  source: FakeCanvas;
  x: number;
  y: number;
  mode: string;
  filter: string;
  alpha: number;
}

class FakeContext {
  fillStyle = "#000";
  strokeStyle = "#000";
  globalCompositeOperation = "source-over";
  globalAlpha = 1;
  filter = "none";
  lineWidth = 1;
  imageSmoothingEnabled = false;
  imageSmoothingQuality = "low";
  /** Couleur (r,g,b,a) du premier pixel opaque de chaque putImageData. */
  readonly puts: string[] = [];
  /** Pixels transparents restés transparents dans le dernier putImageData. */
  lastTransparent = 0;
  readonly draws: Draw[] = [];
  readonly fills: string[] = [];
  readonly segments: [number, number, number, number][] = [];
  strokes: string[] = [];
  translated: [number, number][] = [];
  private _pen: [number, number] = [0, 0];
  private _stack: [string, number, string][] = [];
  constructor(readonly canvas: FakeCanvas) {}
  getImageData(_x: number, _y: number, w: number, h: number) {
    const data = new Uint8ClampedArray(w * h * 4);
    if (w * h === 1) {
      data.set([255, 255, 255, 255]);
    } else {
      // Masque agrandi : un pixel sur deux couvert (alpha 200), l'autre presque vide (alpha 40).
      for (let i = 0; i < w * h; i++) data.set([255, 255, 255, i % 2 ? 40 : 200], i * 4);
    }
    return { data, width: w, height: h };
  }
  putImageData(img: { data: Uint8ClampedArray }) {
    const d = img.data;
    let transparent = 0;
    let first: string | undefined;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) transparent++;
      else first ??= `${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3]}`;
    }
    this.lastTransparent = transparent;
    if (first) this.puts.push(first);
  }
  save() {
    this._stack.push([this.globalCompositeOperation, this.globalAlpha, this.filter]);
  }
  restore() {
    [this.globalCompositeOperation, this.globalAlpha, this.filter] = this._stack.pop() ?? ["source-over", 1, "none"];
  }
  setTransform() {}
  translate(x: number, y: number) {
    this.translated.push([x, y]);
  }
  fillRect() {
    this.fills.push(this.fillStyle);
  }
  clearRect() {}
  drawImage(source: FakeCanvas, x: number, y: number) {
    this.draws.push({ source, x, y, mode: this.globalCompositeOperation, filter: this.filter, alpha: this.globalAlpha });
  }
  beginPath() {}
  moveTo(x: number, y: number) {
    this._pen = [x, y];
  }
  lineTo(x: number, y: number) {
    this.segments.push([this._pen[0], this._pen[1], x, y]);
  }
  stroke() {
    this.strokes.push(this.strokeStyle);
  }
}

class FakeCanvas {
  width = 300;
  height = 150;
  ctx?: FakeContext;
  getContext(_kind: string, options?: { willReadFrequently?: boolean }) {
    if (contextError) throw contextError;
    if (refuseColorCanvas && this.width === 1 && this.height === 1 && options?.willReadFrequently) return null;
    return (this.ctx ??= new FakeContext(this));
  }
}

const g = globalThis as unknown as { document?: unknown };
let savedDocument: unknown;
/** Canvas de travail créés pendant le rendu. */
let created: FakeCanvas[] = [];

beforeEach(() => {
  refuseColorCanvas = false;
  contextError = null;
  created = [];
  savedDocument = g.document;
  g.document = { createElement: () => created[created.push(new FakeCanvas()) - 1] };
});

afterEach(() => {
  g.document = savedDocument;
  vi.unstubAllGlobals();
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
  rooms: ["#880000", "#008800", "#000088"],
  selected: "#aaaaaa",
  primary: "#bbbbbb",
  error: "#cccccc",
  info: "#dddddd",
  path: "#eeeeee",
  text: "#000000",
  background: "#ffffff",
};

/** Couleur telle que relue dans un putImageData (opaque). */
const rgba = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},255`;
};

const SIZE = [0, 0, 0, 0, 40, 30, 50, 0, [0, 0, 0, 0], null];

const model = (data: Record<string, number[]>, segments: unknown[][] = [], wifi = false, size: unknown[] = SIZE) =>
  new MapModel({ size, data, segments } as unknown as RawMap, {}, false, wifi);

/** Couleurs posées sur un contexte : celles des canvas lissés qui y ont été copiés. */
const painted = (ctx: FakeContext) => ctx.draws.flatMap((d) => d.source.ctx?.puts ?? []);

const render = (m: MapModel, relief = 0) => {
  const canvas = new FakeCanvas();
  const ok = renderMap(canvas as unknown as HTMLCanvasElement, m, palette, relief);
  return { ok, canvas, ctx: canvas.ctx! };
};

describe("couleurs des pièces et des sols", () => {
  it("pièce : couleur de la palette selon son indice de couleur (segment), sol : couleur du sol", () => {
    // Pièce 1 d'indice de couleur 2, pièce 4 sans segment (indice = numéro, 4 % 3 = 1), sol 254.
    const m = model({ "1": [2, 2, 10], "4": [2, 5, 10], "254": [2, 8, 10] }, [[1, 0, 0, 0, 0, 0, 2]]);
    const { ok, ctx } = render(m);
    expect(ok).toBe(true);
    expect(painted(ctx)).toEqual([rgba("#000088"), rgba("#008800"), rgba("#666666")]);
    // Seuil à 50 % : les pixels à peine couverts sont effacés, pas teintés.
    expect(ctx.draws[0].source.ctx!.lastTransparent).toBeGreaterThan(0);
  });

  it("couches de même couleur : un seul lissage pour les deux pièces", () => {
    // Pièces 1 et 4 : 1 % 3 et 4 % 3 → même couleur.
    const { ctx } = render(model({ "1": [2, 2, 10], "4": [2, 5, 10] }));
    expect(painted(ctx)).toEqual([rgba("#008800")]);
  });

  it("bord de pièce (201–231) : jamais dessiné", () => {
    const { ctx } = render(model({ "205": [2, 2, 10] }));
    expect(painted(ctx)).toEqual([]);
  });

  it("couche vide : aucun canvas de travail, rien de dessiné", () => {
    const { ok, ctx } = render(model({ "1": [] }));
    expect(ok).toBe(true);
    expect(painted(ctx)).toEqual([]);
    expect(created).toEqual([]);
  });
});

describe("carte Wi-Fi", () => {
  it("niveaux de signal en couleurs fixes, code 2 = mur, codes inconnus ignorés", () => {
    const m = model({ "2": [1, 1, 5], "11": [2, 2, 5], "14": [3, 3, 5], "7": [4, 4, 5] }, [], true);
    const { ok, ctx } = render(m);
    expect(ok).toBe(true);
    expect(painted(ctx).sort()).toEqual([rgba("#111111"), rgba("#e53935"), rgba("#43a047")].sort());
  });

  it("calque de sélection : vidé (pas de pièces sur une carte Wi-Fi)", () => {
    const canvas = new FakeCanvas();
    const m = model({ "11": [2, 2, 5] }, [], true);
    expect(renderSelection(canvas as unknown as HTMLCanvasElement, m, palette, new Set([1]))).toBe(true);
    expect([canvas.width, canvas.height]).toEqual([0, 0]);
    expect(canvas.ctx).toBeUndefined();
  });
});

describe("calque de sélection", () => {
  it("aucune pièce choisie : calque vidé sans dessin", () => {
    const canvas = new FakeCanvas();
    expect(renderSelection(canvas as unknown as HTMLCanvasElement, model({ "1": [2, 2, 10] }), palette, new Set())).toBe(true);
    expect([canvas.width, canvas.height]).toEqual([0, 0]);
  });

  it("pièce choisie : peinte de la couleur de sélection, les autres non", () => {
    const canvas = new FakeCanvas();
    const m = model({ "1": [2, 2, 10], "2": [2, 5, 10] });
    expect(renderSelection(canvas as unknown as HTMLCanvasElement, m, palette, new Set([2]))).toBe(true);
    expect(painted(canvas.ctx!)).toEqual([rgba("#aaaaaa")]);
  });

  it("pièce choisie absente de la carte : rien de peint", () => {
    const canvas = new FakeCanvas();
    expect(renderSelection(canvas as unknown as HTMLCanvasElement, model({ "1": [2, 2, 10] }), palette, new Set([9]))).toBe(true);
    expect(painted(canvas.ctx!)).toEqual([]);
  });
});

describe("tapis", () => {
  it("cases rayées en diagonale, une rayure par case, couleur du tapis", () => {
    const m = model({ "512": [3, 29, 2] });
    const { ctx } = render(m);
    const s = m.scale;
    expect(ctx.strokes).toEqual(["#777777"]);
    // Ligne du haut de l'écran (y = 29 → 0), cases 3 et 4 : de (bas-gauche) à (haut-droite).
    expect(ctx.segments).toEqual([
      [3 * s, s, 4 * s, 0],
      [4 * s, s, 5 * s, 0],
    ]);
  });
});

describe("murs : structure et taches", () => {
  it("mur au bord de la carte (colonne 0) : structure dessinée en couleur de mur", () => {
    const { ctx } = render(model({ "255": [0, 0, 20] }));
    expect(painted(ctx)).toEqual([rgba("#111111")]);
  });

  it("murs hors du cadre (lignes ou colonnes rognées) : ignorés", () => {
    // Cadre rogné de 5 cases de chaque côté : le mur de la ligne 0 et celui au-delà de la colonne 35 sont dehors.
    const size = [0, 0, 0, 0, 40, 30, 50, 0, [5, 5, 5, 5], null];
    const { ctx } = render(model({ "255": [0, 0, 20, 36, 10, 3] }, [], false, size));
    expect(painted(ctx)).toEqual([]);
  });

  it("mur partiellement hors du cadre : seule la partie visible compte (tache de 2 cases)", () => {
    const size = [0, 0, 0, 0, 40, 30, 50, 0, [5, 5, 5, 5], null];
    // Cases 33 à 37 sur la ligne 10 : 33 et 34 visibles (cadre 5..35) → tache.
    const { ctx } = render(model({ "255": [33, 10, 5] }, [], false, size));
    expect(painted(ctx)).toEqual([rgba("#333333")]);
  });

  it("carte rendue deux fois : même dessin des murs (tri gardé en cache)", () => {
    const m = model({ "255": [1, 1, 35, 20, 20, 1] });
    const first = painted(render(m).ctx);
    const second = painted(render(m).ctx);
    expect(first).toEqual([rgba("#333333"), rgba("#111111")]);
    expect(second).toEqual(first);
  });
});

describe("vue 3D", () => {
  const m3d = () => model({ "1": [2, 2, 10], "255": [1, 1, 35] });

  it("marge autour de la carte pour le relief, canvas agrandi d'autant", () => {
    const m = m3d();
    const pad = canvasPadding(m, 2);
    expect(pad).toBe(Math.ceil(2 * m.scale) + 3 * m.scale);
    expect(canvasPadding(m, 0)).toBe(0);
    const { canvas, ctx } = render(m, 2);
    expect(canvas.width).toBe(m.bounds.w * m.scale + 2 * pad);
    expect(ctx.translated).toEqual([[pad, pad]]);
  });

  it("plancher : copie du sol empilée vers le bas (destination-over), en couleur de dalle", () => {
    const m = m3d();
    const { ctx } = render(m, 2);
    const slab = ctx.draws.filter((d) => d.mode === "destination-over");
    const depth = Math.max(2, Math.round(m.scale * 1.5));
    expect(slab.map((d) => [d.x, d.y])).toEqual(Array.from({ length: depth }, (_, i) => [0, i + 1]));
    expect(slab[0].source.ctx!.fills).toContain("#444444");
    // Canvas de travail libérés.
    for (const c of created) expect(c.width * c.height).toBe(0);
  });

  it("relief des murs : côté empilé vers le haut puis dessus à la hauteur du mur", () => {
    const m = m3d();
    const { ctx } = render(m, 2);
    const height = Math.round(2 * m.scale);
    const layer = ctx.draws.filter((d) => d.mode === "source-over" && d.source.ctx?.fills.includes("#111111"));
    expect(layer).toHaveLength(height + 1);
    const last = layer[layer.length - 1];
    expect([last.x, last.y]).toEqual([0, -height]);
    // Sans flou de canvas (Safari, ici l'environnement de test) : pas d'ombre.
    expect(ctx.draws.some((d) => d.filter.startsWith("blur"))).toBe(false);
  });

  it("flou de canvas disponible : ombre floutée et translucide au pied des murs", () => {
    // Le prototype porte « filter » (Chrome, Firefox).
    vi.stubGlobal(
      "CanvasRenderingContext2D",
      class {
        get filter() {
          return "none";
        }
      },
    );
    const m = m3d();
    const { ctx } = render(m, 2);
    const shadow = ctx.draws.filter((d) => d.filter.startsWith("blur"));
    expect(shadow).toHaveLength(1);
    expect(shadow[0]).toMatchObject({ x: m.scale, y: m.scale * 1.5, mode: "source-atop", alpha: 0.35, filter: `blur(${m.scale}px)` });
    // Le contexte retrouve son état après l'ombre.
    expect(ctx.filter).toBe("none");
  });
});

describe("canvas refusés et erreurs", () => {
  it("canvas de taille nulle : considéré comme alloué (rien à vérifier)", () => {
    const canvas = new FakeCanvas();
    canvas.width = 0;
    const ctx = canvas.getContext("2d")!;
    expect(canvasAllocated(ctx as unknown as CanvasRenderingContext2D)).toBe(true);
  });

  it("contexte du canvas de conversion des couleurs refusé : rendu abandonné (false)", async () => {
    // Module neuf : le petit canvas de conversion des couleurs n'existe pas encore.
    vi.resetModules();
    const fresh = await import("../src/map/renderer");
    refuseColorCanvas = true;
    const canvas = new FakeCanvas();
    expect(fresh.renderMap(canvas as unknown as HTMLCanvasElement, model({ "1": [2, 2, 10] }), palette)).toBe(false);
  });

  it("erreur inattendue pendant le rendu : propagée, pas prise pour un refus", () => {
    contextError = new TypeError("panne");
    const canvas = new FakeCanvas();
    expect(() => renderMap(canvas as unknown as HTMLCanvasElement, model({ "1": [2, 2, 10] }), palette)).toThrow("panne");
  });
});
