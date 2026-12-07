// Éditeur de carte : conversions carte ↔ formes et comparaisons (sans interface : testées à part).

import type { Restrictions } from "../api";
import type { MapModel, Polygon } from "../map/model";
import { newShapeId, normalized, type Shape, type ShapeStyle } from "../map/shapes";
import { carpetMetaOf, carpetsPayload } from "./carpet-rules";

export const bbox = (poly: Polygon): [number, number, number, number] => {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

export type Quad = [number, number, number, number];

export const shapesFromRestrictions = (r: Restrictions): Shape[] => [
  ...r.zones.map((p): Shape => ({ id: newShapeId(), kind: "rect", style: "no-go", points: p.slice(0, 4) as Quad })),
  ...r.no_mops.map((p): Shape => ({ id: newShapeId(), kind: "rect", style: "no-mop", points: p.slice(0, 4) as Quad })),
  ...r.walls.map((p): Shape => ({ id: newShapeId(), kind: "line", style: "wall", points: p.slice(0, 4) as Quad })),
];

export const shapesFromModel = (model: MapModel): Shape[] => [
  ...shapesFromRestrictions({ zones: model.noGo.map(bbox), no_mops: model.noMop.map(bbox), walls: model.walls }),
  // Identifiant et ellipse gardés : un tapis non modifié garde ses réglages sur le robot.
  ...(model.carpets ?? []).map((p, i): Shape => ({ id: newShapeId(), kind: "rect", style: "carpet", points: bbox(p), meta: carpetMetaOf(model, i) })),
  ...(model.virtualThresholds ?? []).map((l): Shape => ({ id: newShapeId(), kind: "line", style: "threshold", points: l.slice(0, 4) as Quad })),
  ...(model.curtains ?? []).map((l): Shape => ({ id: newShapeId(), kind: "line", style: "curtain", points: l.slice(0, 4) as Quad })),
  ...model.furnitures.map(
    (f): Shape => ({
      id: newShapeId(),
      kind: "rect",
      style: "furniture",
      points: [f.x - f.width / 2, f.y - f.height / 2, f.x + f.width / 2, f.y + f.height / 2].map(Math.round) as Quad,
      meta: { type: f.type, angle: f.angle, scale: f.scale, segmentId: f.segmentId, furnitureId: f.furnitureId, editType: f.editType },
    }),
  ),
];

/** Meubles au format du service vacuum_set_furniture (expérimental). */
export const furnituresOf = (shapes: Shape[]) =>
  shapes
    .filter((s) => s.style === "furniture")
    .map((s) => {
      const [x0, y0, x1, y1] = normalized(s);
      const m = s.meta ?? {};
      return [m.furnitureId ?? -1, m.type ?? 4, m.segmentId ?? 0, x1 - x0, y1 - y0, Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), m.angle ?? 0, m.scale ?? 1, m.editType ?? 0, 1];
    });

/** Tapis et seuils : envoyés par les services dédiés (modèles compatibles). */
export const extrasOf = (shapes: Shape[], model?: MapModel) => ({
  carpets: carpetsPayload(shapes, model),
  thresholds: shapes.filter((s) => s.style === "threshold").map(normalized),
  curtains: shapes.filter((s) => s.style === "curtain").map(normalized),
  furnitures: furnituresOf(shapes),
});

export const toRestrictions = (shapes: Shape[]): Restrictions => {
  const of = (style: ShapeStyle) => shapes.filter((s) => s.style === style).map(normalized);
  return { walls: of("wall"), zones: of("no-go"), no_mops: of("no-mop") };
};

export const RESTRICTION_STYLES: ShapeStyle[] = ["no-go", "no-mop", "wall"];

export const sameRestrictions = (a: Restrictions, b: Restrictions) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Les zones à enregistrer diffèrent-elles de celles de la carte ? Sans carte : oui (rien à
 * comparer, on envoie). Comparaison sur la même forme que l'éditeur (rectangles normalisés).
 */
export const restrictionsChanged = (model: MapModel | undefined, data: Restrictions): boolean =>
  !model || !sameRestrictions(toRestrictions(shapesFromModel(model)), data);
