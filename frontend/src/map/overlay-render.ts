// Rendu SVG posé sur la carte (repère des cases de la carte) : tapis, rampes, meubles, zones,
// murs, seuils, image de fond, tracé du robot. Fonctions pures : <dc-map-view> garde l'état
// (partie du tracé affichée, robot animé) et la mise en cache.

import { nothing, svg } from "lit";
import { backgroundBox, backgroundUrl, type Background } from "./local-map";
import { isCleaningPath, type MapModel, type Polygon } from "./model";
import type { Palette } from "./palette";

/** Point en mm → « x,y » dans le repère SVG de la carte (cases, origine au coin de la carte). */
export type MapPoint = (x: number, y: number) => string;

/** Nombre de paliers d'opacité du trajet (du plus ancien au plus récent). */
const PATH_FADE_STEPS = 6;
/** Largeur nettoyée de part et d'autre du trajet (mm, brosse + aspiration). */
const CLEAN_WIDTH_MM = 240;

export const mapPoint =
  (model: MapModel): MapPoint =>
  (x, y) => {
    const [sx, sy] = model.toScreen(x, y);
    return `${sx - model.bounds.x},${sy - model.bounds.y}`;
  };

/** Chemin SVG lissé : courbes passant par les milieux des segments (coins arrondis). */
const smoothPath = (p: number[][]): string => {
  if (p.length < 3) return `M${p.map((q) => q.join(",")).join(" L")}`;
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    d += ` Q${p[i][0]},${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`;
  }
  const end = p[p.length - 1];
  return `${d} L${end[0]},${end[1]}`;
};

const polygon = (model: MapModel, points: Polygon): string => points.map(([x, y]) => mapPoint(model)(x, y)).join(" ");

/** Meuble du robot ou zone de nettoyage nommée : rectangle tourné autour de son centre. */
export const renderBox = (
  model: MapModel,
  pt: MapPoint,
  f: { x: number; y: number; width: number; height: number; angle: number },
  kind = "furniture",
) => {
  const grid = model.grid;
  const [cx, cy] = pt(f.x, f.y).split(",").map(Number);
  const w = f.width / grid;
  const h = f.height / grid;
  return svg`<rect class=${kind} x=${cx - w / 2} y=${cy - h / 2} width=${w} height=${h} rx="0.6"
      transform="rotate(${-f.angle} ${cx} ${cy})" />`;
};

/** Image de fond : rectangle de l'image tourné autour de son centre, sans déformation. */
export const renderBackground = (model: MapModel, bg: Background) => {
  const box = backgroundBox(model, bg);
  return svg`<image class="background" href=${backgroundUrl(bg)} x=${box.x} y=${box.y} width=${box.w} height=${box.h}
      preserveAspectRatio="none" opacity=${bg.opacity} transform="rotate(${box.rotate} ${box.cx} ${box.cy})" />`;
};

/** Zones, murs, meubles… : recalculés seulement quand la carte change (pas pendant un zoom). */
export const renderStaticOverlay = (model: MapModel, pt: MapPoint, hideRestrictions: boolean) => svg`
        ${(model.carpets ?? []).map((p, i) => {
          // Tapis masqué par le robot : non dessiné (comme le rendu amont).
          if (model.carpetHidden[i]) return nothing;
          if (!model.carpetEllipses[i]) return svg`<polygon points=${polygon(model, p)} class="carpet" />`;
          // Tapis rond : ellipse inscrite dans son rectangle.
          const pts = p.map(([x, y]) => pt(x, y).split(",").map(Number));
          const xs = pts.map((q) => q[0]);
          const ys = pts.map((q) => q[1]);
          const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
          return svg`<ellipse cx=${(x0 + x1) / 2} cy=${(y0 + y1) / 2} rx=${(x1 - x0) / 2} ry=${(y1 - y0) / 2} class="carpet" />`;
        })}
        ${model.ramps.map((p) => svg`<polygon points=${polygon(model, p)} class="ramp" />`)}
        ${model.furnitures.map((f) => renderBox(model, pt, f))}
        ${hideRestrictions ? nothing : model.noGo.map((p) => svg`<polygon points=${polygon(model, p)} class="no-go" />`)}
        ${hideRestrictions ? nothing : model.noMop.map((p, i) => (model.noMopHidden[i] ? nothing : svg`<polygon points=${polygon(model, p)} class="no-mop" />`))}
        ${model.activeAreas.map((p) => svg`<polygon points=${polygon(model, p)} class="active" />`)}
        ${[
          ...(hideRestrictions ? [] : (model.virtualThresholds ?? []).map((l) => [l, "threshold"] as const)),
          ...model.passableThresholds.map((l) => [l, "threshold passable"] as const),
          ...model.impassableThresholds.map((l) => [l, "threshold impassable"] as const),
        ].map(([[x0, y0, x1, y1], cls]) => {
          const [a, c] = [pt(x0, y0).split(","), pt(x1, y1).split(",")];
          return svg`<line x1=${a[0]} y1=${a[1]} x2=${c[0]} y2=${c[1]} class=${cls} />`;
        })}
        ${(hideRestrictions ? [] : model.walls).map(([x0, y0, x1, y1]) => {
          const [a, c] = [pt(x0, y0).split(","), pt(x1, y1).split(",")];
          return svg`<line x1=${a[0]} y1=${a[1]} x2=${c[0]} y2=${c[1]} class="wall" />`;
        })}`;

/** Points du tracé déjà affichés (`shown` premiers points : s'arrête au robot affiché pendant l'animation). */
const pathLines = (model: MapModel, pt: MapPoint, shown: number): Array<{ cleaning: boolean; pts: number[][] }> => {
  let budget = shown;
  const lines: Array<{ cleaning: boolean; pts: number[][] }> = [];
  for (const line of model.path) {
    const pts: number[][] = [];
    for (let i = 0; i + 1 < line.points.length && budget > 0; i += 2, budget--) {
      pts.push(pt(line.points[i], line.points[i + 1]).split(",").map(Number));
    }
    if (pts.length) lines.push({ cleaning: isCleaningPath(line.type), pts });
  }
  return lines;
};

/** Dernier point affiché du tracé (mm), sans reconstruire les lignes. */
const lastPathPoint = (model: MapModel, shown: number): [number, number] | undefined => {
  let budget = shown;
  let last: [number, number] | undefined;
  for (const line of model.path) {
    const count = Math.min(Math.floor(line.points.length / 2), budget);
    if (count > 0) last = [line.points[(count - 1) * 2], line.points[(count - 1) * 2 + 1]];
    budget -= count;
    if (budget <= 0) break;
  }
  return last;
};

/** Segment qui relie la fin du tracé au robot pendant son animation. */
export const renderPathTail = (model: MapModel, pt: MapPoint, color: string, pose: { x: number; y: number }, shown: number) => {
  const end = lastPathPoint(model, shown);
  if (!end) return nothing;
  const [x1, y1] = pt(end[0], end[1]).split(",");
  const [x2, y2] = pt(pose.x, pose.y).split(",");
  return svg`<line class="tail" x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke=${color}
      stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" />`;
};

/**
 * Tracé du robot : courbes lissées, plus marqué vers la fin (le plus récent), et surface
 * nettoyée en clair dessous.
 */
export const renderPathBody = (model: MapModel, pal: Palette, pt: MapPoint, color: string, shown: number) => {
  const lines = pathLines(model, pt, shown);
  const total = lines.reduce((n, l) => n + l.pts.length, 0);

  // Surface nettoyée : traits larges opaques dans un groupe translucide (pas de cumul aux croisements).
  const width = CLEAN_WIDTH_MM / model.grid;
  const cleaned = svg`<g opacity=${pal.cleanedOpacity}>
      ${lines
        .filter((l) => l.cleaning && l.pts.length > 1)
        .map((l) => svg`<path d=${smoothPath(l.pts)} fill="none" stroke=${pal.cleaned} stroke-width=${width}
          stroke-linejoin="round" stroke-linecap="round" />`)}
    </g>`;

  // Trajet : morceaux de plus en plus opaques du début à la fin.
  let index = 0;
  const chunk = Math.max(8, Math.ceil(total / PATH_FADE_STEPS));
  const strokes = lines.flatMap((l) => {
    const out = [];
    for (let i = 0; i < l.pts.length - 1; i += chunk) {
      const part = l.pts.slice(i, i + chunk + 1);
      const opacity = 0.3 + 0.7 * Math.min(1, (index + i + part.length) / Math.max(1, total));
      out.push(svg`<path d=${smoothPath(part)} fill="none" stroke=${color} stroke-opacity=${opacity.toFixed(2)}
          stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"
          stroke-dasharray=${l.cleaning ? "none" : "4 3"} />`);
    }
    index += l.pts.length;
    return out;
  });
  return svg`${cleaned}${strokes}`;
};
