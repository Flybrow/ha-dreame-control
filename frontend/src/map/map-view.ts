// <dc-map-view> : carte interactive (zoom, déplacement, pincement, toucher).
//
// Le « plateau » (canvas des cases + SVG des tracés) est transformé par une
// matrice unique ; les marqueurs (robot, base, étiquettes) restent à taille
// fixe et sont placés avec la même matrice pour rester nets.
// Animation du robot : robot-animator.ts ; dessin des canvas : canvas-layers.ts ; étiquettes
// et marqueurs : marker-layer.ts ; SVG du plateau : overlay-render.ts ; formes : shape-layer.ts.

import { guard } from "lit/directives/guard.js";
import { LitElement, html, nothing, svg } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { rescaleView } from "./view-transform";
import type { MapModel, Pose } from "./model";
import type { Palette } from "./palette";
import { NativeFade, NativeImageLoader, nativeIconRadius, nativeTransform, type NativeImage } from "./native-image";
import { canvasPadding } from "./renderer";
import { dragsMap } from "./gestures";
import { displayRotation } from "./screen-vector";
import { moveHandle, translate, type Shape } from "./shapes";
import { NO_ZONES, type Background, type CleaningZone } from "./local-map";
import { mapViewStyles } from "./map-view.styles";
import { mapPoint, renderBackground, renderBox, renderPathBody, renderPathTail, renderStaticOverlay, type MapPoint } from "./overlay-render";
import { distance, midpoint, zoomAt } from "./pinch";
import { renderShapeLayer, type DragMode } from "./shape-layer";
import { fire } from "../events";
import { RobotAnimator } from "./robot-animator";
import { CanvasLayers } from "./canvas-layers";
import { renderLabels, renderMarkers, type RoomStates } from "./marker-layer";

export type { RoomStates } from "./marker-layer";

export interface MapTapDetail {
  room: number;
  mm: [number, number];
}

/** Appui long (ou clic droit) : pièce, point en mm et position à l'écran (px dans la carte). */
export interface MapHoldDetail extends MapTapDetail {
  x: number;
  y: number;
}

/** Glissement en cours d'une forme : déplacement ou poignée 0 / 1. */
interface ShapeDrag {
  pointerId: number;
  mode: DragMode;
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
  /** Zones de nettoyage nommées de l'étage affiché (gardées par HA). */
  @property({ attribute: false }) cleaningZones: readonly CleaningZone[] = NO_ZONES;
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
  /** Centre de la place disponible au dernier cadrage (pour garder la zone regardée). */
  private _viewCenter?: { x: number; y: number };
  /** Carte qui n'a pas pu être dessinée, même à sa plus petite taille (plus d'essai). */
  @state() private _renderGaveUp?: MapModel;
  /** Calques canvas (cases, sélection). */
  private readonly _layers = new CanvasLayers({
    requestUpdate: () => this.requestUpdate(),
    canvas: () => this._canvas,
    nativeActive: () => !!this._nativeActive,
    tooLarge: () => fire(this, "map-too-large"),
    gaveUp: (model) => (this._renderGaveUp = model),
  });
  /** Robot animé entre deux positions reçues. */
  private readonly _robot = new RobotAnimator(
    () => this._applyRobot(),
    () => this.requestUpdate(),
  );

  connectedCallback(): void {
    super.connectedCallback();
    // Retour dans la page pendant une animation (rAF annulé au départ) : le robot
    // est posé à sa dernière position connue, trajet complet.
    this._robot.resume();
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
    this._robot.stop();
    window.clearTimeout(this._hintTimer);
    window.clearTimeout(this._holdTimer);
    // Glissé d'une forme interrompu par le retrait : il ne doit pas survivre (il bloquerait le défilement).
    this._drag = undefined;
    window.clearTimeout(this._tiltTimer);
    this._tilting = false;
    this._fade.stop();
    this._pointers.clear();
    this._touch = undefined;
    // Mémoire des canvas rendue tout de suite (iOS limite la mémoire totale des canvas).
    this._layers.release([this._canvas, this._selectionCanvas]);
  }

  /** 1er appui : centre et zoome sur le robot ; 2e appui : vue d'ensemble. */
  locate(): void {
    const pose = this._robot.pose ?? this.model?.robot;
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
    if (!this.model) return [0, 0];
    // En 3D, le centre visible correspond à un autre point du plan à plat.
    const c = this._toFlat(this.clientWidth / 2, this.clientHeight / 2);
    const [sx, sy] = this._unproject(c.x, c.y);
    return this.model.toMm(sx, sy);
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
    const view = zoomAt({ scale: this._scale, tx: this._tx, ty: this._ty }, factor, cx, cy, this._fit * MIN_ZOOM, this._fit * MAX_ZOOM);
    this._scale = view.scale;
    this._tx = view.tx;
    this._ty = view.ty;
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
      this._pinchDist = distance(a, b);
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
      const before = midpoint(pa, pb);
      this._pointers.set(ev.pointerId, p);
      const [a, b] = [...this._pointers.values()];
      const mid = midpoint(a, b);
      this._tx += mid.x - before.x;
      this._ty += mid.y - before.y;
      this._userMoved = true;
      const dist = distance(a, b);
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
    fire(this, "map-hold", detail);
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
      this._pinchDist = distance(a, b);
    }
    const start = this._tapStart;
    this._tapStart = undefined;
    // Défilement de la page (pointercancel) ou deuxième doigt : pas un appui.
    if (ev.type !== "pointerup") return;
    if (!start || !this.model || Date.now() - start.t > TAP_MAX_MS) return;
    const [sx, sy] = this._unproject(start.x, start.y);
    const detail: MapTapDetail = { room: this.model.roomAt(sx, sy), mm: this.model.toMm(sx, sy) };
    fire(this, "map-tap", detail);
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
    const [a, b] = [touches[0], touches[1]].map((t) => ({ x: t.clientX, y: t.clientY }));
    const mid = midpoint(a, b);
    return { mid: this._toFlat(mid.x - rect.left, mid.y - rect.top), dist: distance(a, b) };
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
      fire(this, "shape-tap", detail);
      return;
    }
    fire(this, "shape-change", drag.current);
  }

  private _deleteShape(ev: Event, shape: Shape): void {
    ev.stopPropagation();
    fire(this, "shape-delete", shape);
  }

  private _renderShapes() {
    if (!this.shapes.length) return nothing;
    const m = this._matrix();
    const shapes = this.shapes.map((s) => (this._drag?.original.id === s.id ? this._drag.current : s));
    return renderShapeLayer(shapes, {
      project: (x, y) => this._project(m, x, y),
      onDown: (ev, shape, mode) => this._onShapeDown(ev, shape, mode),
      onMove: (ev) => this._onShapeMove(ev),
      onUp: (ev) => this._onShapeUp(ev),
      onDelete: (ev, shape) => this._deleteShape(ev, shape),
      deleteLabel: this.deleteLabel,
    });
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
      this._robot.update(model, animate ? prev : undefined);
    } else if (changed.has("preview") && this.model) {
      this._robot.update(this.model, undefined);
    }
  }

  /** Place le robot et la fin du tracé sans redessiner tout le composant. */
  private _applyRobot(): void {
    const pose = this._robot.pose;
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
    this._layers.draw({
      canvas: this._canvas,
      selectionCanvas: this._selectionCanvas,
      model: this.model,
      palette: this.palette,
      relief: this.tilted ? WALL_RELIEF_MM / this.model.grid : 0,
      tilted: this.tilted,
      selected: this.selected,
      gaveUp: this._renderGaveUp,
      fadeMs: NATIVE_FADE_MS,
    });
  }

  private _overlay() {
    const model = this.model!;
    const pal = this.palette!;
    const { bounds: b } = model;
    const pt = mapPoint(model);
    // Carte native : zones, murs et tapis sont sur l'image ; le trajet n'y est pas (il
    // suit le robot animé), sauf s'il est masqué dans les options de l'intégration.
    const native = this._nativeActive;
    return svg`
      <svg class="overlay" viewBox="0 0 ${b.w} ${b.h}" preserveAspectRatio="none">
        ${this.background ? renderBackground(model, this.background) : nothing}
        ${native?.hidePath ? nothing : this._renderPath(pt, pal.path)}
        ${native ? nothing : guard([model, this.hideRestrictions], () => renderStaticOverlay(model, pt, this.hideRestrictions))}
        ${this.hideRestrictions ? nothing : guard([model, this.cleaningZones], () => this.cleaningZones.map((z) => renderBox(model, pt, z, "cleaning-zone")))}
      </svg>`;
  }

  /**
   * Tracé du robot : courbes lissées, plus marqué vers la fin (le plus récent),
   * et surface nettoyée en clair dessous. Pendant l'animation, il s'arrête au robot affiché.
   */
  private _renderPath(pt: MapPoint, color: string) {
    const pal = this.palette!;
    // Tracé recalculé seulement si la carte, la partie affichée ou les couleurs changent (pas au zoom).
    const model = this.model!;
    const { pose, pathShown } = this._robot;
    const body = guard([model, pathShown, color, pal.cleaned, pal.cleanedOpacity], () => renderPathBody(model, pal, pt, color, pathShown));
    const tail = this._robot.animating && pose ? renderPathTail(model, pt, color, pose, pathShown) : nothing;
    return svg`${body}${tail}`;
  }

  /** Noms des pièces et des zones : hors du plan incliné (toujours droits et nets en 3D). */
  private _labels() {
    const model = this.model!;
    const m = this._matrix();
    return renderLabels({
      model,
      project: (x, y) => this._project(m, x, y),
      tilt: this._tiltMatrix(),
      iconBelow: this._nativeActive ? nativeIconRadius(model) * model.scale * this._scale + LABEL_HALF_HEIGHT : 0,
      selected: this.selected,
      orderOverride: this.orderOverride,
      showOrder: this.showOrder,
      roomStates: this.roomStates,
      // L'éditeur (formes affichées à la place) écrit les noms des zones sur les formes.
      zones: this.hideRestrictions ? NO_ZONES : this.cleaningZones,
    });
  }

  /** Robot, base et obstacles : posés sur le plan (inclinés avec lui en 3D). */
  private _markers() {
    const model = this.model!;
    const m = this._matrix();
    // Carte native : la base est sur l'image ; le robot n'y est pas (il est animé ici),
    // sauf s'il est masqué dans les options de l'intégration.
    const nativeImage = this._nativeActive;
    return renderMarkers({
      model,
      project: (x, y) => this._project(m, x, y),
      native: !!nativeImage,
      hideRobot: !!nativeImage?.hideRobot,
      pose: this._robot.pose ?? model.robot ?? undefined,
      robotTransform: (pose) => this._robotTransform(pose),
      obstacleLabel: (o) => this.obstacleName?.(o.type) ?? this.obstacleLabel,
      onObstacle: (o) => fire(this, "obstacle-tap", o),
    });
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

  static styles = mapViewStyles;
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-map-view": DcMapView;
  }
}
