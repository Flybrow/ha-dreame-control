// Calculs des gestes de la carte (fonctions pures) : milieu et écart de deux doigts, zoom
// autour d'un point avec bornes.

export interface Point {
  x: number;
  y: number;
}

/** Vue de la carte : échelle et décalage (px). */
export interface View {
  scale: number;
  tx: number;
  ty: number;
}

export const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Vue zoomée de `factor` autour du point (cx, cy), qui reste sous le doigt ; échelle bornée
 * entre `min` et `max`.
 */
export const zoomAt = (view: View, factor: number, cx: number, cy: number, min: number, max: number): View => {
  const scale = Math.min(max, Math.max(min, view.scale * factor));
  const k = scale / view.scale;
  return { scale, tx: cx - (cx - view.tx) * k, ty: cy - (cy - view.ty) * k };
};
