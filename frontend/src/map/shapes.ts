// Formes éditables posées sur la carte (zones de nettoyage, puis zones
// interdites, zones sans serpillière et murs dans l'éditeur).
// Coordonnées en mm (repère robot).

export type ShapeKind = "rect" | "line" | "point";
export type ShapeStyle = "zone" | "no-go" | "no-mop" | "wall" | "split" | "carpet" | "threshold" | "target" | "furniture" | "cleaning-zone" | "curtain" | "background";

export interface Shape {
  id: string;
  kind: ShapeKind;
  style: ShapeStyle;
  /** [x0, y0, x1, y1] en mm. */
  points: [number, number, number, number];
  /** Données d'origine à renvoyer telles quelles (ex. meubles). */
  meta?: Record<string, number>;
  /** Nom (zone de nettoyage nommée). */
  label?: string;
}

/** Taille minimale d'un côté de rectangle (mm). */
export const MIN_RECT = 400;

let counter = 0;
export const newShapeId = () => `s${Date.now().toString(36)}${(counter++).toString(36)}`;

/** Rectangle centré sur un point. */
export const rectAround = (x: number, y: number, size: number, style: ShapeStyle): Shape => ({
  id: newShapeId(),
  kind: "rect",
  style,
  points: [Math.round(x - size / 2), Math.round(y - size / 2), Math.round(x + size / 2), Math.round(y + size / 2)],
});

/** Segment horizontal centré sur un point. */
export const lineAround = (x: number, y: number, length: number, style: ShapeStyle): Shape => ({
  id: newShapeId(),
  kind: "line",
  style,
  points: [Math.round(x - length / 2), Math.round(y), Math.round(x + length / 2), Math.round(y)],
});

/** Rectangle normalisé (x0 < x1, y0 < y1), arrondi au mm. */
export const normalized = (s: Shape): [number, number, number, number] => {
  const [x0, y0, x1, y1] = s.points.map(Math.round);
  if (s.kind === "line") return [x0, y0, x1, y1];
  return [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
};

export const translate = (s: Shape, dx: number, dy: number): Shape => ({
  ...s,
  points: [s.points[0] + dx, s.points[1] + dy, s.points[2] + dx, s.points[3] + dy],
});

/** Déplace le coin / l'extrémité `index` (0 = premier point, 1 = second). */
export const moveHandle = (s: Shape, index: 0 | 1, x: number, y: number): Shape => {
  const p = [...s.points] as Shape["points"];
  if (s.kind === "rect") {
    // Le coin opposé reste fixe ; taille minimale respectée.
    const ox = index === 0 ? p[2] : p[0];
    const oy = index === 0 ? p[3] : p[1];
    const nx = Math.abs(x - ox) < MIN_RECT ? ox + Math.sign(x - ox || 1) * MIN_RECT : x;
    const ny = Math.abs(y - oy) < MIN_RECT ? oy + Math.sign(y - oy || 1) * MIN_RECT : y;
    return { ...s, points: index === 0 ? [nx, ny, ox, oy] : [ox, oy, nx, ny] };
  }
  if (index === 0) {
    p[0] = x;
    p[1] = y;
  } else {
    p[2] = x;
    p[3] = y;
  }
  return { ...s, points: p };
};

/** Repère ponctuel (aller ici, nettoyage localisé) : seuls x0, y0 comptent. */
export const pointAt = (x: number, y: number): Shape => ({
  id: newShapeId(),
  kind: "point",
  style: "target",
  points: [Math.round(x), Math.round(y), Math.round(x), Math.round(y)],
});
