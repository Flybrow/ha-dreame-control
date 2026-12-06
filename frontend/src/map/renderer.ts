// Dessin des cases de la carte (sols, pièces, murs, tapis) sur un canvas.

import { MapModel, PX_CARPET, PX_FLOOR, PX_NEW_SEGMENT, PX_OBSTACLE_WALL, PX_UNKNOWN, PX_WALL, roomOfPixel } from "./model";
import type { Palette } from "./palette";

const colorForType = (
  type: number,
  model: MapModel,
  palette: Palette,
  selected: ReadonlySet<number>,
  roomColors: Map<number, number>,
): string | null => {
  // Carte Wi-Fi : 10 non couvert → 14 excellent ; le code 2 y désigne les murs.
  if (model.wifi) {
    const wifi: Record<number, string> = { 2: palette.wall, 10: "#9e9e9e", 11: "#e53935", 12: "#fb8c00", 13: "#c0ca33", 14: "#43a047" };
    return wifi[type] ?? null;
  }
  const room = roomOfPixel(type);
  if (room) {
    if (selected.has(room)) return palette.selected;
    const index = roomColors.get(room) ?? room;
    return palette.rooms[index % palette.rooms.length];
  }
  switch (type) {
    case PX_WALL:
    case PX_OBSTACLE_WALL:
      return palette.wall;
    case PX_FLOOR:
    case PX_NEW_SEGMENT:
    case PX_UNKNOWN:
      return palette.floor;
    default:
      return model.layers.has(type) && type < 250 ? palette.floor : null;
  }
};

// Canvas de travail réutilisés d'un rendu à l'autre.
let maskCanvas: HTMLCanvasElement | undefined;
let bigCanvas: HTMLCanvasElement | undefined;

const toRgba = (color: string): [number, number, number, number] => {
  const ctx = (maskCanvas ??= document.createElement("canvas")).getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillStyle = color;
  const v = String(ctx.fillStyle);
  if (v.startsWith("#")) {
    const n = parseInt(v.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
  }
  const [r, g, b, a = "1"] = (v.match(/rgba?\(([^)]+)\)/)?.[1] ?? "0,0,0,1").split(",").map((s) => s.trim());
  return [Number(r), Number(g), Number(b), Math.round(Number(a) * 255)];
};

/**
 * Dessine un ensemble de cases d'une même couleur avec des contours lisses :
 * masque à 1 px par case, agrandi avec interpolation, puis seuil à 50 %.
 * Les marches d'escalier deviennent des diagonales, les angles s'arrondissent.
 */
const drawSmooth = (target: CanvasRenderingContext2D, layers: number[][], model: MapModel, color: string): void => {
  const { x: bx, y: by } = model.bounds;
  const s = model.scale;
  // Zone utile de la couche (marge d'une case pour l'interpolation).
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const runs of layers) {
    for (let i = 0; i + 2 < runs.length; i += 3) {
      const sy = model.height - 1 - runs[i + 1] - by;
      const sx = runs[i] - bx;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx + runs[i + 2]);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy + 1);
    }
  }
  if (x0 === Infinity) return;
  x0 -= 1; y0 -= 1; x1 += 1; y1 += 1;
  const w = x1 - x0;
  const h = y1 - y0;

  const mask = (maskCanvas ??= document.createElement("canvas"));
  mask.width = w;
  mask.height = h;
  const mctx = mask.getContext("2d")!;
  mctx.fillStyle = "#fff";
  for (const runs of layers) {
    for (let i = 0; i + 2 < runs.length; i += 3) {
      const sy = model.height - 1 - runs[i + 1] - by;
      mctx.fillRect(runs[i] - bx - x0, sy - y0, runs[i + 2], 1);
    }
  }

  const big = (bigCanvas ??= document.createElement("canvas"));
  big.width = w * s;
  big.height = h * s;
  const bctx = big.getContext("2d", { willReadFrequently: true })!;
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = "high";
  bctx.drawImage(mask, 0, 0, w * s, h * s);

  const [r, g, b, a] = toRgba(color);
  const img = bctx.getImageData(0, 0, big.width, big.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] >= 128) {
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
      d[i + 3] = a;
    } else {
      d[i + 3] = 0;
    }
  }
  bctx.putImageData(img, 0, 0);
  target.drawImage(big, x0 * s, y0 * s);
};

/**
 * Dessine les couches dans l'ordre : sols et pièces, tapis, puis murs par-dessus.
 * @param relief hauteur des murs en cases (vue 3D) ; 0 = vue de dessus.
 */
export const renderMap = (
  canvas: HTMLCanvasElement,
  model: MapModel,
  palette: Palette,
  selected: ReadonlySet<number>,
  relief = 0,
): void => {
  const { w, h } = model.bounds;
  const s = model.scale;
  canvas.width = w * s;
  canvas.height = h * s;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const roomColors = new Map(model.rooms.map((r) => [r.id, r.colorIndex]));
  // Regroupement par couleur : une passe de lissage par couleur.
  const floors = new Map<string, number[][]>();
  const walls: number[][] = [];
  for (const [type, runs] of model.layers) {
    if (type === PX_CARPET) continue;
    if (type === PX_WALL || type === PX_OBSTACLE_WALL) {
      walls.push(runs);
      continue;
    }
    const color = colorForType(type, model, palette, selected, roomColors);
    if (!color) continue;
    if (!floors.has(color)) floors.set(color, []);
    floors.get(color)!.push(runs);
  }
  for (const [color, layers] of floors) drawSmooth(ctx, layers, model, color);
  const carpet = model.layers.get(PX_CARPET);
  if (carpet) drawCarpet(ctx, carpet, model, palette.carpet);
  if (walls.length && relief > 0) drawRelief(ctx, walls, model, palette, relief);
  else if (walls.length) drawSmooth(ctx, walls, model, palette.wall);
  // Libère la mémoire des canvas de travail (ils gardaient la plus grande image).
  for (const c of [maskCanvas, bigCanvas]) if (c) c.width = c.height = 0;
};

/**
 * Murs en relief pour la vue inclinée : le côté est empilé vers le haut de la
 * carte (le fond, une fois inclinée), puis le dessus est posé à la hauteur du mur.
 */
const drawRelief = (ctx: CanvasRenderingContext2D, walls: number[][], model: MapModel, palette: Palette, relief: number) => {
  const layer = document.createElement("canvas");
  layer.width = ctx.canvas.width;
  layer.height = ctx.canvas.height;
  const lctx = layer.getContext("2d")!;
  drawSmooth(lctx, walls, model, palette.wallSide);
  const height = Math.round(relief * model.scale);
  for (let i = 0; i < height; i++) ctx.drawImage(layer, 0, -i);
  lctx.globalCompositeOperation = "source-in";
  lctx.fillStyle = palette.wall;
  lctx.fillRect(0, 0, layer.width, layer.height);
  ctx.drawImage(layer, 0, -height);
  layer.width = layer.height = 0;
};

/** Tapis : cases rayées en diagonale. */
const drawCarpet = (ctx: CanvasRenderingContext2D, runs: number[], model: MapModel, color: string) => {
  const { x: bx, y: by } = model.bounds;
  const s = model.scale;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i + 2 < runs.length; i += 3) {
    const py = (model.height - 1 - runs[i + 1] - by) * s;
    for (let c = 0; c < runs[i + 2]; c++) {
      const px = (runs[i] + c - bx) * s;
      ctx.moveTo(px, py + s);
      ctx.lineTo(px + s, py);
    }
  }
  ctx.stroke();
};
