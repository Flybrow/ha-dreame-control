// Zone de nettoyage à partir d'un objet de la carte : toucher un meuble, une zone nommée ou un
// tapis en mode Zone crée un rectangle qui l'entoure (comme dans l'appli Dreame). Tout en mm
// (repère robot).

import { PX_CARPET, type MapModel, type Polygon } from "./model";
import { MIN_RECT } from "./shapes";

export type Rect = [number, number, number, number];

/** Meuble : centre, taille (mm) et angle (degrés, sens inverse des aiguilles d'une montre). */
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Point dans le rectangle tourné du meuble. */
export const insideBox = (f: Box, x: number, y: number): boolean => {
  const a = rad(f.angle);
  const dx = x - f.x;
  const dy = y - f.y;
  const lx = dx * Math.cos(a) + dy * Math.sin(a);
  const ly = -dx * Math.sin(a) + dy * Math.cos(a);
  return Math.abs(lx) <= f.width / 2 && Math.abs(ly) <= f.height / 2;
};

/** Rectangle droit qui contient le meuble tourné. */
export const boxBounds = (f: Box): Rect => {
  const a = rad(f.angle);
  const hw = Math.abs((f.width / 2) * Math.cos(a)) + Math.abs((f.height / 2) * Math.sin(a));
  const hh = Math.abs((f.width / 2) * Math.sin(a)) + Math.abs((f.height / 2) * Math.cos(a));
  return [f.x - hw, f.y - hh, f.x + hw, f.y + hh];
};

/** Point dans un polygone (règle pair-impair). */
export const insidePolygon = (poly: Polygon, x: number, y: number): boolean => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

const polygonBounds = (poly: Polygon): Rect => {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

const area = ([x0, y0, x1, y1]: Rect) => (x1 - x0) * (y1 - y0);

/** Cases de tapis (repère du robot : y vers le haut) par carte, calculées une fois. */
const carpetCells = new WeakMap<MapModel, Set<number>>();

const cellsOf = (model: MapModel): Set<number> => {
  let cells = carpetCells.get(model);
  if (cells) return cells;
  cells = new Set();
  const runs = model.layers.get(PX_CARPET) ?? [];
  for (let i = 0; i + 2 < runs.length; i += 3) {
    for (let k = 0; k < runs[i + 2]; k++) cells.add(runs[i + 1] * model.width + runs[i] + k);
  }
  carpetCells.set(model, cells);
  return cells;
};

/**
 * Tapis dessiné par cases (détecté par le robot, sans contour) : tout le morceau de tapis
 * touché, de proche en proche. Tolérance d'une case autour du doigt.
 */
const carpetPatchAt = (model: MapModel, x: number, y: number): Rect | null => {
  const cells = cellsOf(model);
  if (!cells.size) return null;
  const w = model.width;
  const cx = Math.floor((x - model.left) / model.grid);
  const cy = Math.floor((y - model.top) / model.grid);
  let start = -1;
  for (let dy = 0; dy <= 1 && start < 0; dy++) {
    for (const [ox, oy] of dy ? [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] : [[0, 0]]) {
      const gx = cx + ox;
      const gy = cy + oy;
      if (gx >= 0 && gx < w && gy >= 0 && gy < model.height && cells.has(gy * w + gx)) {
        start = gy * w + gx;
        break;
      }
    }
  }
  if (start < 0) return null;
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  const seen = new Set([start]);
  const stack = [start];
  while (stack.length) {
    const c = stack.pop()!;
    const gx = c % w;
    const gy = (c - gx) / w;
    minX = Math.min(minX, gx);
    maxX = Math.max(maxX, gx);
    minY = Math.min(minY, gy);
    maxY = Math.max(maxY, gy);
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const nx = gx + ox;
        const ny = gy + oy;
        const n = ny * w + nx;
        if (nx < 0 || nx >= w || ny < 0 || ny >= model.height || seen.has(n) || !cells.has(n)) continue;
        seen.add(n);
        stack.push(n);
      }
    }
  }
  const g = model.grid;
  return [model.left + minX * g, model.top + minY * g, model.left + (maxX + 1) * g, model.top + (maxY + 1) * g];
};

/** Rectangle arrondi au mm, agrandi autour de son centre jusqu'à la taille minimale d'une zone. */
const zoneOf = ([x0, y0, x1, y1]: Rect): Rect => {
  const grow = (a: number, b: number): [number, number] => {
    if (b - a >= MIN_RECT) return [Math.round(a), Math.round(b)];
    const c = (a + b) / 2;
    return [Math.round(c - MIN_RECT / 2), Math.round(c + MIN_RECT / 2)];
  };
  const [ax, bx] = grow(x0, x1);
  const [ay, by] = grow(y0, y1);
  return [ax, ay, bx, by];
};

/**
 * Zone autour de l'objet touché : meuble du robot ou zone de nettoyage nommée, puis tapis à
 * contour (créé à la main ou détecté), puis tapis dessiné par cases. Plusieurs objets sous le
 * doigt : le plus petit (un fauteuil posé sur un tapis). `null` : aucun objet ici.
 */
export const objectZoneAt = (model: MapModel, zones: readonly Box[], x: number, y: number): Rect | null => {
  const furnitures = [...model.furnitures, ...zones].filter((f) => insideBox(f, x, y)).map(boxBounds);
  const polygons = [...(model.carpets ?? []).filter((_, i) => !model.carpetHidden[i]), ...model.detectedCarpets]
    .filter((p) => insidePolygon(p, x, y))
    .map(polygonBounds);
  const touched = furnitures.length ? furnitures : polygons;
  if (touched.length) return zoneOf(touched.reduce((best, r) => (area(r) < area(best) ? r : best)));
  const patch = carpetPatchAt(model, x, y);
  return patch ? zoneOf(patch) : null;
};

/** Zone nommée, meuble ou tapis de la carte, avec la zone qui l'entoure (liste du mode Zone). */
export interface MapObject {
  kind: "zone" | "furniture" | "carpet";
  /** Type de meuble (appli Dreame) ; 0 sinon. */
  type: number;
  /** Nom d'une zone de nettoyage nommée. */
  name?: string;
  /** Pièce où se trouve son centre (0 : hors des pièces). */
  room: number;
  /** Zone de nettoyage : la même que celle créée en le touchant seul. */
  zone: Rect;
}

/**
 * Zones de nettoyage nommées (d'abord, dans leur ordre), puis meubles du robot et tapis à
 * contour (dessinés ou détectés) dans l'ordre des pièces puis de gauche à droite. Les tapis
 * dessinés par cases n'y sont pas (pas d'objet distinct à nommer) : ils se touchent sur la carte.
 */
export const mapObjects = (model: MapModel, zones: readonly (Box & { name: string })[]): MapObject[] => {
  const roomOf = (x: number, y: number) => model.roomAt(...model.toScreen(x, y));
  const named = zones.map((z): MapObject => ({ kind: "zone", type: 0, name: z.name, room: roomOf(z.x, z.y), zone: zoneOf(boxBounds(z)) }));
  const furnitures = model.furnitures.map((f): MapObject => ({ kind: "furniture", type: f.type, room: roomOf(f.x, f.y), zone: zoneOf(boxBounds(f)) }));
  const carpets = [...(model.carpets ?? []).filter((_, i) => !model.carpetHidden[i]), ...model.detectedCarpets].map((p): MapObject => {
    const r = polygonBounds(p);
    return { kind: "carpet", type: 0, room: roomOf((r[0] + r[2]) / 2, (r[1] + r[3]) / 2), zone: zoneOf(r) };
  });
  const order = new Map(model.rooms.map((r, i) => [r.id, i]));
  const rank = (o: MapObject) => order.get(o.room) ?? Number.MAX_SAFE_INTEGER;
  return [...named, ...[...furnitures, ...carpets].sort((a, b) => rank(a) - rank(b) || a.zone[0] - b.zone[0] || a.zone[1] - b.zone[1])];
};

/** La zone de l'objet est-elle déjà choisie (même rectangle, au mm près) ? */
export const hasZone = (zones: ReadonlyArray<{ points: readonly number[] }>, zone: Rect): boolean =>
  zones.some((z) => z.points.every((v, i) => Math.round(v) === zone[i]));
