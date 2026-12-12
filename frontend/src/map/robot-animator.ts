// Animation du robot entre deux positions reçues (le cloud n'en envoie qu'une toutes les
// ~2,5 s) : interpolation à la vitesse mesurée, rotation par le plus court chemin ; un saut
// (relocalisation, nouvelle carte) n'est pas animé.

import type { MapModel, Pose } from "./model";

/** Au-delà (mm), le robot est posé sans glisser. */
const JUMP_MM = 3000;

export class RobotAnimator {
  /** Position affichée (interpolée pendant l'animation). */
  pose?: Pose;
  /** Points de trajet affichés pendant l'animation (ceux de l'image précédente). */
  pathShown = Infinity;
  private _anim?: { from: Pose; to: Pose; t0: number; dur: number };
  private _interval = 2500;
  private _lastPoseAt = 0;
  private _raf = 0;

  /**
   * @param _frame image intermédiaire : placer le robot sans redessiner tout le composant
   * @param _done animation terminée : rendu complet (trajet entier)
   */
  constructor(
    private readonly _frame: () => void,
    private readonly _done: () => void,
  ) {}

  get animating(): boolean {
    return !!this._anim;
  }

  /** Retour dans la page pendant une animation (rAF annulé au départ) : robot posé, trajet complet. */
  resume(): void {
    if (!this._anim) return;
    this.pose = { ...this._anim.to };
    this._anim = undefined;
    this.pathShown = Infinity;
  }

  stop(): void {
    cancelAnimationFrame(this._raf);
  }

  /**
   * Nouvelle carte reçue.
   * @param prev carte précédente du même étage (absente : robot posé, pas animé)
   */
  update(model: MapModel, prev?: MapModel): void {
    const to = model.robot;
    const now = performance.now();
    if (!to || !this.pose || !prev) {
      this.pose = to ?? undefined;
      this._anim = undefined;
      this.pathShown = Infinity;
      return;
    }
    if (to.x === this._anim?.to.x && to.y === this._anim?.to.y && to.angle === this._anim?.to.angle) return;
    if (to.x === this.pose.x && to.y === this.pose.y && to.angle === this.pose.angle) return;
    const gap = now - this._lastPoseAt;
    if (this._lastPoseAt && gap < 10000) this._interval = this._interval * 0.6 + gap * 0.4;
    this._lastPoseAt = now;
    // Rotation par le plus court chemin.
    const delta = ((((to.angle - this.pose.angle) % 360) + 540) % 360) - 180;
    const dist = Math.hypot(to.x - this.pose.x, to.y - this.pose.y);
    if (dist > JUMP_MM) {
      this.pose = to;
      this._anim = undefined;
      this.pathShown = Infinity;
      return;
    }
    this._anim = {
      from: { ...this.pose },
      to: { x: to.x, y: to.y, angle: this.pose.angle + delta },
      t0: now,
      dur: Math.min(6000, Math.max(800, this._interval)),
    };
    this.pathShown = prev.path.reduce((n, l) => n + l.points.length / 2, 0);
    cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(() => this._tick());
  }

  private _tick(): void {
    const anim = this._anim;
    if (!anim) return;
    const k = Math.min(1, (performance.now() - anim.t0) / anim.dur);
    this.pose = {
      x: anim.from.x + (anim.to.x - anim.from.x) * k,
      y: anim.from.y + (anim.to.y - anim.from.y) * k,
      angle: anim.from.angle + (anim.to.angle - anim.from.angle) * k,
    };
    if (k >= 1) {
      this._anim = undefined;
      this.pathShown = Infinity;
      this._done();
      return;
    }
    this._frame();
    this._raf = requestAnimationFrame(() => this._tick());
  }
}
