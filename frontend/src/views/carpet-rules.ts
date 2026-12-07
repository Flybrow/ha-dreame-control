// Tapis créés à la main : ce qu'il faut renvoyer au robot pour qu'un tapis non modifié
// garde tous ses réglages. Sans interface : testé à part.
//
// Format de l'amont (vacuum_set_carpet_area, map.py set_carpet_area) :
// [x0, y0, x1, y1, id, ellipse, type]. Sans identifiant (ou -1), l'amont crée un nouveau
// tapis : nouvel identifiant, type « tapis » par défaut, réglages de nettoyage perdus.
// On envoie les 7 valeurs, avec le type connu du tapis (7 « tapis » si inconnu) : l'amont
// garde alors exactement le type d'origine (5, 6 et 8 repris, sinon 7). Avec 6 valeurs, il
// relirait le type du tapis existant, qui peut être absent : il enverrait alors un type nul.
// Franges et masquage sont toujours repris par l'amont d'après l'identifiant.

import type { MapModel, Polygon } from "../map/model";
import { normalized, type Shape } from "../map/shapes";

/** Identifiant envoyé pour un tapis nouveau : l'amont en attribue un. */
export const NEW_CARPET_ID = -1;
/** Type par défaut de l'amont (« tapis ») : nouveau tapis ou type inconnu. */
export const DEFAULT_CARPET_TYPE = 7;

const centroid = (p: Polygon): [number, number] => [
  p.reduce((a, q) => a + q[0], 0) / p.length,
  p.reduce((a, q) => a + q[1], 0) / p.length,
];

/**
 * Identifiant et forme (ellipse) du tapis créé à la main n° `index` de la carte. Le
 * tapis est retrouvé par son centre, calculé des mêmes coordonnées que `carpetInfo`.
 */
export const carpetMetaOf = (model: MapModel, index: number): Record<string, number> => {
  const polygon = model.carpets?.[index];
  const ellipse = model.carpetEllipses[index] ? 1 : 0;
  if (!polygon) return { ellipse };
  const [x, y] = centroid(polygon);
  const info = model.carpetInfo.find((c) => c.objectType === 1 && c.x === x && c.y === y);
  if (!info) return { ellipse };
  return info.type == null ? { carpetId: info.id, ellipse } : { carpetId: info.id, ellipse, carpetType: info.type };
};

/**
 * Type actuel d'un tapis connu : celui de la carte la plus récente (un type changé depuis la
 * liste de l'éditeur, alors que les formes ne sont pas relues, ne doit pas être annulé par
 * le type mémorisé à l'ouverture), sinon celui mémorisé, sinon le type par défaut.
 */
const currentCarpetType = (s: Shape, model?: MapModel): number => {
  const id = s.meta?.carpetId;
  const live = id != null && id !== NEW_CARPET_ID ? model?.carpetInfo.find((c) => c.objectType === 1 && c.id === id)?.type : undefined;
  return live ?? s.meta?.carpetType ?? DEFAULT_CARPET_TYPE;
};

/** Tapis à envoyer : coordonnées, identifiant (ou -1 pour un nouveau), ellipse (0 / 1), type. */
export const carpetsPayload = (shapes: readonly Shape[], model?: MapModel): number[][] =>
  shapes
    .filter((s) => s.style === "carpet")
    .map((s) => [...normalized(s), s.meta?.carpetId ?? NEW_CARPET_ID, s.meta?.ellipse ?? 0, currentCarpetType(s, model)]);
