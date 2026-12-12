// Éléments à taille fixe posés sur la carte de <dc-map-view> : noms des pièces et des zones
// (hors du plan incliné, toujours droits en 3D), robot, base, routeur, cibles et obstacles
// (posés sur le plan). Fonctions de rendu pures : la vue fournit la projection.

import { html, nothing } from "lit";
import type { CleaningZone } from "./local-map";
import { chargerIcon, robotIcon, routerIcon } from "./markers";
import type { MapModel, Obstacle, Pose } from "./model";

/** État des pièces pendant un nettoyage (étiquettes cochées, en cours, hors tâche). */
export type RoomStates = ReadonlyMap<number, "done" | "current" | "todo">;

/** Projection mm → px dans le composant (plan à plat). */
export type Project = (x: number, y: number) => [number, number];

export interface LabelsCtx {
  model: MapModel;
  project: Project;
  /** Inclinaison de la vue 3D (absente en vue de dessus). */
  tilt?: DOMMatrix;
  /** Décalage (px) sous l'icône de pièce de la carte native. */
  iconBelow: number;
  selected: ReadonlySet<number>;
  orderOverride?: ReadonlyMap<number, number>;
  showOrder: boolean;
  roomStates?: RoomStates;
  /** Zones dont le nom est affiché (aucune quand l'éditeur montre ses formes). */
  zones: readonly CleaningZone[];
}

/** Point du plan à plat → point à l'écran, vue inclinée comprise. */
const tilted = (tilt: DOMMatrix | undefined, x: number, y: number): [number, number] => {
  if (!tilt) return [x, y];
  const p = tilt.transformPoint(new DOMPoint(x, y, 0, 1));
  return [p.x / p.w, p.y / p.w];
};

/** Noms des pièces, placés au point où la vue (inclinée ou non) montre leur centre, et des zones. */
export function renderLabels(ctx: LabelsCtx) {
  const { model, project, tilt } = ctx;
  // Noms des zones de nettoyage choisis pour la carte (l'œil de l'éditeur).
  const zones = ctx.zones
    .filter((z) => z.show_name)
    .map((z) => {
      const [x, y] = tilted(tilt, ...project(z.x, z.y));
      return html`<div class="label zone-name" style="transform:translate(${x}px, ${y}px) translate(-50%, -50%)">${z.name}</div>`;
    });
  const rooms = model.rooms
    .filter((r) => !r.hidden)
    .map((room) => {
      const [px, py] = project(room.x, room.y);
      // Carte native : étiquette sous l'icône de la pièce dessinée sur l'image.
      const [x, y] = tilted(tilt, px, py + ctx.iconBelow);
      const sel = ctx.selected.has(room.id);
      const rank = ctx.orderOverride ? (ctx.orderOverride.get(room.id) ?? 0) : ctx.showOrder ? room.order : 0;
      const order = rank > 0 ? html`<span class="order">${rank}</span>` : nothing;
      // Pendant un nettoyage : ✓ terminée, point animé en cours, atténuée hors de la tâche.
      const progress = ctx.roomStates?.size ? (ctx.roomStates.get(room.id) ?? "out") : "";
      const mark = progress === "done" ? html`<span class="done-mark">✓</span>` : progress === "current" ? html`<span class="pulse"></span>` : nothing;
      return html`<div class="label ${sel ? "selected" : ""} ${progress}" style="transform:translate(${x}px, ${y}px) translate(-50%, -50%)">${mark}${order}${room.name}</div>`;
    });
  return [...rooms, ...zones];
}

export interface MarkersCtx {
  model: MapModel;
  project: Project;
  /** Carte native affichée : la base est sur l'image. */
  native: boolean;
  /** Robot masqué (carte native sans robot, option de l'intégration). */
  hideRobot: boolean;
  /** Position affichée du robot (animée). */
  pose?: Pose;
  robotTransform(pose: Pose): string;
  obstacleLabel(o: Obstacle): string;
  onObstacle(o: Obstacle): void;
}

/** Robot, base et obstacles : posés sur le plan (inclinés avec lui en 3D). */
export function renderMarkers(ctx: MarkersCtx) {
  const { model, project, native } = ctx;
  const at = (x: number, y: number) => {
    const [px, py] = project(x, y);
    return `transform:translate(${px}px, ${py}px)`;
  };
  const charger = model.charger && !native ? html`<div class="marker charger" style=${at(model.charger.x, model.charger.y)}>${chargerIcon}</div>` : nothing;
  // Carte Wi-Fi : position du routeur indiquée par l'utilisateur.
  const router = model.wifi && model.router && !native ? html`<div class="marker charger" style=${at(model.router.x, model.router.y)}>${routerIcon}</div>` : nothing;
  // Cible d'un « aller ici » ou d'un nettoyage localisé en cours.
  const targets = model.activePoints.map(([px, py]) => html`<div class="marker target" style=${at(px, py)}><span></span></div>`);
  const pose = ctx.pose;
  const robot = pose && !ctx.hideRobot ? html`<div class="marker robot" style="transform:${ctx.robotTransform(pose)}">${robotIcon}</div>` : nothing;
  const obstacles = model.obstacles.map(
    (o) => html`<button
      class="obstacle ${o.hasPicture ? "photo" : ""}"
      aria-label=${ctx.obstacleLabel(o)}
      style="${at(o.x, o.y)} translate(-50%, -50%)"
      @pointerdown=${(e: Event) => e.stopPropagation()}
      @click=${() => ctx.onObstacle(o)}
    ></button>`,
  );
  return html`${obstacles}${router}${charger}${targets}${robot}`;
}
