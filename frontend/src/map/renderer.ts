// Dessin des cases de la carte (sols, pièces, murs, tapis) sur un canvas.

import { MapModel, PX_CARPET, PX_FLOOR, PX_NEW_SEGMENT, PX_OBSTACLE_WALL, PX_UNKNOWN, PX_WALL, roomOfPixel } from "./model";
import type { Palette } from "./palette";

/** Pixels de canvas par case : assez pour un rendu net une fois zoomé. */
export const RENDER_SCALE = 4;

const colorForType = (
  type: number,
  model: MapModel,
  palette: Palette,
  selected: ReadonlySet<number>,
  roomColors: Map<number, number>,
): string | null => {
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

/** Dessine les couches dans l'ordre : sols et pièces, tapis, puis murs par-dessus. */
export const renderMap = (
  canvas: HTMLCanvasElement,
  model: MapModel,
  palette: Palette,
  selected: ReadonlySet<number>,
): void => {
  const { x: bx, y: by, w, h } = model.bounds;
  const s = RENDER_SCALE;
  canvas.width = w * s;
  canvas.height = h * s;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const roomColors = new Map(model.rooms.map((r) => [r.id, r.colorIndex]));
  const order = [...model.layers.keys()].sort((a, b) => {
    const rank = (t: number) => (t === PX_WALL || t === PX_OBSTACLE_WALL ? 3 : t === PX_CARPET ? 2 : 1);
    return rank(a) - rank(b);
  });

  for (const type of order) {
    const runs = model.layers.get(type)!;
    if (type === PX_CARPET) {
      drawCarpet(ctx, runs, model, palette.carpet);
      continue;
    }
    const color = colorForType(type, model, palette, selected, roomColors);
    if (!color) continue;
    ctx.fillStyle = color;
    for (let i = 0; i + 2 < runs.length; i += 3) {
      const sy = model.height - 1 - runs[i + 1] - by;
      ctx.fillRect((runs[i] - bx) * s, sy * s, runs[i + 2] * s, s);
    }
  }
};

/** Tapis : cases rayées en diagonale. */
const drawCarpet = (ctx: CanvasRenderingContext2D, runs: number[], model: MapModel, color: string) => {
  const { x: bx, y: by } = model.bounds;
  const s = RENDER_SCALE;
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
