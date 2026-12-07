// Carte « native » : l'image dessinée par le moteur de rendu de l'intégration (même style
// que la caméra de carte, jointe aussi aux notifications), placée sous les calques
// interactifs de la vue (sélection, étiquettes, formes), au lieu du dessin de Dreame Control.
// Elle est rendue SANS robot ni trajet (dreame_control/map/native/subscribe) : la vue les
// dessine par-dessus et anime le robot entre deux positions, comme sur son propre dessin.
//
// Les points de calibration relient des positions du robot (mm) à des pixels de l'image ;
// la vue, elle, place la carte en cases écran (MapModel.toScreen). L'image est posée dans
// le « plateau » de la vue par une matrice CSS image → plateau.

import type { MapModel } from "./model";

export interface CalibrationPoint {
  vacuum: { x: number; y: number };
  map: { x: number; y: number };
}

/** Transformation affine 2D : x' = a·x + c·y + e ; y' = b·x + d·y + f (ordre de CSS matrix()). */
export type Affine = [number, number, number, number, number, number];

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Trois premiers points valides, sinon null. */
const points = (raw: unknown): Array<[number, number, number, number]> | null => {
  if (!Array.isArray(raw)) return null;
  const out: Array<[number, number, number, number]> = [];
  for (const p of raw) {
    const vx = num(p?.vacuum?.x);
    const vy = num(p?.vacuum?.y);
    const mx = num(p?.map?.x);
    const my = num(p?.map?.y);
    if (vx === null || vy === null || mx === null || my === null) return null;
    out.push([vx, vy, mx, my]);
    if (out.length === 3) return out;
  }
  return null;
};

/**
 * Affine mm (robot) → pixels de l'image, d'après trois points de calibration.
 * null si les points manquent ou sont alignés (aucune transformation possible).
 */
export const calibrationAffine = (raw: unknown): Affine | null => {
  const p = points(raw);
  if (!p) return null;
  const [[x0, y0, u0, v0], [x1, y1, u1, v1], [x2, y2, u2, v2]] = p;
  const dx1 = x1 - x0;
  const dy1 = y1 - y0;
  const dx2 = x2 - x0;
  const dy2 = y2 - y0;
  const det = dx1 * dy2 - dx2 * dy1;
  if (!det) return null;
  // Résout [a c; b d] · [dx1 dx2; dy1 dy2] = [du1 du2; dv1 dv2].
  const du1 = u1 - u0;
  const du2 = u2 - u0;
  const dv1 = v1 - v0;
  const dv2 = v2 - v0;
  const a = (du1 * dy2 - du2 * dy1) / det;
  const c = (du2 * dx1 - du1 * dx2) / det;
  const b = (dv1 * dy2 - dv2 * dy1) / det;
  const d = (dv2 * dx1 - dv1 * dx2) / det;
  return [a, b, c, d, u0 - a * x0 - c * y0, v0 - b * x0 - d * y0];
};

const invert = ([a, b, c, d, e, f]: Affine): Affine | null => {
  const det = a * d - b * c;
  if (!det) return null;
  return [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det];
};

/** Composition : d'abord `inner`, puis `outer`. */
const compose = (outer: Affine, inner: Affine): Affine => {
  const [a1, b1, c1, d1, e1, f1] = outer;
  const [a2, b2, c2, d2, e2, f2] = inner;
  return [
    a1 * a2 + c1 * b2,
    b1 * a2 + d1 * b2,
    a1 * c2 + c1 * d2,
    b1 * c2 + d1 * d2,
    a1 * e2 + c1 * f2 + e1,
    b1 * e2 + d1 * f2 + f1,
  ];
};

/** mm → pixels du plateau de la vue (cases écran moins le cadrage, fois l'échelle). */
export const stageAffine = (model: MapModel): Affine => {
  const k = model.scale / model.grid;
  // sx = ((x - left) / grid - bx) · scale ; sy = (height - (y - top) / grid - by) · scale
  return [
    k,
    0,
    0,
    -k,
    (-model.left / model.grid - model.bounds.x) * model.scale,
    (model.height + model.top / model.grid - model.bounds.y) * model.scale,
  ];
};

/**
 * Rayon (cases) des icônes de pièce de l'image, comme les calcule le moteur de rendu
 * (DreameVacuumMapRenderer) : 2,7 % de la largeur de la carte (de sa hauteur si elle est
 * tournée d'un quart de tour), entre 3 et 12 cases (le × 1,3 des petites images ne
 * touche pas les icônes de pièce). Les étiquettes de la vue sont placées dessous au lieu
 * de les cacher.
 */
export const nativeIconRadius = (model: MapModel): number => {
  const quarter = Math.round(model.rotation / 90) % 2 !== 0;
  return Math.max(3, Math.min(12, (quarter ? model.height : model.width) * 0.027));
};

/**
 * Image native : adresse et calibration de CETTE image (mm → pixels de l'image). Robot et
 * trajet n'y sont pas : la vue les dessine, sauf s'ils sont masqués dans les options de
 * l'intégration (`hideRobot`, `hidePath`).
 */
export interface NativeImage {
  src: string;
  toImage: Affine;
  hideRobot?: boolean;
  hidePath?: boolean;
}

/** Valeur CSS `matrix(...)` qui pose l'image dans le plateau du modèle affiché, ou null. */
export const nativeTransform = (model: MapModel, toImage: Affine): string | null => {
  const fromImage = invert(toImage);
  if (!fromImage) return null;
  const m = compose(stageAffine(model), fromImage);
  return m.every(Number.isFinite) ? `matrix(${m.map((v) => +v.toFixed(6)).join(",")})` : null;
};

/**
 * Carte native demandée et possible : vue de dessus (la 3D a besoin des murs du dessin de
 * Dreame Control), carte en direct (pas un aperçu d'historique ou de récupération, que la
 * caméra ne montre pas), hors édition des zones (zones de l'image et formes de l'éditeur
 * se superposeraient).
 */
export const nativeAllowed = (o: { enabled: boolean; tilted: boolean; preview: boolean; editingZones: boolean }): boolean =>
  o.enabled && !o.tilted && !o.preview && !o.editingZones;

/** Image native reçue du serveur, avec l'identifiant de la carte qu'elle montre. */
export interface NativeFrame extends NativeImage {
  mapId: number;
}

/**
 * Message de dreame_control/map/native/subscribe ({image: PNG base64, calibration,
 * map_id, hidden}) → image utilisable, ou null s'il est incomplet ou si la calibration ne
 * permet pas de poser l'image.
 */
export const nativeFrame = (ev: unknown): NativeFrame | null => {
  const e = ev as { image?: unknown; calibration?: unknown; map_id?: unknown; hidden?: unknown } | null;
  if (!e || typeof e.image !== "string" || !e.image) return null;
  const mapId = num(e.map_id);
  const toImage = calibrationAffine(e.calibration);
  if (mapId === null || !toImage || !invert(toImage)) return null;
  const hidden = Array.isArray(e.hidden) ? e.hidden : [];
  return {
    src: `data:image/png;base64,${e.image}`,
    toImage,
    mapId,
    hideRobot: hidden.includes("robot"),
    hidePath: hidden.includes("path"),
  };
};

type Unsubscribe = () => Promise<void>;

/**
 * Abonnement à l'image native : ouvert tant qu'il est voulu (`sync`), un seul à la fois.
 * Un message peut arriver avant la fin de l'appel d'abonnement : un jeton, posé avant,
 * écarte ceux d'un abonnement coupé. Un échec n'est pas réessayé ici (le prochain `sync`
 * voulu le relance). L'image reçue reste après la coupure (reconnexion, onglet caché),
 * jusqu'à `clear`.
 */
export class NativeFeed {
  frame?: NativeFrame;
  private _unsub?: Promise<Unsubscribe>;
  private _token?: object;

  constructor(
    private readonly _onChange: () => void,
    private readonly _onReload: () => void,
  ) {}

  sync(want: boolean, subscribe: (callback: (ev: unknown) => void) => Promise<Unsubscribe>): void {
    if (!want) {
      this.stop();
      return;
    }
    if (this._unsub) return;
    const token = {};
    this._token = token;
    const unsub = subscribe((ev) => {
      if (this._token !== token) return;
      // Intégration rechargée : réabonnement complet (carte et image native).
      if ((ev as { reload?: boolean } | null)?.reload) return this._onReload();
      const frame = nativeFrame(ev);
      if (!frame) return;
      this.frame = frame;
      this._onChange();
    });
    // Message reçu pendant l'appel puis coupure demandée : déjà sans effet (jeton retiré).
    if (this._token !== token) {
      unsub.then((fn) => fn()).catch(() => undefined);
      return;
    }
    this._unsub = unsub;
    unsub.catch(() => {
      if (this._token !== token) return;
      this._token = undefined;
      this._unsub = undefined;
    });
  }

  stop(): void {
    const unsub = this._unsub;
    this._unsub = undefined;
    this._token = undefined;
    unsub?.then((fn) => fn()).catch(() => undefined);
  }

  /** Oublie l'image (carte native quittée, autre robot). */
  clear(): void {
    if (!this.frame) return;
    this.frame = undefined;
    this._onChange();
  }
}

/** Image native de la carte affichée, si elle montre bien cette carte-là (même identifiant). */
export const nativeImageFor = (model: MapModel | undefined, frame: NativeFrame | undefined): NativeImage | null => {
  if (!model || model.empty || model.wifi || !frame) return null;
  return frame.mapId === model.mapId ? frame : null;
};

/** Mêmes image et calibration. */
export const sameNative = (a: NativeImage | null | undefined, b: NativeImage | null | undefined): boolean =>
  a === b ||
  (!!a &&
    !!b &&
    a.src === b.src &&
    !!a.hideRobot === !!b.hideRobot &&
    !!a.hidePath === !!b.hidePath &&
    a.toImage.every((v, i) => v === b.toImage[i]));

type LoadFn = (src: string, done: (ok: boolean) => void) => void;

const browserLoad: LoadFn = (src, done) => {
  const img = new Image();
  img.onload = () => done(true);
  img.onerror = () => done(false);
  img.src = src;
};

/**
 * Chargement de l'image native, à part de son affichage :
 * - une nouvelle image n'est affichée qu'une fois chargée (jusque-là, la précédente
 *   reste, avec SA calibration : la vue recalcule sa matrice pour le modèle affiché) ;
 * - une image qui ne se décode pas n'est plus redemandée (retour au dessin de Dreame
 *   Control jusqu'à l'image suivante) ;
 * - une même demande répétée (à chaque mise à jour de HA) ne fait rien.
 */
export class NativeImageLoader {
  /** Image chargée, à afficher. */
  shown?: NativeImage;
  private _pending?: NativeImage;
  private _failed?: string;

  constructor(
    private readonly _onChange: () => void,
    private readonly _load: LoadFn = browserLoad,
  ) {}

  request(next: NativeImage | null): void {
    if (!next) {
      this._pending = undefined;
      if (this.shown) {
        this.shown = undefined;
        this._onChange();
      }
      return;
    }
    if (next.src === this.shown?.src) {
      // Même image, autre calibration : pas de nouveau chargement.
      this._pending = undefined;
      if (!sameNative(next, this.shown)) {
        this.shown = next;
        this._onChange();
      }
      return;
    }
    if (next.src === this._failed) {
      // Image déjà en échec : un chargement d'une autre image ne doit plus l'emporter.
      this._pending = undefined;
      return;
    }
    if (next.src === this._pending?.src) {
      this._pending = next;
      return;
    }
    this._pending = next;
    this._load(next.src, (ok) => {
      if (this._pending?.src !== next.src) return;
      const loaded = this._pending;
      this._pending = undefined;
      if (ok) {
        this.shown = loaded;
      } else {
        this._failed = next.src;
        this.shown = undefined;
      }
      this._onChange();
    });
  }
}

/** Image native posée sur le plateau (adresse et matrice de calage). */
export interface PlacedNative {
  src: string;
  transform: string;
}

/**
 * Passage de la carte native au dessin de Dreame Control : la dernière image reste sous le
 * dessin le temps de son fondu (pas de passage par une carte vide), puis disparaît.
 */
export class NativeFade {
  /** Image quittée, à garder sous le dessin. */
  leaving?: PlacedNative;
  private _last?: PlacedNative;
  private _timer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly _onChange: () => void,
    private readonly _ms: number,
  ) {}

  /**
   * À chaque mise à jour : image native affichée (ou aucune).
   * @param drop autre carte (étage, robot) ou vue retirée : l'ancienne image ne se garde pas.
   */
  track(active: PlacedNative | undefined, drop = false): void {
    if (active || drop) {
      this._cancel();
      this.leaving = undefined;
    } else if (this._last) {
      this.leaving = { src: this._last.src, transform: this._last.transform };
      this._cancel();
      this._timer = setTimeout(() => {
        this._timer = undefined;
        this.leaving = undefined;
        this._onChange();
      }, this._ms);
    }
    this._last = active ? { src: active.src, transform: active.transform } : undefined;
  }

  stop(): void {
    this._cancel();
    this.leaving = this._last = undefined;
  }

  private _cancel(): void {
    if (this._timer !== undefined) clearTimeout(this._timer);
    this._timer = undefined;
  }
}
