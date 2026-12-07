// Dessin des cases de la carte (sols, pièces, murs, tapis) sur un canvas.

import { MapModel, PX_CARPET, PX_OBSTACLE_WALL, PX_WALL, pixelKind } from "./model";
import { cssColorToRgba, type Palette } from "./palette";
import { toCanvasVector } from "./screen-vector";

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
  switch (pixelKind(type)) {
    case "room": {
      if (selected.has(type)) return palette.selected;
      const index = roomColors.get(type) ?? type;
      return palette.rooms[index % palette.rooms.length];
    }
    case "floor":
      return palette.floor;
    // Murs (dessinés à part, par-dessus), tapis (rayures) et bords non dessinés.
    default:
      return null;
  }
};

/**
 * Types de case par passe de dessin : sols et pièces (couleur par type), murs (dont
 * les murs rattachés à une pièce, 100 + n, comme l'amont). Carte Wi-Fi : les codes y
 * sont des niveaux de signal (mur = 2), tout passe par la couleur du type.
 */
export const layerPasses = (model: MapModel): { floors: number[]; walls: number[] } => {
  const floors: number[] = [];
  const walls: number[] = [];
  for (const type of model.layers.keys()) {
    if (model.wifi) {
      if (type !== PX_CARPET) floors.push(type);
      continue;
    }
    const kind = pixelKind(type);
    if (kind === "wall") walls.push(type);
    else if (kind === "room" || kind === "floor") floors.push(type);
  }
  return { floors, walls };
};

/** Canvas refusé par le navigateur (mémoire saturée, iOS) : le rendu est abandonné puis retenté. */
class CanvasUnavailable extends Error {}

/**
 * Vérifie que la mémoire du canvas a bien été allouée. Sous WebKit (iOS), agrandir un
 * canvas qui a déjà un contexte peut échouer sans bruit : `getContext` rend l'ancien
 * contexte et les dessins ne font rien. Un pixel témoin, peint puis relu, le révèle.
 */
export const canvasAllocated = (ctx: CanvasRenderingContext2D): boolean => {
  const { width, height } = ctx.canvas;
  if (width < 1 || height < 1) return true;
  const x = width - 1;
  const y = height - 1;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.filter = "none";
  ctx.fillStyle = "#fff";
  ctx.fillRect(x, y, 1, 1);
  const ok = ctx.getImageData(x, y, 1, 1).data[3] === 255;
  ctx.clearRect(x, y, 1, 1);
  ctx.restore();
  return ok;
};

/** Contexte d'un canvas déjà dimensionné ; refusé (null) ou non alloué → rendu abandonné. */
const context2d = (canvas: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings): CanvasRenderingContext2D => {
  const ctx = canvas.getContext("2d", options);
  if (!ctx || !canvasAllocated(ctx)) throw new CanvasUnavailable();
  return ctx;
};

/** Canvas minuscule (jamais agrandi) pour convertir les couleurs CSS. */
let colorCanvas: HTMLCanvasElement | undefined;

const toRgba = (color: string): [number, number, number, number] => {
  if (!colorCanvas) {
    colorCanvas = document.createElement("canvas");
    colorCanvas.width = colorCanvas.height = 1;
  }
  const ctx = colorCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new CanvasUnavailable();
  return cssColorToRgba(ctx, color);
};

/**
 * Dessine un ensemble de cases d'une même couleur avec des contours lisses :
 * masque à 1 px par case, agrandi avec interpolation, puis seuil à 50 %.
 * Les marches d'escalier deviennent des diagonales, les angles s'arrondissent.
 */
const drawSmooth = (target: CanvasRenderingContext2D, layers: number[][], model: MapModel, color: string): void => {
  const { x: bx, y: by } = model.bounds;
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

  // Canvas de travail neufs à chaque passe (un canvas réutilisé puis agrandi peut être
  // refusé sans bruit), libérés à la fin même en cas d'échec.
  const mask = document.createElement("canvas");
  const big = document.createElement("canvas");
  try {
    drawSmoothWith(target, layers, model, color, mask, big, { x0, y0, w, h });
  } finally {
    mask.width = mask.height = 0;
    big.width = big.height = 0;
  }
};

const drawSmoothWith = (
  target: CanvasRenderingContext2D,
  layers: number[][],
  model: MapModel,
  color: string,
  mask: HTMLCanvasElement,
  big: HTMLCanvasElement,
  { x0, y0, w, h }: { x0: number; y0: number; w: number; h: number },
): void => {
  const { x: bx, y: by } = model.bounds;
  const s = model.scale;
  mask.width = w;
  mask.height = h;
  const mctx = context2d(mask);
  mctx.fillStyle = "#fff";
  for (const runs of layers) {
    for (let i = 0; i + 2 < runs.length; i += 3) {
      const sy = model.height - 1 - runs[i + 1] - by;
      mctx.fillRect(runs[i] - bx - x0, sy - y0, runs[i + 2], 1);
    }
  }

  big.width = w * s;
  big.height = h * s;
  const bctx = context2d(big, { willReadFrequently: true });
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

const NO_SELECTION: ReadonlySet<number> = new Set();

/**
 * Marge (px) autour de la carte en vue 3D : le relief des murs dépasse vers le
 * haut et l'épaisseur du plancher vers le bas ; sans elle, ils seraient coupés.
 */
export const canvasPadding = (model: MapModel, relief: number): number =>
  relief > 0 ? Math.ceil(relief * model.scale) + 3 * model.scale : 0;

const prepare = (canvas: HTMLCanvasElement, model: MapModel, relief: number): CanvasRenderingContext2D | null => {
  const { w, h } = model.bounds;
  const pad = canvasPadding(model, relief);
  canvas.width = w * model.scale + 2 * pad;
  canvas.height = h * model.scale + 2 * pad;
  const ctx = canvas.getContext("2d");
  // Canvas affiché, gardé d'un rendu à l'autre : son agrandissement peut échouer sans bruit.
  if (!ctx || !canvasAllocated(ctx)) return null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.translate(pad, pad);
  return ctx;
};

/** Murs triés (structure / petites taches) : calcul coûteux, gardé par carte. */
const wallsCache = new WeakMap<MapModel, { structure: number[]; specks: number[] }>();

const wallsOf = (model: MapModel) => {
  let walls = wallsCache.get(model);
  if (!walls) {
    const types = model.wifi ? [PX_WALL, PX_OBSTACLE_WALL] : layerPasses(model).walls;
    const layers = types.map((t) => model.layers.get(t)).filter((r): r is number[] => !!r);
    walls = splitWalls(layers, model);
    wallsCache.set(model, walls);
  }
  return walls;
};

/**
 * Murs par-dessus le reste : petites taches discrètes, structure à plat ou en relief.
 * `specksOnlyOver` (calque de sélection) : les taches, translucides, ne sont redessinées
 * que sur ce qui est déjà peint dans ce calque (les pièces choisies) ; ailleurs elles
 * s'ajouteraient à celles de la carte et s'assombriraient.
 */
const drawWalls = (ctx: CanvasRenderingContext2D, model: MapModel, palette: Palette, relief: number, specksOnlyOver = false) => {
  const { structure, specks } = wallsOf(model);
  if (specks.length) {
    ctx.save();
    if (specksOnlyOver) ctx.globalCompositeOperation = "source-atop";
    drawSmooth(ctx, [specks], model, palette.speck);
    ctx.restore();
  }
  if (structure.length && relief > 0) drawRelief(ctx, [structure], model, palette, relief);
  else if (structure.length) drawSmooth(ctx, [structure], model, palette.wall);
};

/** Exécute un rendu ; false si un canvas a été refusé (rien n'est mémorisé, nouvel essai plus tard). */
const attempt = (draw: () => void): boolean => {
  try {
    draw();
    return true;
  } catch (err) {
    if (err instanceof CanvasUnavailable) return false;
    throw err;
  }
};

/**
 * Calque de sélection, posé sur la carte : pièces choisies, puis les mêmes murs
 * par-dessus (identiques à ceux de la carte, donc le relief 3D reste devant).
 * Changer la sélection ne redessine plus toute la carte.
 */
export const renderSelection = (
  canvas: HTMLCanvasElement,
  model: MapModel,
  palette: Palette,
  selected: ReadonlySet<number>,
  relief = 0,
): boolean => {
  if (!selected.size || model.wifi) {
    canvas.width = canvas.height = 0;
    return true;
  }
  return attempt(() => {
    const ctx = prepare(canvas, model, relief);
    if (!ctx) throw new CanvasUnavailable();
    // Sols des pièces choisies seulement (leurs murs, 100 + n, restent des murs).
    const runs = layerPasses(model)
      .floors.filter((type) => pixelKind(type) === "room" && selected.has(type))
      .map((type) => model.layers.get(type)!);
    if (runs.length) drawSmooth(ctx, runs, model, palette.selected);
    drawWalls(ctx, model, palette, relief, true);
  });
};

/**
 * Dessine les couches dans l'ordre : sols et pièces, tapis, puis murs par-dessus.
 * @param relief hauteur des murs en cases (vue 3D) ; 0 = vue de dessus.
 */
export const renderMap = (canvas: HTMLCanvasElement, model: MapModel, palette: Palette, relief = 0): boolean =>
  attempt(() => drawMap(canvas, model, palette, relief));

const drawMap = (canvas: HTMLCanvasElement, model: MapModel, palette: Palette, relief: number): void => {
  const ctx = prepare(canvas, model, relief);
  if (!ctx) throw new CanvasUnavailable();
  const selected = NO_SELECTION;

  const roomColors = new Map(model.rooms.map((r) => [r.id, r.colorIndex]));
  // Regroupement par couleur : une passe de lissage par couleur.
  const floors = new Map<string, number[][]>();
  for (const type of layerPasses(model).floors) {
    const runs = model.layers.get(type)!;
    const color = colorForType(type, model, palette, selected, roomColors);
    if (!color) continue;
    if (!floors.has(color)) floors.set(color, []);
    floors.get(color)!.push(runs);
  }
  for (const [color, layers] of floors) drawSmooth(ctx, layers, model, color);
  if (relief > 0) drawSlab(ctx, model, palette);
  const carpet = model.layers.get(PX_CARPET);
  if (carpet) drawCarpet(ctx, carpet, model, palette.carpet);
  // Murs : la structure d'un côté, les petites taches isolées (pieds de meubles) de l'autre.
  drawWalls(ctx, model, palette, relief);
};

/** Taille (cases) sous laquelle un morceau de mur isolé est un obstacle (pied de chaise, de table…). */
const SPECK_MAX_CELLS = 12;

/**
 * Sépare les murs en « structure » (morceaux assez grands) et en petites taches
 * isolées, par composantes connexes (8 voisins) sur la grille des cases.
 * Les deux sorties sont au format des couches : [x, y, longueur, …].
 */
const splitWalls = (walls: number[][], model: MapModel): { structure: number[]; specks: number[] } => {
  const { x: bx, y: by, w, h } = model.bounds;
  const grid = new Uint8Array(w * h);
  for (const runs of walls) {
    for (let i = 0; i + 2 < runs.length; i += 3) {
      const gy = model.height - 1 - runs[i + 1] - by;
      if (gy < 0 || gy >= h) continue;
      for (let c = 0; c < runs[i + 2]; c++) {
        const gx = runs[i] + c - bx;
        if (gx >= 0 && gx < w) grid[gy * w + gx] = 1;
      }
    }
  }
  // 0 = vide, 1 = mur non classé, 2 = structure, 3 = tache.
  const stack: number[] = [];
  const cells: number[] = [];
  for (let start = 0; start < grid.length; start++) {
    if (grid[start] !== 1) continue;
    cells.length = 0;
    stack.push(start);
    grid[start] = 4;
    while (stack.length) {
      const k = stack.pop()!;
      cells.push(k);
      const kx = k % w;
      const ky = (k - kx) / w;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = kx + dx;
          const ny = ky + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const n = ny * w + nx;
          if (grid[n] === 1) {
            grid[n] = 4;
            stack.push(n);
          }
        }
      }
    }
    const kind = cells.length <= SPECK_MAX_CELLS ? 3 : 2;
    for (const k of cells) grid[k] = kind;
  }
  const toRuns = (kind: number) => {
    const out: number[] = [];
    for (let gy = 0; gy < h; gy++) {
      let gx = 0;
      while (gx < w) {
        if (grid[gy * w + gx] !== kind) {
          gx++;
          continue;
        }
        const startX = gx;
        while (gx < w && grid[gy * w + gx] === kind) gx++;
        out.push(startX + bx, model.height - 1 - (gy + by), gx - startX);
      }
    }
    return out;
  };
  return { structure: toRuns(2), specks: toRuns(3) };
};

/**
 * Vue 3D : épaisseur du plancher, visible à l'avant (sous les pièces), pour
 * détacher le logement du fond comme une maquette.
 */
const drawSlab = (ctx: CanvasRenderingContext2D, model: MapModel, palette: Palette) => {
  const floor = document.createElement("canvas");
  try {
    floor.width = ctx.canvas.width;
    floor.height = ctx.canvas.height;
    const fctx = context2d(floor);
    fctx.drawImage(ctx.canvas, 0, 0);
    fctx.globalCompositeOperation = "source-in";
    fctx.fillStyle = palette.slab;
    fctx.fillRect(0, 0, floor.width, floor.height);
    const depth = Math.max(2, Math.round(model.scale * 1.5));
    // Épaisseur vers le BAS de l'écran, quelle que soit la rotation de la carte.
    const [dx, dy] = toCanvasVector(model.rotation, 0, 1);
    ctx.save();
    // La copie contient déjà la marge du canvas : pas de décalage en plus.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-over";
    for (let i = 1; i <= depth; i++) ctx.drawImage(floor, dx * i, dy * i);
    ctx.restore();
  } finally {
    // Libéré même si un contexte est refusé (mémoire iOS déjà tendue).
    floor.width = floor.height = 0;
  }
};

/**
 * Flou de canvas (`ctx.filter`) pris en charge ? Absent de Safari : y affecter une valeur
 * crée une simple propriété, sans effet sur le dessin.
 */
export const canvasFilterSupported = (
  proto: object | undefined = typeof CanvasRenderingContext2D === "undefined" ? undefined : CanvasRenderingContext2D.prototype,
): boolean => !!proto && "filter" in proto;

/**
 * Murs en relief pour la vue inclinée : le côté est empilé vers le haut de la
 * carte (le fond, une fois inclinée), puis le dessus est posé à la hauteur du mur.
 */
const drawRelief = (ctx: CanvasRenderingContext2D, walls: number[][], model: MapModel, palette: Palette, relief: number) => {
  const layer = document.createElement("canvas");
  const shade = document.createElement("canvas");
  try {
    layer.width = ctx.canvas.width;
    layer.height = ctx.canvas.height;
    const lctx = context2d(layer);
    drawSmooth(lctx, walls, model, palette.wallSide);
    const height = Math.round(relief * model.scale);
    // Relief vers le HAUT de l'écran et ombre vers l'avant, quelle que soit la rotation
    // de la carte (le canvas est tourné à l'affichage : rotation inverse ici).
    const [ux, uy] = toCanvasVector(model.rotation, 0, -1);
    const [sx, sy] = toCanvasVector(model.rotation, model.scale, model.scale * 1.5);
    // Ombre douce au pied des murs, côté avant : donne la profondeur et sépare murs et sol.
    // Sans flou de canvas (Safari) : pas d'ombre plutôt qu'une copie décalée à bords nets.
    if (canvasFilterSupported()) {
      ctx.save();
      ctx.filter = `blur(${Math.max(1, model.scale)}px)`;
      ctx.globalAlpha = 0.35;
      ctx.globalCompositeOperation = "source-atop";
      shade.width = layer.width;
      shade.height = layer.height;
      const sctx = context2d(shade);
      sctx.drawImage(layer, 0, 0);
      sctx.globalCompositeOperation = "source-in";
      sctx.fillStyle = "#000";
      sctx.fillRect(0, 0, shade.width, shade.height);
      ctx.drawImage(shade, sx, sy);
      ctx.restore();
      shade.width = shade.height = 0;
    }
    for (let i = 0; i < height; i++) ctx.drawImage(layer, ux * i, uy * i);
    lctx.globalCompositeOperation = "source-in";
    lctx.fillStyle = palette.wall;
    lctx.fillRect(0, 0, layer.width, layer.height);
    ctx.drawImage(layer, ux * height, uy * height);
  } finally {
    // Libérés même si un contexte est refusé (mémoire iOS déjà tendue).
    layer.width = layer.height = 0;
    shade.width = shade.height = 0;
  }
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
