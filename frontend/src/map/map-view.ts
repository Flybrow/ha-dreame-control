// <dc-map-view> : carte interactive (zoom, déplacement, pincement, toucher).
//
// Le « plateau » (canvas des cases + SVG des tracés) est transformé par une
// matrice unique ; les marqueurs (robot, base, étiquettes) restent à taille
// fixe et sont placés avec la même matrice pour rester nets.

import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { MapModel, type Polygon, type Pose } from "./model";
import type { Palette } from "./palette";
import { RENDER_SCALE, renderMap } from "./renderer";
import { robotIcon, chargerIcon } from "./markers";
import { moveHandle, translate, type Shape } from "./shapes";

export interface MapTapDetail {
  room: number;
  mm: [number, number];
}

/** Glissement en cours d'une forme : déplacement ou poignée 0 / 1. */
interface ShapeDrag {
  pointerId: number;
  mode: "move" | 0 | 1;
  start: [number, number];
  original: Shape;
}

const TAP_TOLERANCE = 8;
const MIN_ZOOM = 0.6;
const MAX_ZOOM = 14;

@customElement("dc-map-view")
export class DcMapView extends LitElement {
  @property({ attribute: false }) model?: MapModel;
  @property({ attribute: false }) palette?: Palette;
  @property({ attribute: false }) selected: ReadonlySet<number> = new Set();
  /** Formes éditables affichées par-dessus la carte. */
  @property({ attribute: false }) shapes: Shape[] = [];
  /** Masque les zones et murs enregistrés (affichés en formes par l'éditeur). */
  @property({ type: Boolean }) hideRestrictions = false;

  @state() private _scale = 1;
  @state() private _tx = 0;
  @state() private _ty = 0;
  @state() private _gesture = false;
  @state() private _drag?: ShapeDrag & { current: Shape };

  @query("canvas") private _canvas?: HTMLCanvasElement;

  private _fit = 1;
  private _userMoved = false;
  private _pointers = new Map<number, { x: number; y: number }>();
  private _tapStart?: { x: number; y: number; t: number };
  private _pinchDist = 0;
  private _resize?: ResizeObserver;
  private _drawnKey = "";

  // Animation du robot entre deux positions reçues (le cloud n'en envoie
  // qu'une toutes les ~2,5 s) : interpolation à la vitesse mesurée.
  private _pose?: Pose;
  private _anim?: { from: Pose; to: Pose; t0: number; dur: number };
  private _interval = 2500;
  private _lastPoseAt = 0;
  private _raf = 0;
  /** Points de trajet affichés pendant l'animation (ceux de l'image précédente). */
  private _pathShown = Infinity;

  connectedCallback(): void {
    super.connectedCallback();
    this._resize = new ResizeObserver(() => this._refit(!this._userMoved));
    this._resize.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize?.disconnect();
    cancelAnimationFrame(this._raf);
  }

  /** Recentre et adapte la carte à la place disponible. */
  resetView(): void {
    this._userMoved = false;
    this._refit(true);
  }

  /** Point (mm) au centre de la vue : position d'une nouvelle forme. */
  centerMm(): [number, number] {
    const [sx, sy] = this._unproject(this.clientWidth / 2, this.clientHeight / 2);
    return this.model ? this.model.toMm(sx, sy) : [0, 0];
  }

  private get _stageSize(): [number, number] {
    const b = this.model?.bounds;
    return b ? [b.w * RENDER_SCALE, b.h * RENDER_SCALE] : [1, 1];
  }

  private _refit(reset: boolean): void {
    if (!this.model) return;
    const [w, h] = this._stageSize;
    const quarter = Math.round(this.model.rotation / 90) % 2 !== 0;
    const [rw, rh] = quarter ? [h, w] : [w, h];
    const vw = this.clientWidth || 1;
    const vh = this.clientHeight || 1;
    const fit = Math.min(vw / rw, vh / rh) * 0.92;
    if (reset) {
      this._scale = fit;
      this._tx = vw / 2;
      this._ty = vh / 2;
    } else {
      this._scale *= fit / this._fit;
    }
    this._fit = fit;
  }

  private _matrix(): DOMMatrix {
    const [w, h] = this._stageSize;
    return new DOMMatrix()
      .translate(this._tx, this._ty)
      .scale(this._scale)
      .rotate(this.model?.rotation ?? 0)
      .translate(-w / 2, -h / 2);
  }

  /** mm → coordonnées écran (px dans le composant). */
  private _project(m: DOMMatrix, x: number, y: number): [number, number] {
    const model = this.model!;
    const [sx, sy] = model.toScreen(x, y);
    const p = m.transformPoint(
      new DOMPoint((sx - model.bounds.x) * RENDER_SCALE, (sy - model.bounds.y) * RENDER_SCALE),
    );
    return [p.x, p.y];
  }

  /** px dans le composant → cases écran de la carte. */
  private _unproject(px: number, py: number): [number, number] {
    const model = this.model!;
    const p = this._matrix().inverse().transformPoint(new DOMPoint(px, py));
    return [p.x / RENDER_SCALE + model.bounds.x, p.y / RENDER_SCALE + model.bounds.y];
  }

  // --- Gestes -------------------------------------------------------------

  private _local(ev: PointerEvent | WheelEvent | MouseEvent): { x: number; y: number } {
    const rect = this.getBoundingClientRect();
    return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
  }

  private _zoomAt(factor: number, cx: number, cy: number): void {
    const next = Math.min(this._fit * MAX_ZOOM, Math.max(this._fit * MIN_ZOOM, this._scale * factor));
    const k = next / this._scale;
    this._tx = cx - (cx - this._tx) * k;
    this._ty = cy - (cy - this._ty) * k;
    this._scale = next;
    this._userMoved = true;
  }

  private _onPointerDown(ev: PointerEvent): void {
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    const p = this._local(ev);
    this._pointers.set(ev.pointerId, p);
    if (this._pointers.size === 1) {
      this._tapStart = { ...p, t: Date.now() };
    } else if (this._pointers.size === 2) {
      this._tapStart = undefined;
      const [a, b] = [...this._pointers.values()];
      this._pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }

  private _onPointerMove(ev: PointerEvent): void {
    const prev = this._pointers.get(ev.pointerId);
    if (!prev) return;
    const p = this._local(ev);
    if (this._tapStart && Math.hypot(p.x - this._tapStart.x, p.y - this._tapStart.y) > TAP_TOLERANCE) {
      this._tapStart = undefined;
    }
    this._gesture = true;
    if (this._pointers.size === 1) {
      this._tx += p.x - prev.x;
      this._ty += p.y - prev.y;
      this._userMoved = true;
    } else if (this._pointers.size === 2) {
      this._pointers.set(ev.pointerId, p);
      const [a, b] = [...this._pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (this._pinchDist > 0) this._zoomAt(dist / this._pinchDist, (a.x + b.x) / 2, (a.y + b.y) / 2);
      this._pinchDist = dist;
      return;
    }
    this._pointers.set(ev.pointerId, p);
  }

  private _onPointerUp(ev: PointerEvent): void {
    this._pointers.delete(ev.pointerId);
    if (this._pointers.size === 0) this._gesture = false;
    const start = this._tapStart;
    this._tapStart = undefined;
    if (!start || !this.model || Date.now() - start.t > 600) return;
    const [sx, sy] = this._unproject(start.x, start.y);
    const detail: MapTapDetail = { room: this.model.roomAt(sx, sy), mm: this.model.toMm(sx, sy) };
    this.dispatchEvent(new CustomEvent("map-tap", { detail, bubbles: true, composed: true }));
  }

  // --- Formes éditables ----------------------------------------------------

  private _mmAt(ev: PointerEvent): [number, number] {
    const p = this._local(ev);
    const [sx, sy] = this._unproject(p.x, p.y);
    return this.model!.toMm(sx, sy);
  }

  private _onShapeDown(ev: PointerEvent, shape: Shape, mode: ShapeDrag["mode"]): void {
    ev.stopPropagation();
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    this._drag = { pointerId: ev.pointerId, mode, start: this._mmAt(ev), original: shape, current: shape };
  }

  private _onShapeMove(ev: PointerEvent): void {
    const drag = this._drag;
    if (!drag || drag.pointerId !== ev.pointerId) return;
    ev.stopPropagation();
    const [x, y] = this._mmAt(ev);
    const current =
      drag.mode === "move"
        ? translate(drag.original, x - drag.start[0], y - drag.start[1])
        : moveHandle(drag.original, drag.mode, x, y);
    this._drag = { ...drag, current };
  }

  private _onShapeUp(ev: PointerEvent): void {
    const drag = this._drag;
    if (!drag || drag.pointerId !== ev.pointerId) return;
    ev.stopPropagation();
    this._drag = undefined;
    this.dispatchEvent(new CustomEvent("shape-change", { detail: drag.current, bubbles: true, composed: true }));
  }

  private _deleteShape(ev: Event, shape: Shape): void {
    ev.stopPropagation();
    this.dispatchEvent(new CustomEvent("shape-delete", { detail: shape, bubbles: true, composed: true }));
  }

  private _renderShapes() {
    if (!this.shapes.length) return nothing;
    const m = this._matrix();
    const shapes = this.shapes.map((s) => (this._drag?.original.id === s.id ? this._drag.current : s));
    return html`<svg class="shapes">
      ${shapes.map((shape) => {
        const [x0, y0, x1, y1] = shape.points;
        const a = this._project(m, x0, y0);
        const b = this._project(m, x1, y1);
        const down = (mode: ShapeDrag["mode"]) => (ev: PointerEvent) => this._onShapeDown(ev, shape, mode);
        const move = (ev: PointerEvent) => this._onShapeMove(ev);
        const up = (ev: PointerEvent) => this._onShapeUp(ev);
        const handle = (p: [number, number], mode: 0 | 1) => svg`
          <circle class="handle" cx=${p[0]} cy=${p[1]} r="11"
            @pointerdown=${down(mode)} @pointermove=${move} @pointerup=${up} @pointercancel=${up} />`;
        let body;
        let del: [number, number];
        if (shape.kind === "rect") {
          const c = this._project(m, x1, y0);
          const d = this._project(m, x0, y1);
          body = svg`<polygon class="body ${shape.style}" points="${a} ${c} ${b} ${d}"
            @pointerdown=${down("move")} @pointermove=${move} @pointerup=${up} @pointercancel=${up} />`;
          del = c;
        } else {
          body = svg`<line class="body ${shape.style}" x1=${a[0]} y1=${a[1]} x2=${b[0]} y2=${b[1]}
            @pointerdown=${down("move")} @pointermove=${move} @pointerup=${up} @pointercancel=${up} />`;
          del = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 22];
        }
        return svg`<g>
          ${body}${handle(a, 0)}${handle(b, 1)}
          <g class="delete" transform="translate(${del[0]} ${del[1]})" @pointerdown=${(ev: PointerEvent) => this._deleteShape(ev, shape)}>
            <circle r="11" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" />
          </g>
        </g>`;
      })}
    </svg>`;
  }

  private _onWheel(ev: WheelEvent): void {
    ev.preventDefault();
    const p = this._local(ev);
    this._zoomAt(Math.exp(-ev.deltaY * 0.0015), p.x, p.y);
  }

  // --- Rendu --------------------------------------------------------------

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("model") && this.model) {
      const prev = changed.get("model") as MapModel | undefined;
      const sameMap = prev && prev.mapId === this.model.mapId && prev.bounds.w === this.model.bounds.w && prev.bounds.h === this.model.bounds.h;
      if (!sameMap) this._refit(!this._userMoved || !prev);
      this._onRobot(this.model, sameMap ? prev : undefined);
    }
  }

  private _onRobot(model: MapModel, prev?: MapModel): void {
    const to = model.robot;
    const now = performance.now();
    if (!to || !this._pose || !prev) {
      this._pose = to ?? undefined;
      this._anim = undefined;
      this._pathShown = Infinity;
      return;
    }
    if (to.x === this._anim?.to.x && to.y === this._anim?.to.y && to.angle === this._anim?.to.angle) return;
    if (to.x === this._pose.x && to.y === this._pose.y && to.angle === this._pose.angle) return;
    const gap = now - this._lastPoseAt;
    if (this._lastPoseAt && gap < 10000) this._interval = this._interval * 0.6 + gap * 0.4;
    this._lastPoseAt = now;
    // Rotation par le plus court chemin.
    const delta = ((((to.angle - this._pose.angle) % 360) + 540) % 360) - 180;
    const dist = Math.hypot(to.x - this._pose.x, to.y - this._pose.y);
    // Saut (relocalisation, nouvelle carte) : pas d'animation.
    if (dist > 3000) {
      this._pose = to;
      this._anim = undefined;
      this._pathShown = Infinity;
      return;
    }
    this._anim = {
      from: { ...this._pose },
      to: { x: to.x, y: to.y, angle: this._pose.angle + delta },
      t0: now,
      dur: Math.min(6000, Math.max(800, this._interval)),
    };
    this._pathShown = prev.path.reduce((n, l) => n + l.points.length / 2, 0);
    cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(() => this._tick());
  }

  private _tick(): void {
    const anim = this._anim;
    if (!anim) return;
    const k = Math.min(1, (performance.now() - anim.t0) / anim.dur);
    this._pose = {
      x: anim.from.x + (anim.to.x - anim.from.x) * k,
      y: anim.from.y + (anim.to.y - anim.from.y) * k,
      angle: anim.from.angle + (anim.to.angle - anim.from.angle) * k,
    };
    if (k >= 1) {
      this._anim = undefined;
      this._pathShown = Infinity;
      this.requestUpdate();
      return;
    }
    this._applyRobot();
    this._raf = requestAnimationFrame(() => this._tick());
  }

  /** Place le robot et la fin du tracé sans redessiner tout le composant. */
  private _applyRobot(): void {
    const pose = this._pose;
    const model = this.model;
    if (!pose || !model) return;
    const robot = this.renderRoot.querySelector<HTMLElement>(".robot");
    if (robot) robot.style.transform = this._robotTransform(pose);
    const tail = this.renderRoot.querySelector<SVGLineElement>(".tail");
    if (tail) {
      const [sx, sy] = model.toScreen(pose.x, pose.y);
      tail.setAttribute("x2", String(sx - model.bounds.x));
      tail.setAttribute("y2", String(sy - model.bounds.y));
    }
  }

  private _robotTransform(pose: Pose): string {
    const model = this.model!;
    const [x, y] = this._project(this._matrix(), pose.x, pose.y);
    return `translate(${x}px, ${y}px) rotate(${model.screenAngle(pose.angle) + model.rotation}deg)`;
  }

  protected updated(): void {
    if (!this.model || !this.palette || !this._canvas) return;
    // Le canvas n'est redessiné que si les cases, la sélection ou le thème changent.
    const key = `${this.model.mapId}:${this.model.frameId}:${[...this.selected].join(",")}:${this.palette.primary}:${this.palette.text}`;
    if (key === this._drawnKey && this._canvas.width > 1) return;
    this._drawnKey = key;
    renderMap(this._canvas, this.model, this.palette, this.selected);
  }

  private _polygon(points: Polygon): string {
    const model = this.model!;
    return points
      .map(([x, y]) => {
        const [sx, sy] = model.toScreen(x, y);
        return `${sx - model.bounds.x},${sy - model.bounds.y}`;
      })
      .join(" ");
  }

  private _overlay() {
    const model = this.model!;
    const pal = this.palette!;
    const { bounds: b } = model;
    const pt = (x: number, y: number) => {
      const [sx, sy] = model.toScreen(x, y);
      return `${sx - b.x},${sy - b.y}`;
    };
    return svg`
      <svg class="overlay" viewBox="0 0 ${b.w} ${b.h}" preserveAspectRatio="none">
        ${this._renderPath(pt, pal.path)}
        ${this.hideRestrictions ? nothing : model.noGo.map((p) => svg`<polygon points=${this._polygon(p)} class="no-go" />`)}
        ${this.hideRestrictions ? nothing : model.noMop.map((p) => svg`<polygon points=${this._polygon(p)} class="no-mop" />`)}
        ${model.activeAreas.map((p) => svg`<polygon points=${this._polygon(p)} class="active" />`)}
        ${(this.hideRestrictions ? [] : model.walls).map(([x0, y0, x1, y1]) => {
          const [a, c] = [pt(x0, y0).split(","), pt(x1, y1).split(",")];
          return svg`<line x1=${a[0]} y1=${a[1]} x2=${c[0]} y2=${c[1]} class="wall" />`;
        })}
      </svg>`;
  }

  /** Tracé du robot ; pendant l'animation, il s'arrête au robot affiché. */
  private _renderPath(pt: (x: number, y: number) => string, color: string) {
    const model = this.model!;
    let budget = this._pathShown;
    let last: string | undefined;
    const lines = model.path.map((line) => {
      const pts: string[] = [];
      for (let i = 0; i + 1 < line.points.length && budget > 0; i += 2, budget--) {
        pts.push(pt(line.points[i], line.points[i + 1]));
      }
      if (pts.length) last = pts[pts.length - 1];
      return pts.length < 2
        ? nothing
        : svg`<polyline points=${pts.join(" ")} fill="none" stroke=${color}
            stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"
            stroke-dasharray=${line.type === 1 ? "none" : "4 3"} />`;
    });
    const pose = this._pose;
    const tail =
      this._anim && last && pose
        ? (() => {
            const [x1, y1] = last.split(",");
            const [x2, y2] = pt(pose.x, pose.y).split(",");
            return svg`<line class="tail" x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke=${color}
              stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" />`;
          })()
        : nothing;
    return svg`${lines}${tail}`;
  }

  private _markers() {
    const model = this.model!;
    const m = this._matrix();
    const labels = model.rooms
      .filter((r) => !r.hidden)
      .map((room) => {
        const [x, y] = this._project(m, room.x, room.y);
        const sel = this.selected.has(room.id);
        return html`<div class="label ${sel ? "selected" : ""}" style="transform:translate(${x}px, ${y}px) translate(-50%, -50%)">${room.name}</div>`;
      });
    const charger = model.charger
      ? (() => {
          const [x, y] = this._project(m, model.charger.x, model.charger.y);
          return html`<div class="marker charger" style="transform:translate(${x}px, ${y}px)">${chargerIcon}</div>`;
        })()
      : nothing;
    const pose = this._pose ?? model.robot;
    const robot = pose ? html`<div class="marker robot" style="transform:${this._robotTransform(pose)}">${robotIcon}</div>` : nothing;
    return html`${labels}${charger}${robot}`;
  }

  render() {
    if (!this.model || !this.palette) return nothing;
    const [w, h] = this._stageSize;
    return html`
      <div
        class="viewport ${this._gesture ? "gesture" : ""}"
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @wheel=${this._onWheel}
        @dblclick=${() => this.resetView()}
      >
        <div class="stage" style="width:${w}px;height:${h}px;transform:${this._matrix().toString()}">
          <canvas></canvas>
          ${this._overlay()}
        </div>
        <div class="markers">${this._markers()}</div>
        ${this._renderShapes()}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .viewport {
      position: absolute;
      inset: 0;
      cursor: grab;
    }
    .viewport.gesture {
      cursor: grabbing;
    }
    .stage {
      position: absolute;
      left: 0;
      top: 0;
      transform-origin: 0 0;
    }
    canvas,
    .overlay {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .overlay {
      overflow: visible;
      pointer-events: none;
    }
    .no-go {
      fill: rgba(var(--rgb-error-color, 219, 68, 55), 0.18);
      stroke: var(--error-color, #db4437);
      stroke-width: 1.5;
      vector-effect: non-scaling-stroke;
    }
    .no-mop {
      fill: rgba(var(--rgb-info-color, 3, 155, 229), 0.18);
      stroke: var(--info-color, #039be5);
      stroke-width: 1.5;
      vector-effect: non-scaling-stroke;
    }
    .active {
      fill: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
      stroke: var(--primary-color);
      stroke-width: 1.5;
      stroke-dasharray: 5 4;
      vector-effect: non-scaling-stroke;
    }
    .wall {
      stroke: var(--error-color, #db4437);
      stroke-width: 3;
      stroke-linecap: round;
      vector-effect: non-scaling-stroke;
    }
    .markers {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .label,
    .marker {
      position: absolute;
      left: 0;
      top: 0;
      will-change: transform;
    }
    .label {
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      color: var(--primary-text-color);
      background: color-mix(in srgb, var(--card-background-color, #fff) 80%, transparent);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
    }
    .label.selected {
      color: var(--text-primary-color, #fff);
      background: var(--primary-color);
    }
    .marker {
      width: 0;
      height: 0;
    }
    .shapes {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      overflow: visible;
    }
    .shapes .body,
    .shapes .handle,
    .shapes .delete {
      pointer-events: auto;
      cursor: move;
    }
    .shapes .body {
      stroke-width: 2;
    }
    .shapes polygon.zone {
      fill: rgba(var(--rgb-primary-color, 3, 169, 244), 0.22);
      stroke: var(--primary-color);
    }
    .shapes polygon.no-go {
      fill: rgba(var(--rgb-error-color, 219, 68, 55), 0.22);
      stroke: var(--error-color, #db4437);
    }
    .shapes polygon.no-mop {
      fill: rgba(var(--rgb-info-color, 3, 155, 229), 0.22);
      stroke: var(--info-color, #039be5);
    }
    .shapes line.body {
      stroke: var(--error-color, #db4437);
      stroke-width: 5;
      stroke-linecap: round;
    }
    .shapes line.split {
      stroke: var(--primary-color);
      stroke-dasharray: 10 6;
    }
    .shapes .handle {
      fill: var(--card-background-color, #fff);
      stroke: var(--primary-color);
      stroke-width: 2.5;
      cursor: nwse-resize;
    }
    .shapes .delete {
      cursor: pointer;
    }
    .shapes .delete circle {
      fill: var(--error-color, #db4437);
    }
    .shapes .delete path {
      stroke: #fff;
      stroke-width: 2;
      stroke-linecap: round;
    }
    .marker svg {
      position: absolute;
      transform: translate(-50%, -50%);
    }
    .robot {
      z-index: 2;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-map-view": DcMapView;
  }
}
