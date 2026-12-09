// Zones de nettoyage créées en touchant un objet de la carte (sans interface : testées à part).

import { newShapeId, type Shape } from "../map/shapes";
import type { Rect } from "../map/object-zone";

/**
 * Zones après avoir touché un meuble ou un tapis :
 * - déjà une zone exactement autour de lui : elle est retirée (toucher de nouveau annule) ;
 * - seule la zone posée d'office est là, pas encore touchée : elle est remplacée ;
 * - sinon la zone s'ajoute, dans la limite du robot (sinon rien ne change : même tableau).
 */
export const zonesAfterObjectTap = (zones: Shape[], rect: Rect, autoZone: string | undefined, max: number): Shape[] => {
  const same = zones.find((z) => z.points.every((v, i) => Math.round(v) === rect[i]));
  if (same) return zones.filter((z) => z !== same);
  const zone: Shape = { id: newShapeId(), kind: "rect", style: "zone", points: [...rect] };
  if (zones.length === 1 && zones[0].id === autoZone) return [zone];
  if (zones.length >= max) return zones;
  return [...zones, zone];
};
