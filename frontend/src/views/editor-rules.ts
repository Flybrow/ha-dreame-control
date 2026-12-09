// Éditeur de carte : conversions carte ↔ formes et comparaisons (sans interface : testées à part).

import type { Restrictions } from "../api";
import type { MapModel, Polygon } from "../map/model";
import { newShapeId, normalized, type Shape, type ShapeStyle } from "../map/shapes";
import { carpetMetaOf, carpetsPayload } from "./carpet-rules";
import type { LocalFurniture } from "../map/local-map";

const bbox = (poly: Polygon): [number, number, number, number] => {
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

const localCorners = (f: LocalFurniture): Quad => {
  const x0 = Math.round(f.x - f.width / 2);
  const y0 = Math.round(f.y - f.height / 2);
  return [x0, y0, x0 + Math.round(f.width), y0 + Math.round(f.height)];
};

/** Meuble gardé par HA, en forme éditable (marqué `local` : jamais envoyé au robot). */
const localFurnitureShape = (f: LocalFurniture): Shape => ({
  id: newShapeId(),
  kind: "rect",
  style: "furniture",
  // Coins arrondis puis taille ajoutée telle quelle : l'aller-retour centre ↔ coins est exact
  // (un meuble non touché n'est jamais réécrit à 1 mm près).
  points: localCorners(f),
  meta: { local: 1, type: f.type, angle: f.angle },
});

/**
 * Formes de la carte. Meubles : ceux du robot s'il les gère, sinon ceux gardés par HA
 * (`local`) pour cet étage.
 */
export const shapesFromModel = (model: MapModel, local: readonly LocalFurniture[] = []): Shape[] => [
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
  ...(model.furnituresSupported ? [] : local.map(localFurnitureShape)),
];

/** Meubles au format du service vacuum_set_furniture (expérimental). */
const furnituresOf = (shapes: Shape[]) =>
  shapes
    .filter((s) => s.style === "furniture" && !s.meta?.local)
    .map((s) => {
      const [x0, y0, x1, y1] = normalized(s);
      const m = s.meta ?? {};
      return [m.furnitureId ?? -1, m.type ?? 4, m.segmentId ?? 0, x1 - x0, y1 - y0, Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), m.angle ?? 0, m.scale ?? 1, m.editType ?? 0, 1];
    });

/** Meubles gardés par HA : centre, taille et angle (mm, degrés). */
const localFurnituresOf = (shapes: Shape[]): LocalFurniture[] =>
  shapes
    .filter((s) => s.style === "furniture" && s.meta?.local)
    .map((s) => {
      const [x0, y0, x1, y1] = normalized(s);
      return { type: s.meta?.type ?? 4, x: (x0 + x1) / 2, y: (y0 + y1) / 2, width: x1 - x0, height: y1 - y0, angle: s.meta?.angle ?? 0 };
    });

/** Tapis et seuils : envoyés par les services dédiés (modèles compatibles). Meubles gardés par HA à part. */
export const extrasOf = (shapes: Shape[], model?: MapModel) => ({
  carpets: carpetsPayload(shapes, model),
  thresholds: shapes.filter((s) => s.style === "threshold").map(normalized),
  curtains: shapes.filter((s) => s.style === "curtain").map(normalized),
  furnitures: furnituresOf(shapes),
  localFurnitures: localFurnituresOf(shapes),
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
