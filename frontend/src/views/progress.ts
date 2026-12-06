// Progression du nettoyage en cours : pièces terminées, pièce en cours, surface restante.
//
// Les pièces terminées viennent du robot quand il les signale (completed_segments).
// Sinon, une pièce est considérée terminée quand le robot la quitte après y être
// resté assez longtemps (simple passage pour aller ailleurs : pas compté).

import type { HassEntity } from "../ha-types";
import type { MapModel } from "../map/model";

/** Temps minimal passé dans une pièce pour la compter terminée en la quittant (ms). */
const MIN_STAY_MS = 60_000;

export type RoomState = "done" | "current" | "todo";

export interface RoomProgress {
  id: number;
  name: string;
  area: number;
  state: RoomState;
}

export interface CleaningProgress {
  /** Pièces du nettoyage (vide pour un nettoyage de zone ou de point). */
  rooms: RoomProgress[];
  /** Surface prévue (m², 0 si inconnue) et surface déjà nettoyée. */
  total: number;
  cleaned: number;
  /** 0 → 1, ou undefined si la surface prévue est inconnue. */
  ratio?: number;
}

/** Une tâche est en cours (y compris en pause ou en erreur au milieu). */
const inTask = (vac?: HassEntity) => !!vac && ["cleaning", "paused", "error"].includes(vac.state);

export class ProgressTracker {
  private _done = new Set<number>();
  private _current?: number;
  private _since = 0;

  /** À appeler à chaque nouvelle carte ou changement d'état ; `undefined` hors nettoyage. */
  update(model: MapModel | undefined, vac: HassEntity | undefined): CleaningProgress | undefined {
    if (!inTask(vac) || !model || model.empty) {
      this._done.clear();
      this._current = undefined;
      return undefined;
    }
    // Zone, nettoyage localisé ou « aller ici » : pas de liste de pièces ni de ratio sur toute la maison.
    const zoneTask = model.activeAreas.length > 0 || model.activePoints.length > 0;
    const visible = model.rooms.filter((r) => !r.hidden);
    const planned = zoneTask ? [] : model.activeSegments.length ? visible.filter((r) => model.activeSegments.includes(r.id)) : visible;

    // Pièce où se trouve le robot.
    let current: number | undefined;
    if (model.robot) {
      const [sx, sy] = model.toScreen(model.robot.x, model.robot.y);
      current = model.roomAt(sx, sy) || undefined;
    }
    const now = Date.now();
    if (current !== this._current) {
      if (this._current !== undefined && now - this._since >= MIN_STAY_MS) this._done.add(this._current);
      this._current = current;
      this._since = now;
    }
    for (const id of model.completedSegments) this._done.add(id);

    const rooms = planned.map((r): RoomProgress => ({
      id: r.id,
      name: r.name,
      area: r.area,
      state: r.id === current ? "current" : this._done.has(r.id) ? "done" : "todo",
    }));
    const total = zoneTask ? 0 : Math.round(planned.reduce((s, r) => s + r.area, 0));
    const cleaned = Number(vac!.attributes.cleaned_area ?? 0);
    return { rooms, total, cleaned, ratio: total > 0 ? Math.min(1, cleaned / total) : undefined };
  }
}
