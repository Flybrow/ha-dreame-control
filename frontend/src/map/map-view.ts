// <dc-map-view> : carte interactive (zoom, déplacement, pincement, toucher).
//
// Le « plateau » (canvas des cases + SVG des tracés) est transformé par une
// matrice unique ; les marqueurs (robot, base, étiquettes) restent à taille
// fixe et sont placés avec la même matrice pour rester nets.

import { guard } from "lit/directives/guard.js";
import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { rescaleView } from "./view-transform";
import {
  afterRenderFailure,
  currentCanvasBudget,
  isCleaningPath,
  MapModel,
  noteRenderSuccess,
  reduceCanvasBudget,
  renderFailureAction,
  SELECTION_RETRY_MS,
  type Polygon,
  type Pose,
} from "./model";
import type { Palette } from "./palette";
import { NativeFade, NativeImageLoader, nativeIconRadius, nativeTransform, type NativeImage } from "./native-image";
import { canvasPadding, renderMap, renderSelection } from "./renderer";
import { dragsMap } from "./gestures";
import { displayRotation } from "./screen-vector";
import { robotIcon, chargerIcon, routerIcon } from "./markers";
import { moveHandle, translate, type Shape } from "./shapes";
import { NO_FURNITURES, backgroundBox, backgroundUrl, type Background, type LocalFurniture } from "./local-map";

export interface MapTapDetail {
  room: number;
  mm: [number, number];
}

/** Appui long (ou clic droit) : pièce, point en mm et position à l'écran (px dans la carte). */
export interface MapHoldDetail extends MapTapDetail {
  x: number;
  y: number;
}

/** État des pièces pendant un nettoyage (étiquettes cochées, en cours, hors tâche). */
export type RoomStates = ReadonlyMap<number, "done" | "current" | "todo">;

/** Glissement en cours d'une forme : déplacement ou poignée 0 / 1. */
interface ShapeDrag {
  pointerId: number;
  mode: "move" | 0 | 1;
  start: [number, number];
  /** Position de départ à l'écran (px) : sans déplacement, c'est un simple toucher. */
  startPx: { x: number; y: number };
  /** Tolérance (px) avant de considérer un déplacement : plus fine à la souris qu'au doigt. */
  slop: number;
  /** Déplacement commencé (définitif pour ce geste) : la forme suit le pointeur. */
  moved: boolean;
  /** Heure de l'appui : un appui long n'est pas un toucher (il ouvre le menu de la carte). */
  t: number;
  original: Shape;
}

/** Toucher d'une forme sans la déplacer : la forme et le point touché (mm). */
export interface ShapeTapDetail {
  shape: Shape;
  mm: [number, number];
}

const TAP_TOLERANCE = 8;
/** Durée maximale d'un toucher (ms), comme sur la carte. */
const TAP_MAX_MS = 600;
/** Souris : un glisser de quelques pixels déplace déjà une forme (réglage fin). */
const MOUSE_SHAPE_SLOP = 2;
/** Durée d'un appui long (ms). */
const HOLD_MS = 550;
const TOP_RESERVED = 48;
const MIN_ZOOM = 0.6;
const MAX_ZOOM = 14;

/** Nombre de paliers d'opacité du trajet (du plus ancien au plus récent). */
const PATH_FADE_STEPS = 6;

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

/** Inclinaison de la vue 3D (degrés) et réduction pour garder la carte entière à l'écran. */
const TILT = 42;
/** Durée du passage 2D ↔ 3D (transition CSS de `.world`). */
const TILT_TRANSITION_MS = 350;
/** Fondu entre la carte native et le dessin de Dreame Control (ms, comme dans le CSS). */
const NATIVE_FADE_MS = 300;
const TILT_SCALE = 0.86;
/** Hauteur affichée des murs en 3D (mm) : décorative, pas la hauteur réelle. */
const WALL_RELIEF_MM = 220;
/** Demi-hauteur (px) d'une étiquette de pièce, plus un petit écart. */
const LABEL_HALF_HEIGHT = 14;

/** Délai avant de retenter un rendu refusé (canvas refusé par le navigateur). */
const RENDER_RETRY_MS = 1000;
/** Largeur nettoyée de part et d'autre du trajet (mm, brosse + aspiration). */
const CLEAN_WIDTH_MM = 240;

@customElement("dc-map-view")
export class DcMapView extends LitElement {
  @property({ attribute: false }) model?: MapModel;
  @property({ attribute: false }) palette?: Palette;
  @property({ attribute: false }) selected: ReadonlySet<number> = new Set();
  /** Formes éditables affichées par-dessus la carte. */
  @property({ attribute: false }) shapes: Shape[] = [];
  /** Masque les zones et murs enregistrés (affichés en formes par l'éditeur). */
  @property({ type: Boolean }) hideRestrictions = false;
  /** Affiche l'ordre de nettoyage des pièces sur leurs étiquettes. */
  @property({ type: Boolean }) showOrder = false;
  /** Rangs à afficher à la place de ceux du robot (ordre en cours de choix ou en attente). */
  @property({ attribute: false }) orderOverride?: ReadonlyMap<number, number>;
  /** Carte dans une page qui défile : un doigt fait défiler, deux doigts déplacent / zooment. */
  @property({ type: Boolean, reflect: true }) cooperative = false;
  /** Carte figée : ni déplacement ni zoom ; les touches (pièces, formes) restent actives. */
  @property({ type: Boolean, reflect: true }) locked = false;

  /** Progression du nettoyage : étiquettes cochées (terminées), mises en avant (en cours). */
  @property({ attribute: false }) roomStates?: RoomStates;

  /** Vue inclinée en perspective (3D), murs en relief. */
  @property({ type: Boolean, reflect: true }) tilted = false;

  /** Hauteur (px) masquée en bas par un panneau : le cadrage l'évite. */
  @property({ type: Number }) insetBottom = 0;
  /** Carte d'aperçu (historique, récupération, Wi-Fi) : pas d'animation du robot. */
  @property({ type: Boolean }) preview = false;
  /**
   * Carte native : image du moteur de rendu de l'intégration (style de la caméra de carte),
   * sans robot ni trajet, à la place du dessin de Dreame Control ; robot animé et trajet
   * restent dessinés par la vue. Affichée une fois chargée (jusque-là, et si elle ne se
   * décode pas, la carte reste dessinée par Dreame Control).
   */
  @property({ attribute: false }) native: NativeImage | null = null;
  /** Image de fond de l'étage (plan du logement), posée sur la carte à son opacité. */
  @property({ attribute: false }) background: Background | null = null;
  /** Meubles gardés par Home Assistant (robots dont la carte n'en gère pas). */
  @property({ attribute: false }) localFurnitures: readonly LocalFurniture[] = NO_FURNITURES;
  /** Chargement de l'image native (affichée une fois chargée). */
  private readonly _nativeLoader = new NativeImageLoader(() => this.requestUpdate());

  @state() private _hint?: string;
  /**
   * Passage 2D ↔ 3D en cours : les étiquettes (hors de `.world`) sont placées sur la vue
   * finale ; masquées le temps que la carte finisse de s'incliner, sinon elles flottent à côté.
   */
  @state() private _tilting = false;
  /** Image native qui vient d'être quittée : gardée sous le dessin le temps de son fondu. */
  private readonly _fade = new NativeFade(() => this.requestUpdate(), NATIVE_FADE_MS + 50);
  /** Dessin effacé (mémoire rendue) seulement après son fondu vers la carte native. */
  private _clearTimer?: number;
  private _tiltTimer?: number;
  private _hintTimer?: number;
  private _holdTimer?: number;
  /** Heure du dernier appui long (évite le doublon avec le menu contextuel tactile). */
  private _held = 0;
  /** Doigt de l'appui long en cours (menu ouvert) : il ne fait plus glisser la carte. */
  private _holdPointer?: number;
  private _touch?: { mid: { x: number; y: number }; dist: number };
  private _located = false;

  @state() private _scale = 1;
  @state() private _tx = 0;
  @state() private _ty = 0;
  @state() private _gesture = false;
  @state() private _drag?: ShapeDrag & { current: Shape };

  @query("canvas.base") private _canvas?: HTMLCanvasElement;
  @query("canvas.selection") private _selectionCanvas?: HTMLCanvasElement;

  private _fit = 1;
  private _userMoved = false;
  private _pointers = new Map<number, { x: number; y: number }>();
  private _tapStart?: { x: number; y: number; t: number };
  private _pinchDist = 0;
  private _resize?: ResizeObserver;
  private _drawnKey = "";
  private _selectionKey = "";
  /** Nouvel essai programmé après un canvas refusé. */
  private _retryTimer?: number;
  /** Calque de sélection seul refusé, budget au plancher : pas d'essai avant ce moment. */
  private _selectionRetryAt = 0;
  private _selectionTimer?: number;
  /** Centre de la place disponible au dernier cadrage (pour garder la zone regardée). */
  private _viewCenter?: { x: number; y: number };
  /** Carte qui n'a pas pu être dessinée, même à sa plus petite taille (plus d'essai). */
  @state() private _renderGaveUp?: MapModel;
  /** Numéro de la palette dessinée : un thème change toutes ses couleurs, pas seulement deux. */
  private _paletteRef?: Palette;
  private _paletteSerial = 0;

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
    // Retour dans la page pendant une animation (rAF annulé au départ) : le robot
    // est posé à sa dernière position connue, trajet complet.
    if (this._anim) {
      this._pose = { ...this._anim.to };
      this._anim = undefined;
      this._pathShown = Infinity;
    }
    this._resize = new ResizeObserver(() => this._refit(!this._userMoved));
    this._resize.observe(this);
    // Canvas vidés au départ (mémoire) : redessinés tout de suite au retour, même si
    // aucune nouvelle carte n'arrive (réabonnement raté, robot hors ligne) ; un dessin
    // abandonné est retenté (canvas libérés entre-temps).
    this._renderGaveUp = undefined;
    this.requestUpdate();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize?.disconnect();
    cancelAnimationFrame(this._raf);
    window.clearTimeout(this._hintTimer);
    window.clearTimeout(this._holdTimer);
    // Glissé d'une forme interrompu par le retrait : il ne doit pas survivre (il bloquerait le défilement).
    this._drag = undefined;
    window.clearTimeout(this._retryTimer);
    this._retryTimer = undefined;
    window.clearTimeout(this._selectionTimer);
    this._selectionTimer = undefined;
    this._selectionRetryAt = 0;
    window.clearTimeout(this._tiltTimer);
    this._tilting = false;
    this._fade.stop();
    window.clearTimeout(this._clearTimer);
    this._clearTimer = undefined;
    this._pointers.clear();
    this._touch = undefined;
    // Mémoire des canvas rendue tout de suite (iOS limite la mémoire totale des canvas).
    for (const canvas of [this._canvas, this._selectionCanvas]) if (canvas) canvas.width = canvas.height = 0;
    this._drawnKey = this._selectionKey = "";
  }

  /** 1er appui : centre et zoome sur le robot ; 2e appui : vue d'ensemble. */
  locate(): void {
    const pose = this._pose ?? this.model?.robot;
    if (!pose || this._located) {
      this._located = false;
      this.resetView();
      return;
    }
    const scale = Math.max(this._scale, this._fit * 2.5);
    this._scale = scale;
    // Place le robot au centre : on recalcule la translation à partir de sa position projetée.
    // En 3D, le centre visible correspond à un autre point du plan à plat (_toFlat).
    const [x, y] = this._project(this._matrix(), pose.x, pose.y);
    const target = this._toFlat(this.clientWidth / 2, (this.clientHeight + TOP_RESERVED) / 2);
    this._tx += target.x - x;
    this._ty += target.y - y;
    this._userMoved = true;
    this._located = true;
  }

  /** Recentre et adapte la carte à la place disponible. */
  resetView(): void {
    this._userMoved = false;
    this._refit(true);
  }

  /** Point (mm) au centre de la vue : position d'une nouvelle forme. */
  centerMm(): [number, number] {
    // En 3D, le centre visible correspond à un autre point du plan à plat.
    const c = this._toFlat(this.clientWidth / 2, this.clientHeight / 2);
    const [sx, sy] = this._unproject(c.x, c.y);
    return this.model ? this.model.toMm(sx, sy) : [0, 0];
  }

  private get _stageSize(): [number, number] {
    const b = this.model?.bounds;
    return b ? [b.w * this.model!.scale, b.h * this.model!.scale] : [1, 1];
  }

  /** Échelle qui fait tenir toute la carte dans la place disponible. */
  private _computeFit(): { fit: number; vw: number; vh: number; top: number } {
    const [w, h] = this._stageSize;
    const quarter = Math.round((this.model?.rotation ?? 0) / 90) % 2 !== 0;
    const [rw, rh] = quarter ? [h, w] : [w, h];
    // Place réservée en haut pour les puces d'état et le bouton de recentrage.
    const top = TOP_RESERVED;
    const vw = this.clientWidth || 1;
    const vh = Math.max(1, (this.clientHeight || 1) - top - this.insetBottom);
    return { fit: Math.min(vw / rw, vh / rh) * 0.92, vw, vh, top };
  }

  /**
   * Cadrage de la carte modifié (elle s'agrandit pendant le nettoyage) alors que
   * l'utilisateur a zoomé ou déplacé la vue : ce qu'il regarde reste à sa place.
   */
  private _keepView(prev: MapModel, model: MapModel): void {
    const [mx, my] = prev.toMm(prev.bounds.x, prev.bounds.y);
    const before = this._projectWith(prev, this._matrixFor(prev), mx, my);
    this._scale *= prev.scale / model.scale;
    this._fit = this._computeFit().fit;
    const after = this._projectWith(model, this._matrixFor(model), mx, my);
    this._tx += before[0] - after[0];
    this._ty += before[1] - after[1];
  }

  private _refit(reset: boolean): void {
    if (!this.model) return;
    const { fit, vw, vh, top } = this._computeFit();
    const center = { x: vw / 2, y: top + vh / 2 };
    if (reset) {
      this._scale = fit;
      this._tx = center.x;
      this._ty = center.y;
    } else {
      const view = rescaleView({ scale: this._scale, tx: this._tx, ty: this._ty }, fit / this._fit, this._viewCenter ?? center, center);
      this._scale = view.scale;
      this._tx = view.tx;
      this._ty = view.ty;
    }
    this._fit = fit;
    this._viewCenter = center;
  }

  private _matrix(): DOMMatrix {
    return this._matrixFor(this.model);
  }

  private _matrixFor(model?: MapModel): DOMMatrix {
    const [w, h] = model ? [model.bounds.w * model.scale, model.bounds.h * model.scale] : [1, 1];
    return new DOMMatrix()
      .translate(this._tx, this._ty)
      .scale(this._scale)
      // Sens de l'amont (anti-horaire), comme l'image de la caméra et l'appli.
      .rotate(displayRotation(model?.rotation ?? 0))
      .translate(-w / 2, -h / 2);
  }

  /** mm → coordonnées écran (px dans le composant). */
  private _project(m: DOMMatrix, x: number, y: number): [number, number] {
    return this._projectWith(this.model!, m, x, y);
  }

  private _projectWith(model: MapModel, m: DOMMatrix, x: number, y: number): [number, number] {
    const [sx, sy] = model.toScreen(x, y);
    const p = m.transformPoint(
      new DOMPoint((sx - model.bounds.x) * model.scale, (sy - model.bounds.y) * model.scale),
    );
    return [p.x, p.y];
  }

  /** px dans le composant → cases écran de la carte. */
  private _unproject(px: number, py: number): [number, number] {
    const model = this.model!;
    const p = this._matrix().inverse().transformPoint(new DOMPoint(px, py));
    return [p.x / model.scale + model.bounds.x, p.y / model.scale + model.bounds.y];
  }

  // --- Gestes -------------------------------------------------------------

  private _local(ev: PointerEvent | WheelEvent | MouseEvent): { x: number; y: number } {
    const rect = this.getBoundingClientRect();
    return this._toFlat(ev.clientX - rect.left, ev.clientY - rect.top);
  }

  /**
   * Inclinaison de la vue 3D (px du composant → px à l'écran), autour du centre.
   * Les gestes sont ramenés dans le plan à plat avec `_toFlat`.
   */
  private _tiltMatrix(): DOMMatrix | undefined {
    if (!this.tilted) return undefined;
    const cx = this.clientWidth / 2;
    const cy = this.clientHeight / 2;
    const perspective = new DOMMatrix();
    perspective.m34 = -1 / Math.max(600, this.clientHeight * 1.6);
    // Légèrement remontée : l'inclinaison rapproche le fond du centre.
    return new DOMMatrix()
      .translate(cx, cy - this.clientHeight * 0.07)
      .multiply(perspective)
      .rotate(TILT, 0, 0)
      .scale(TILT_SCALE, TILT_SCALE)
      .translate(-cx, -cy);
  }

  /** Point à l'écran → point du plan à plat (inverse de l'inclinaison pour z = 0). */
  private _toFlat(x: number, y: number): { x: number; y: number } {
    const t = this._tiltMatrix();
    if (!t) return { x, y };
    const [a, b, c, d, e, f, g, h, i] = [t.m11, t.m21, t.m41, t.m12, t.m22, t.m42, t.m14, t.m24, t.m44];
    const X = (e * i - f * h) * x - (b * i - c * h) * y + (b * f - c * e);
    const Y = -(d * i - f * g) * x + (a * i - c * g) * y - (a * f - c * d);
    const W = (d * h - e * g) * x - (a * h - b * g) * y + (a * e - b * d);
    return { x: X / W, y: Y / W };
  }

  private _zoomAt(factor: number, cx: number, cy: number): void {
    const next = Math.min(this._fit * MAX_ZOOM, Math.max(this._fit * MIN_ZOOM, this._scale * factor));
    const k = next / this._scale;
    this._tx = cx - (cx - this._tx) * k;
    this._ty = cy - (cy - this._ty) * k;
    this._scale = next;
    this._userMoved = true;
  }

  /** Le doigt (ou le verrou) ne déplace pas la carte : seuls les appuis comptent. */
  private _tapOnly(ev: PointerEvent): boolean {
    // Stylet comme doigt : avec touch-action pan-x pan-y, il fait aussi défiler la page.
    return this.locked || (this.cooperative && (ev.pointerType === "touch" || ev.pointerType === "pen"));
  }

  private _showHint(text: string): void {
    this._hint = text;
    window.clearTimeout(this._hintTimer);
    this._hintTimer = window.setTimeout(() => (this._hint = undefined), 1600);
  }

  private _onPointerDown(ev: PointerEvent): void {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if (!this._tapOnly(ev)) (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    const p = this._local(ev);
    this._pointers.set(ev.pointerId, p);
    window.clearTimeout(this._holdTimer);
    this._holdPointer = undefined;
    if (this._pointers.size === 1) {
      this._tapStart = { ...p, t: Date.now() };
      const rect = this.getBoundingClientRect();
      const screen = { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
      this._holdTimer = window.setTimeout(() => {
        // Toujours immobile : appui long (le relâchement ne sera pas un appui simple).
        if (!this._tapStart) return;
        this._tapStart = undefined;
        this._held = Date.now();
        this._holdPointer = ev.pointerId;
        this._hold(p, screen);
      }, HOLD_MS);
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
      window.clearTimeout(this._holdTimer);
    }
    if (this._tapOnly(ev)) {
      this._pointers.set(ev.pointerId, p);
      if (!this._tapStart && this.cooperative && !this.locked && this._pointers.size === 1) this._showHint(this.hintTouch);
      return;
    }
    if (!dragsMap(this._holdPointer, ev.pointerId, this._pointers.size)) {
      this._pointers.set(ev.pointerId, p);
      return;
    }
    this._gesture = true;
    this._located = false;
    if (this._pointers.size === 1) {
      this._tx += p.x - prev.x;
      this._ty += p.y - prev.y;
      this._userMoved = true;
    } else if (this._pointers.size === 2) {
      // Deux doigts : la carte suit leur milieu et zoome, comme en mode coopératif.
      const [pa, pb] = [...this._pointers.values()];
      const before = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
      this._pointers.set(ev.pointerId, p);
      const [a, b] = [...this._pointers.values()];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this._tx += mid.x - before.x;
      this._ty += mid.y - before.y;
      this._userMoved = true;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (this._pinchDist > 0) this._zoomAt(dist / this._pinchDist, mid.x, mid.y);
      this._pinchDist = dist;
      return;
    }
    this._pointers.set(ev.pointerId, p);
  }

  /** Signale un appui long au point `flat` (plan de la carte) affiché en `screen`. */
  private _hold(flat: { x: number; y: number }, screen: { x: number; y: number }): void {
    if (!this.model) return;
    const [sx, sy] = this._unproject(flat.x, flat.y);
    const detail: MapHoldDetail = { room: this.model.roomAt(sx, sy), mm: this.model.toMm(sx, sy), ...screen };
    this.dispatchEvent(new CustomEvent("map-hold", { detail, bubbles: true, composed: true }));
  }

  /** Clic droit (souris) : même menu que l'appui long ; le menu du navigateur est évité. */
  private _onContextMenu(ev: MouseEvent): void {
    ev.preventDefault();
    // Android envoie contextmenu avant la fin du minuteur d'appui long : un seul menu.
    window.clearTimeout(this._holdTimer);
    this._tapStart = undefined;
    if (Date.now() - this._held < 1000) return; // appui long tactile déjà traité
    this._held = Date.now();
    const rect = this.getBoundingClientRect();
    this._hold(this._local(ev), { x: ev.clientX - rect.left, y: ev.clientY - rect.top });
  }

  private _onPointerUp(ev: PointerEvent): void {
    if (!this._pointers.has(ev.pointerId)) return; // déjà relâché (lostpointercapture après pointerup)
    window.clearTimeout(this._holdTimer);
    this._pointers.delete(ev.pointerId);
    if (this._holdPointer === ev.pointerId) this._holdPointer = undefined;
    if (this._pointers.size === 0) this._gesture = false;
    // Trois doigts puis deux : écart de référence recalculé, sinon le zoom saute.
    if (this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      this._pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
    const start = this._tapStart;
    this._tapStart = undefined;
    // Défilement de la page (pointercancel) ou deuxième doigt : pas un appui.
    if (ev.type !== "pointerup") return;
    if (!start || !this.model || Date.now() - start.t > TAP_MAX_MS) return;
    const [sx, sy] = this._unproject(start.x, start.y);
    const detail: MapTapDetail = { room: this.model.roomAt(sx, sy), mm: this.model.toMm(sx, sy) };
    this.dispatchEvent(new CustomEvent("map-tap", { detail, bubbles: true, composed: true }));
  }

  /**
   * Doigts posés sur la carte (pas ceux posés ailleurs sur l'écran). Pas `targetTouches` :
   * il ne garde que les doigts posés sur le MÊME élément (canvas, étiquette, forme…),
   * donc un doigt sur le canvas et l'autre sur une étiquette ne feraient qu'« un » doigt.
   */
  private _mapTouches(ev: TouchEvent): Touch[] {
    const viewport = ev.currentTarget as Node | null;
    return [...ev.touches].filter((t) => !viewport || viewport.contains(t.target as Node));
  }

  private _touchInfo(touches: Touch[]) {
    const rect = this.getBoundingClientRect();
    const [a, b] = [touches[0], touches[1]];
    return {
      mid: this._toFlat((a.clientX + b.clientX) / 2 - rect.left, (a.clientY + b.clientY) / 2 - rect.top),
      dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    };
  }

  private _touchHandler = {
    passive: false,
    handleEvent: (ev: TouchEvent) => {
      // Doigt glissé sur une forme tenue (zone, meuble…) : le geste la déplace. Sans cela, sur
      // une page qui défile, le navigateur le prend pour un défilement et l'annule
      // (pointercancel). Seul touchmove est annulé : touchstart garde l'appui long (menu).
      // Un doigt seulement : à deux doigts, le pincement ci-dessous garde la main.
      const target = ev.target as Element | null;
      if (ev.type === "touchmove" && this._drag && ev.cancelable && ev.touches.length < 2 && target?.closest?.(".shapes")) {
        ev.preventDefault();
        return;
      }
      if (!this.cooperative || this.locked) return;
      const touches = this._mapTouches(ev);
      if (ev.type === "touchend" || ev.type === "touchcancel" || touches.length < 2) {
        this._touch = undefined;
        if (touches.length === 0) this._gesture = false;
        return;
      }
      // Deux doigts : la carte se déplace et zoome, la page ne défile pas.
      ev.preventDefault();
      const info = this._touchInfo(touches);
      if (this._touch) {
        this._gesture = true;
        this._located = false;
        this._tx += info.mid.x - this._touch.mid.x;
        this._ty += info.mid.y - this._touch.mid.y;
        if (this._touch.dist > 0) this._zoomAt(info.dist / this._touch.dist, info.mid.x, info.mid.y);
        this._userMoved = true;
      }
      this._touch = info;
    },
  };

  /** Textes d'aide (fournis par la vue, traduits). */
  @property({ attribute: false }) hintTouch = "Use two fingers to move the map";
  @property({ attribute: false }) hintWheel = "Ctrl + scroll to zoom the map";
  /** Message si la carte ne peut pas être dessinée (mémoire de l'appareil insuffisante). */
  @property({ attribute: false }) renderFailedLabel = "Unable to draw the map";
  /** Libellé accessible des obstacles détectés. */
  @property({ attribute: false }) obstacleLabel = "Obstacle";
  /** Nom d'un type d'obstacle (« Chaussure », « Câble »…) ; sinon obstacleLabel. */
  @property({ attribute: false }) obstacleName?: (type: number) => string;
  /** Libellé accessible de la croix de suppression d'une forme. */
  @property({ attribute: false }) deleteLabel = "Delete";

  // --- Formes éditables ----------------------------------------------------

  private _mmAt(ev: PointerEvent): [number, number] {
    const p = this._local(ev);
    const [sx, sy] = this._unproject(p.x, p.y);
    return this.model!.toMm(sx, sy);
  }

  private _onShapeDown(ev: PointerEvent, shape: Shape, mode: ShapeDrag["mode"]): void {
    // Clic droit, molette : ni déplacement ni toucher (comme sur la carte).
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    ev.stopPropagation();
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    this._drag = {
      pointerId: ev.pointerId,
      mode,
      start: this._mmAt(ev),
      startPx: { x: ev.clientX, y: ev.clientY },
      slop: ev.pointerType === "mouse" ? MOUSE_SHAPE_SLOP : TAP_TOLERANCE,
      moved: false,
      t: Date.now(),
      original: shape,
      current: shape,
    };
  }

  private _onShapeMove(ev: PointerEvent): void {
    const drag = this._drag;
    if (!drag || drag.pointerId !== ev.pointerId) return;
    ev.stopPropagation();
    // Tant que le pointeur reste dans la tolérance, la forme ne bouge pas (un toucher reste un toucher).
    if (!drag.moved && Math.hypot(ev.clientX - drag.startPx.x, ev.clientY - drag.startPx.y) < drag.slop) return;
    const [x, y] = this._mmAt(ev);
    const current =
      drag.mode === "move"
        ? translate(drag.original, x - drag.start[0], y - drag.start[1])
        : moveHandle(drag.original, drag.mode, x, y);
    this._drag = { ...drag, moved: true, current };
  }

  private _onShapeUp(ev: PointerEvent): void {
    const drag = this._drag;
    if (!drag || drag.pointerId !== ev.pointerId) return;
    ev.stopPropagation();
    this._drag = undefined;
    // Geste interrompu (défilement, appel entrant…) : la forme reprend sa place.
    if (ev.type === "pointercancel") return;
    // Pas de déplacement (au doigt près) : un toucher, pas une modification. La forme n'a
    // pas bougé, et la section peut traiter le toucher (ex. un meuble sous une zone).
    if (!drag.moved) {
      // Appui long : le menu de la carte s'en charge, ce n'est pas un toucher de la forme.
      if (Date.now() - drag.t > TAP_MAX_MS) return;
      const detail: ShapeTapDetail = { shape: drag.original, mm: drag.start };
      this.dispatchEvent(new CustomEvent("shape-tap", { detail, bubbles: true, composed: true }));
      return;
    }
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
        if (shape.kind === "point") {
          return svg`<g class="target" transform="translate(${a[0]} ${a[1]})"
            @pointerdown=${down("move")} @pointermove=${move} @pointerup=${up} @pointercancel=${up}>
            <circle class="target-halo" r="22" /><circle class="target-dot" r="9" />
          </g>`;
        }
        let body;
        let del: [number, number];
        if (shape.kind === "rect") {
          const c = this._project(m, x1, y0);
          const d = this._project(m, x0, y1);
          // Cadre de l'image de fond : il couvre souvent toute la carte, son intérieur laisse
          // donc passer les gestes de la carte (zoom, déplacement) ; poignée centrale pour le déplacer.
          body =
            shape.style === "background"
              ? svg`<polygon class="frame ${shape.style}" points="${a} ${c} ${b} ${d}" />`
              : svg`<polygon class="body ${shape.style}" points="${a} ${c} ${b} ${d}"
            @pointerdown=${down("move")} @pointermove=${move} @pointerup=${up} @pointercancel=${up} />`;
          del = c;
        } else {
          body = svg`<line class="body ${shape.style}" x1=${a[0]} y1=${a[1]} x2=${b[0]} y2=${b[1]}
            @pointerdown=${down("move")} @pointermove=${move} @pointerup=${up} @pointercancel=${up} />`;
          del = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 22];
        }
        // Cadre de l'image de fond : on la retire depuis l'onglet, pas d'un geste sur la carte.
        if (shape.style === "background") {
          const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          return svg`<g>${body}${handle(a, 0)}${handle(b, 1)}
            <g class="move-handle" transform="translate(${mid[0]} ${mid[1]})"
              @pointerdown=${down("move")} @pointermove=${move} @pointerup=${up} @pointercancel=${up}>
              <circle r="16" /><path d="M0 -10 L0 10 M-10 0 L10 0 M-3 -7 L0 -10 L3 -7 M-3 7 L0 10 L3 7 M-7 -3 L-10 0 L-7 3 M7 -3 L10 0 L7 3" />
            </g>
          </g>`;
        }
        return svg`<g>
          ${body}${handle(a, 0)}${handle(b, 1)}
          <g class="delete" transform="translate(${del[0]} ${del[1]})" role="button" tabindex="0" aria-label=${this.deleteLabel}
            @pointerdown=${(ev: PointerEvent) => ev.stopPropagation()} @click=${(ev: Event) => this._deleteShape(ev, shape)}
            @keydown=${(ev: KeyboardEvent) => {
              if (["Enter", " ", "Delete", "Backspace"].includes(ev.key)) {
                ev.preventDefault();
                this._deleteShape(ev, shape);
              }
            }}>
            <circle r="11" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" />
          </g>
        </g>`;
      })}
    </svg>`;
  }

  private _onWheel(ev: WheelEvent): void {
    if (this.locked) return;
    // Dans une page qui défile, la molette fait défiler ; Ctrl + molette zoome.
    if (this.cooperative && !ev.ctrlKey) {
      this._showHint(this.hintWheel);
      return;
    }
    ev.preventDefault();
    this._located = false;
    const p = this._local(ev);
    this._zoomAt(Math.exp(-ev.deltaY * 0.0015), p.x, p.y);
  }

  // --- Rendu --------------------------------------------------------------

  protected willUpdate(changed: Map<string, unknown>): void {
    // Autre carte affichée (y compris la même revenue après un aperçu) : nouvel essai de
    // dessin, même si elle avait été abandonnée (la mémoire a pu être libérée).
    if (changed.has("model")) this._renderGaveUp = undefined;
    if (changed.has("native")) this._nativeLoader.request(this.native);
    if (changed.has("tilted") && changed.get("tilted") !== undefined && this.isConnected) {
      this._tilting = true;
      window.clearTimeout(this._tiltTimer);
      this._tiltTimer = window.setTimeout(() => (this._tilting = false), TILT_TRANSITION_MS);
    }
    if (changed.has("insetBottom") && changed.get("insetBottom") !== undefined && !this._userMoved) this._refit(true);
    // Autre étage, autre robot, ou aperçu ouvert / fermé (autre carte, même étage) : l'ancienne
    // image ne se pose plus sur ce plateau.
    const prevModel = changed.get("model") as MapModel | undefined;
    const otherMap = (!!prevModel && prevModel.floorId !== this.model?.floorId) || changed.has("preview");
    this._fade.track(this._nativeActive, otherMap || !this.isConnected);
    if (changed.has("model") && this.model) {
      const prev = changed.get("model") as MapModel | undefined;
      const model = this.model;
      // Même étage (carte enregistrée) : l'identifiant de la carte en direct peut changer
      // d'un nettoyage à l'autre sans que la vue de l'utilisateur doive être perdue.
      const sameMap = !!prev && prev.floorId === model.floorId && prev.rotation === model.rotation;
      const b = prev?.bounds;
      const moved =
        !!prev &&
        (b!.x !== model.bounds.x || b!.y !== model.bounds.y || b!.w !== model.bounds.w || b!.h !== model.bounds.h ||
          prev.left !== model.left || prev.top !== model.top || prev.height !== model.height || prev.scale !== model.scale);
      if (!sameMap) {
        // Autre carte (autre étage, autre robot) : vue d'ensemble.
        this._userMoved = false;
        this._located = false;
        this._refit(true);
      } else if (moved) {
        if (this._userMoved) this._keepView(prev!, model);
        else this._refit(true);
      }
      // Aperçu, ou retour en direct depuis un aperçu : le robot est posé, pas animé
      // (il glisserait entre deux cartes qui n'ont rien à voir).
      const animate = sameMap && !this.preview && !changed.has("preview");
      this._onRobot(model, animate ? prev : undefined);
    } else if (changed.has("preview") && this.model) {
      this._onRobot(this.model, undefined);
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
    return `translate(${x}px, ${y}px) rotate(${model.screenAngle(pose.angle) + displayRotation(model.rotation)}deg)`;
  }

  /**
   * Image native affichée (et pas seulement demandée) : adresse et matrice qui la pose
   * dans le plateau du modèle affiché, d'après la calibration de CETTE image ; robot et
   * trajet masqués dans les options de l'intégration.
   */
  private get _nativeActive(): { src: string; transform: string; hideRobot: boolean; hidePath: boolean } | undefined {
    const shown = this.native && this.model ? this._nativeLoader.shown : undefined;
    const transform = shown && nativeTransform(this.model!, shown.toImage);
    return shown && transform
      ? { src: shown.src, transform, hideRobot: !!shown.hideRobot, hidePath: !!shown.hidePath }
      : undefined;
  }

  protected updated(): void {
    // Retirée de la page : canvas libérés au départ, ne pas les réallouer hors page (un
    // changement de propriété du parent relancerait tout le dessin).
    if (!this.isConnected) return;
    if (!this.model || !this.palette || !this._canvas) return;
    const relief = this.tilted ? WALL_RELIEF_MM / this.model.grid : 0;
    // La carte n'est redessinée que si les cases, les couleurs, le thème ou la vue changent ;
    // la sélection a son propre calque.
    if (this.palette !== this._paletteRef) {
      this._paletteRef = this.palette;
      this._paletteSerial++;
    }
    // Rotation (sens du relief 3D) et échelle (carte reconstruite plus petite) font partie
    // du dessin : les changer doit le refaire même si les cases sont les mêmes.
    const base = `${this.model.layersKey}:${this._paletteSerial}:${this.tilted}:${this.model.rotation}:${this.model.scale}`;
    const key = `${base}:${this.model.rooms.map((r) => r.colorIndex).join(",")}`;
    // Canvas refusé (mémoire iOS) : nouvel essai après un délai, pas à chaque image
    // (sinon chaque geste relance tout le dessin et la carte saccade) ; plus du tout si
    // la carte ne peut pas être dessinée plus petite (message affiché).
    if (this._retryTimer !== undefined || this._renderGaveUp === this.model) return;
    // Clés mémorisées seulement après un rendu réussi : la carte n'est jamais laissée blanche.
    let mapFailed = false;
    let selectionFailed = false;
    let drew = false;
    if (this._nativeActive) {
      // Carte native : le dessin de Dreame Control n'est plus fait ; celui déjà là s'efface en
      // fondu au-dessus de l'image, puis sa mémoire est rendue.
      if (this._canvas.width && this._clearTimer === undefined) {
        this._clearTimer = window.setTimeout(() => {
          this._clearTimer = undefined;
          if (!this._nativeActive || !this._canvas) return;
          this._canvas.width = this._canvas.height = 0;
          this._drawnKey = "";
        }, NATIVE_FADE_MS + 50);
      }
    } else {
      // Revenu au dessin pendant son fondu : il est encore là (et sa clé aussi).
      window.clearTimeout(this._clearTimer);
      this._clearTimer = undefined;
    }
    if (!this._nativeActive && (key !== this._drawnKey || this._canvas.width <= 1)) {
      drew = true;
      const ok = renderMap(this._canvas, this.model, this.palette, relief);
      this._drawnKey = ok ? key : "";
      mapFailed = !ok;
    }
    const selectionKey = `${base}:${[...this.selected].join(",")}`;
    if (this._selectionCanvas && selectionKey !== this._selectionKey && Date.now() >= this._selectionRetryAt) {
      drew = true;
      const ok = renderSelection(this._selectionCanvas, this.model, this.palette, this.selected, relief);
      this._selectionKey = ok ? selectionKey : "";
      selectionFailed = !ok;
      // Calque refusé : vidé (ni sélection à moitié dessinée ni mémoire gardée).
      if (!ok) this._selectionCanvas.width = this._selectionCanvas.height = 0;
    }
    if (mapFailed || selectionFailed) {
      // Les cartes suivantes seront dessinées plus petites (moins de mémoire) ; la carte
      // affichée aussi : sa vue la reconstruit (sinon, robot à la base sans nouvelle carte,
      // elle resterait blanche, retentée chaque seconde à la même taille).
      const before = currentCanvasBudget();
      const decision = renderFailureAction(mapFailed, afterRenderFailure(this.model, before, reduceCanvasBudget()));
      if (decision === "selection-later") {
        // Seul le calque de sélection est refusé : la carte reste affichée et dessinée
        // normalement ; la sélection est retentée plus tard, sans message.
        this._selectionRetryAt = Date.now() + SELECTION_RETRY_MS;
        window.clearTimeout(this._selectionTimer);
        this._selectionTimer = window.setTimeout(() => {
          this._selectionTimer = undefined;
          this.requestUpdate();
        }, SELECTION_RETRY_MS);
        return;
      }
      if (decision === "give-up") {
        this._renderGaveUp = this.model;
        return;
      }
      if (decision === "rebuild") this.dispatchEvent(new CustomEvent("map-too-large", { bubbles: true, composed: true }));
      this._retryTimer = window.setTimeout(() => {
        this._retryTimer = undefined;
        this.requestUpdate();
      }, RENDER_RETRY_MS);
    } else if (drew) {
      // Dessin réussi : le budget réduit par un pic de mémoire peut remonter avec le temps.
      noteRenderSuccess();
    }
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
    // Carte native : zones, murs et tapis sont sur l'image ; le trajet n'y est pas (il
    // suit le robot animé), sauf s'il est masqué dans les options de l'intégration.
    const native = this._nativeActive;
    return svg`
      <svg class="overlay" viewBox="0 0 ${b.w} ${b.h}" preserveAspectRatio="none">
        ${this.background ? this._renderBackground(this.background) : nothing}
        ${native?.hidePath ? nothing : this._renderPath(pt, pal.path)}
        ${native ? nothing : guard([model, this.hideRestrictions], () => this._staticOverlay(pt))}
        ${this.hideRestrictions ? nothing : guard([model, this.localFurnitures], () => this.localFurnitures.map((f) => this._furniture(pt, f)))}
      </svg>`;
  }

  /** Meuble (du robot ou gardé par HA) : rectangle tourné autour de son centre. */
  private _furniture(pt: (x: number, y: number) => string, f: { x: number; y: number; width: number; height: number; angle: number }) {
    const grid = this.model!.grid;
    const [cx, cy] = pt(f.x, f.y).split(",").map(Number);
    const w = f.width / grid;
    const h = f.height / grid;
    return svg`<rect class="furniture" x=${cx - w / 2} y=${cy - h / 2} width=${w} height=${h} rx="0.6"
      transform="rotate(${-f.angle} ${cx} ${cy})" />`;
  }

  /** Image de fond : rectangle de l'image tourné autour de son centre, sans déformation. */
  private _renderBackground(bg: Background) {
    const box = backgroundBox(this.model!, bg);
    return svg`<image class="background" href=${backgroundUrl(bg)} x=${box.x} y=${box.y} width=${box.w} height=${box.h}
      preserveAspectRatio="none" opacity=${bg.opacity} transform="rotate(${box.rotate} ${box.cx} ${box.cy})" />`;
  }

  /** Zones, murs, meubles… : recalculés seulement quand la carte change (pas pendant un zoom). */
  private _staticOverlay(pt: (x: number, y: number) => string) {
    const model = this.model!;
    return svg`
        ${(model.carpets ?? []).map((p, i) => {
          // Tapis masqué par le robot : non dessiné (comme le rendu amont).
          if (model.carpetHidden[i]) return nothing;
          if (!model.carpetEllipses[i]) return svg`<polygon points=${this._polygon(p)} class="carpet" />`;
          // Tapis rond : ellipse inscrite dans son rectangle.
          const pts = p.map(([x, y]) => pt(x, y).split(",").map(Number));
          const xs = pts.map((q) => q[0]);
          const ys = pts.map((q) => q[1]);
          const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
          return svg`<ellipse cx=${(x0 + x1) / 2} cy=${(y0 + y1) / 2} rx=${(x1 - x0) / 2} ry=${(y1 - y0) / 2} class="carpet" />`;
        })}
        ${model.ramps.map((p) => svg`<polygon points=${this._polygon(p)} class="ramp" />`)}
        ${model.furnitures.map((f) => this._furniture(pt, f))}
        ${this.hideRestrictions ? nothing : model.noGo.map((p) => svg`<polygon points=${this._polygon(p)} class="no-go" />`)}
        ${this.hideRestrictions ? nothing : model.noMop.map((p, i) => (model.noMopHidden[i] ? nothing : svg`<polygon points=${this._polygon(p)} class="no-mop" />`))}
        ${model.activeAreas.map((p) => svg`<polygon points=${this._polygon(p)} class="active" />`)}
        ${[
          ...(this.hideRestrictions ? [] : (model.virtualThresholds ?? []).map((l) => [l, "threshold"] as const)),
          ...model.passableThresholds.map((l) => [l, "threshold passable"] as const),
          ...model.impassableThresholds.map((l) => [l, "threshold impassable"] as const),
        ].map(([[x0, y0, x1, y1], cls]) => {
          const [a, c] = [pt(x0, y0).split(","), pt(x1, y1).split(",")];
          return svg`<line x1=${a[0]} y1=${a[1]} x2=${c[0]} y2=${c[1]} class=${cls} />`;
        })}
        ${(this.hideRestrictions ? [] : model.walls).map(([x0, y0, x1, y1]) => {
          const [a, c] = [pt(x0, y0).split(","), pt(x1, y1).split(",")];
          return svg`<line x1=${a[0]} y1=${a[1]} x2=${c[0]} y2=${c[1]} class="wall" />`;
        })}`;
  }

  /**
   * Tracé du robot : courbes lissées, plus marqué vers la fin (le plus récent),
   * et surface nettoyée en clair dessous. Pendant l'animation, il s'arrête au robot affiché.
   */
  private _renderPath(pt: (x: number, y: number) => string, color: string) {
    const pal = this.palette!;
    // Tracé recalculé seulement si la carte, la partie affichée ou les couleurs changent (pas au zoom).
    const body = guard([this.model, this._pathShown, color, pal.cleaned, pal.cleanedOpacity], () => this._pathBody(pt, color));
    return svg`${body}${this._pathTail(pt, color)}`;
  }

  /** Points du tracé déjà affichés (s'arrête au robot affiché pendant l'animation). */
  private _pathLines(pt: (x: number, y: number) => string): Array<{ cleaning: boolean; pts: number[][] }> {
    const model = this.model!;
    let budget = this._pathShown;
    const lines: Array<{ cleaning: boolean; pts: number[][] }> = [];
    for (const line of model.path) {
      const pts: number[][] = [];
      for (let i = 0; i + 1 < line.points.length && budget > 0; i += 2, budget--) {
        pts.push(pt(line.points[i], line.points[i + 1]).split(",").map(Number));
      }
      if (pts.length) lines.push({ cleaning: isCleaningPath(line.type), pts });
    }
    return lines;
  }

  /** Dernier point affiché du tracé (mm), sans reconstruire les lignes. */
  private _lastPathPoint(): [number, number] | undefined {
    let budget = this._pathShown;
    let last: [number, number] | undefined;
    for (const line of this.model!.path) {
      const count = Math.min(Math.floor(line.points.length / 2), budget);
      if (count > 0) last = [line.points[(count - 1) * 2], line.points[(count - 1) * 2 + 1]];
      budget -= count;
      if (budget <= 0) break;
    }
    return last;
  }

  /** Segment qui relie la fin du tracé au robot pendant son animation. */
  private _pathTail(pt: (x: number, y: number) => string, color: string) {
    const pose = this._pose;
    if (!this._anim || !pose) return nothing;
    const end = this._lastPathPoint();
    if (!end) return nothing;
    const [x1, y1] = pt(end[0], end[1]).split(",");
    const [x2, y2] = pt(pose.x, pose.y).split(",");
    return svg`<line class="tail" x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke=${color}
      stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" />`;
  }

  private _pathBody(pt: (x: number, y: number) => string, color: string) {
    const model = this.model!;
    const pal = this.palette!;
    const lines = this._pathLines(pt);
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
  }

  /**
   * Noms des pièces : hors du plan incliné (toujours droits et nets en 3D),
   * placés au point où la vue inclinée montre le centre de la pièce.
   */
  private _labels() {
    const model = this.model!;
    const m = this._matrix();
    const tilt = this._tiltMatrix();
    const iconBelow = this._nativeActive ? nativeIconRadius(model) * model.scale * this._scale + LABEL_HALF_HEIGHT : 0;
    return model.rooms
      .filter((r) => !r.hidden)
      .map((room) => {
        let [x, y] = this._project(m, room.x, room.y);
        // Carte native : étiquette sous l'icône de la pièce dessinée sur l'image.
        y += iconBelow;
        if (tilt) {
          const p = tilt.transformPoint(new DOMPoint(x, y, 0, 1));
          [x, y] = [p.x / p.w, p.y / p.w];
        }
        const sel = this.selected.has(room.id);
        const rank = this.orderOverride ? (this.orderOverride.get(room.id) ?? 0) : this.showOrder ? room.order : 0;
        const order = rank > 0 ? html`<span class="order">${rank}</span>` : nothing;
        // Pendant un nettoyage : ✓ terminée, point animé en cours, atténuée hors de la tâche.
        const progress = this.roomStates?.size ? (this.roomStates.get(room.id) ?? "out") : "";
        const mark = progress === "done" ? html`<span class="done-mark">✓</span>` : progress === "current" ? html`<span class="pulse"></span>` : nothing;
        return html`<div class="label ${sel ? "selected" : ""} ${progress}" style="transform:translate(${x}px, ${y}px) translate(-50%, -50%)">${mark}${order}${room.name}</div>`;
      });
  }

  /** Robot, base et obstacles : posés sur le plan (inclinés avec lui en 3D). */
  private _markers() {
    const model = this.model!;
    const m = this._matrix();
    // Carte native : la base est sur l'image ; le robot n'y est pas (il est animé ici),
    // sauf s'il est masqué dans les options de l'intégration.
    const nativeImage = this._nativeActive;
    const native = !!nativeImage;
    const charger = model.charger && !native
      ? (() => {
          const [x, y] = this._project(m, model.charger.x, model.charger.y);
          return html`<div class="marker charger" style="transform:translate(${x}px, ${y}px)">${chargerIcon}</div>`;
        })()
      : nothing;
    // Carte Wi-Fi : position du routeur indiquée par l'utilisateur.
    const router =
      model.wifi && model.router && !native
        ? (() => {
            const [x, y] = this._project(m, model.router.x, model.router.y);
            return html`<div class="marker charger" style="transform:translate(${x}px, ${y}px)">${routerIcon}</div>`;
          })()
        : nothing;
    // Cible d'un « aller ici » ou d'un nettoyage localisé en cours.
    const targets = model.activePoints.map(([px, py]) => {
      const [x, y] = this._project(m, px, py);
      return html`<div class="marker target" style="transform:translate(${x}px, ${y}px)"><span></span></div>`;
    });
    const pose = this._pose ?? model.robot;
    const robot = pose && !nativeImage?.hideRobot ? html`<div class="marker robot" style="transform:${this._robotTransform(pose)}">${robotIcon}</div>` : nothing;
    const obstacles = model.obstacles.map((o) => {
      const [x, y] = this._project(m, o.x, o.y);
      return html`<button
        class="obstacle ${o.hasPicture ? "photo" : ""}"
        aria-label=${this.obstacleName?.(o.type) ?? this.obstacleLabel}
        style="transform:translate(${x}px, ${y}px) translate(-50%, -50%)"
        @pointerdown=${(e: Event) => e.stopPropagation()}
        @click=${() => this.dispatchEvent(new CustomEvent("obstacle-tap", { detail: o, bubbles: true, composed: true }))}
      ></button>`;
    });
    return html`${obstacles}${router}${charger}${targets}${robot}`;
  }

  render() {
    if (!this.model || !this.palette) return nothing;
    const [w, h] = this._stageSize;
    // Vue 3D : canvas agrandi d'une marge (relief des murs, épaisseur du plancher).
    const pad = canvasPadding(this.model, this.tilted ? WALL_RELIEF_MM / this.model.grid : 0);
    const native = this._nativeActive;
    const shownImage = native ?? this._fade.leaving;
    const padStyle = pad ? `inset:-${pad}px;width:calc(100% + ${2 * pad}px);height:calc(100% + ${2 * pad}px)` : "";
    return html`
      <div
        class="viewport ${this._gesture ? "gesture" : ""}"
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @lostpointercapture=${this._onPointerUp}
        @wheel=${this._onWheel}
        @touchstart=${this._touchHandler}
        @touchmove=${this._touchHandler}
        @touchend=${this._touchHandler}
        @touchcancel=${this._touchHandler}
        @contextmenu=${this._onContextMenu}
      >
        <div class="world" style="transform:${this._tiltMatrix()?.toString() ?? "none"}">
          <div class="stage" style="width:${w}px;height:${h}px;transform:${this._matrix().toString()}">
            ${shownImage
              ? // Même élément pour l'image affichée et celle qu'on quitte (pas de nouveau décodage).
                html`<img class="native" src=${shownImage.src} alt="" draggable="false" style="transform:${shownImage.transform}" />`
              : nothing}
            <canvas class="base ${native ? "under-native" : ""}" style=${padStyle}></canvas>
            <canvas class="selection ${native ? "over-native" : ""}" style=${padStyle}></canvas>
            ${this._overlay()}
          </div>
          <div class="markers">${this._markers()}</div>
          ${this._renderShapes()}
        </div>
        <div class="markers labels ${this._tilting ? "tilting" : ""}">${this._labels()}</div>
        <div class="hint-live" aria-live="polite">${this._hint ? html`<div class="hint">${this._hint}</div>` : nothing}</div>
        ${this._renderGaveUp === this.model && !native ? html`<div class="hint" role="status">${this.renderFailedLabel}</div>` : nothing}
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
      -webkit-touch-callout: none;
    }
    /* Page qui défile ou carte verrouillée : le navigateur garde le défilement à un doigt. */
    :host([cooperative]),
    :host([locked]) {
      touch-action: pan-x pan-y;
    }
    :host([locked]) .viewport {
      cursor: default;
    }
    .shapes .body,
    .shapes .handle,
    .shapes .target,
    .shapes .delete {
      touch-action: none;
    }
    .shapes .delete:focus-visible {
      outline: 2px solid var(--primary-color);
    }
    .hint {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      text-align: center;
      font-size: 16px;
      font-weight: 500;
      color: #fff;
      background: rgba(0, 0, 0, 0.45);
      pointer-events: none;
      z-index: 4;
    }
    .viewport {
      position: absolute;
      inset: 0;
      cursor: grab;
    }
    .viewport.gesture {
      cursor: grabbing;
    }
    .world {
      position: absolute;
      inset: 0;
      transform-origin: 0 0;
      transition: transform 0.35s ease;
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
    /* Carte native : image posée par sa matrice de calage (pixels de l'image → plateau). */
    img.native {
      position: absolute;
      left: 0;
      top: 0;
      transform-origin: 0 0;
      max-width: none;
      pointer-events: none;
      user-select: none;
    }
    /* Passage carte native ↔ dessin : fondu enchaîné (le dessin passe au-dessus de l'image). */
    canvas.base,
    canvas.selection {
      transition: opacity 0.3s ease;
    }
    canvas.base.under-native {
      opacity: 0;
    }
    /* Pièces choisies : teinte par-dessus l'image, qui reste visible. */
    canvas.selection.over-native {
      opacity: 0.55;
    }
    @media (prefers-reduced-motion: reduce) {
      canvas.base,
      canvas.selection {
        transition: none;
      }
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
    .carpet {
      fill: rgba(127, 127, 127, 0.12);
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      stroke-dasharray: 2 2;
      vector-effect: non-scaling-stroke;
    }
    .ramp {
      fill: rgba(var(--rgb-warning-color, 255, 166, 0), 0.15);
      stroke: var(--warning-color, #ffa600);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .furniture {
      fill: rgba(127, 127, 127, 0.18);
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .threshold {
      stroke: var(--warning-color, #ffa600);
      stroke-width: 3;
      stroke-dasharray: 4 3;
      stroke-linecap: round;
      vector-effect: non-scaling-stroke;
    }
    .threshold.passable {
      stroke: var(--success-color, #43a047);
      stroke-dasharray: none;
    }
    .threshold.impassable {
      stroke: var(--error-color, #db4437);
      stroke-dasharray: none;
    }
    .hint-live {
      display: contents;
    }
    .obstacle {
      position: absolute;
      left: 0;
      top: 0;
      width: 14px;
      height: 14px;
      padding: 0;
      border-radius: 50%;
      border: 2px solid var(--card-background-color, #fff);
      background: var(--warning-color, #ffa600);
      pointer-events: auto;
      cursor: pointer;
    }
    .obstacle.photo {
      width: 18px;
      height: 18px;
      background: var(--error-color, #db4437);
    }
    /* Cible tactile d'au moins 24 px (le point reste petit à l'écran). */
    .obstacle::before {
      content: "";
      position: absolute;
      inset: -7px;
      border-radius: 50%;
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
    .labels {
      transition: opacity 0.15s ease;
    }
    .labels.tilting {
      opacity: 0;
      transition: none;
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
      background: var(--card-background-color, #fff);
      background: color-mix(in srgb, var(--card-background-color, #fff) 80%, transparent);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
    }
    .order {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 16px;
      height: 16px;
      margin-right: 5px;
      border-radius: 8px;
      font-size: 11px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    /* Étiquette sélectionnée (déjà de la couleur principale) : rang en couleurs inversées. */
    .label.selected .order {
      background: var(--text-primary-color, #fff);
      color: var(--primary-color);
      font-weight: 700;
    }
    .label.done .done-mark {
      margin-right: 4px;
      color: var(--success-color, #43a047);
      font-weight: 700;
    }
    .label.current {
      box-shadow: 0 0 0 2px var(--primary-color), 0 1px 3px rgba(0, 0, 0, 0.18);
    }
    .label.out {
      opacity: 0.5;
    }
    .pulse {
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 6px;
      border-radius: 50%;
      background: var(--primary-color);
      animation: pulse 1.4s ease-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .pulse {
        animation: none;
      }
    }
    @keyframes pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(3, 169, 244, 0.6);
        box-shadow: 0 0 0 0 color-mix(in srgb, var(--primary-color) 60%, transparent);
      }
      100% {
        box-shadow: 0 0 0 8px transparent;
      }
    }
    .label.selected {
      color: var(--text-primary-color, #fff);
      background: var(--primary-color);
    }
    .marker {
      width: 0;
      height: 0;
    }
    /* Cible discrète : anneau pointillé centré sur le point visé. */
    .marker.target span {
      position: absolute;
      left: -9px;
      top: -9px;
      width: 14px;
      height: 14px;
      border: 2px dashed var(--primary-color, #03a9f4);
      border-radius: 50%;
      pointer-events: none;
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
    .shapes polygon.carpet {
      fill: rgba(127, 127, 127, 0.25);
      stroke: var(--secondary-text-color);
    }
    .shapes polygon.frame {
      fill: none;
      stroke: var(--primary-color);
      stroke-width: 2;
      stroke-dasharray: 8 5;
      pointer-events: none;
    }
    .shapes .move-handle {
      pointer-events: auto;
      cursor: move;
      touch-action: none;
    }
    .shapes .move-handle circle {
      fill: var(--primary-color);
      stroke: var(--card-background-color, #fff);
      stroke-width: 2.5;
    }
    .shapes .move-handle path {
      fill: none;
      stroke: var(--text-primary-color, #fff);
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .shapes polygon.furniture {
      fill: rgba(127, 127, 127, 0.3);
      stroke: var(--primary-text-color);
    }
    .shapes line.curtain {
      stroke: var(--info-color, #039be5);
    }
    .shapes line.threshold {
      stroke: var(--warning-color, #ffa600);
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
    .shapes .target {
      pointer-events: auto;
      cursor: move;
    }
    .target-halo {
      fill: rgba(var(--rgb-primary-color, 3, 169, 244), 0.22);
      stroke: var(--primary-color);
      stroke-width: 2;
      stroke-dasharray: 4 3;
    }
    .target-dot {
      fill: var(--primary-color);
      stroke: var(--card-background-color, #fff);
      stroke-width: 3;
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
