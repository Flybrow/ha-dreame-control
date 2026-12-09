// Ajouts gardés par Home Assistant sur la carte, par étage (inconnus du robot) :
// image de fond (un plan du logement) et meubles des robots qui n'en gèrent pas.
// Tout en mm, repère du robot (y vers le haut). Serveur : control/local_map.py.

import type { MapModel } from "./model";
import type { Shape } from "./shapes";

/** Image de fond : image_upload de HA + placement. */
export interface Background {
  image_id: string;
  /** Taille de l'image (px). */
  width: number;
  height: number;
  /** Centre (mm). */
  x: number;
  y: number;
  /** Millimètres par pixel. */
  scale: number;
  /** Degrés, sens inverse des aiguilles d'une montre (repère du robot). */
  angle: number;
  opacity: number;
}

/** Meuble gardé par HA : type (numéros de l'appli Dreame), centre et taille (mm), angle. */
export interface LocalFurniture {
  type: number;
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
}

export interface LocalFloor {
  background?: Background;
  furnitures?: LocalFurniture[];
}

export type LocalFloors = Record<string, LocalFloor>;

export const EMPTY_FLOOR: LocalFloor = Object.freeze({});
export const NO_FURNITURES: readonly LocalFurniture[] = Object.freeze([]);

/** Adresse de l'image (servie par HA sans authentification, identifiant non devinable). */
export const backgroundUrl = (bg: Pick<Background, "image_id">): string => `/api/image/serve/${bg.image_id}/original`;

/** Opacité proposée à l'ajout : la carte reste lisible dessous. */
export const DEFAULT_OPACITY = 0.5;

/** Image posée sur toute la carte affichée (au plus grand sans déborder), centrée. */
export const fitBackground = (model: MapModel, imageId: string, width: number, height: number): Background => {
  const b = model.bounds;
  const [x, y] = model.toMm(b.x + b.w / 2, b.y + b.h / 2);
  const scale = Math.min((b.w * model.grid) / width, (b.h * model.grid) / height);
  return { image_id: imageId, width, height, x, y, scale: round(scale, 3), angle: 0, opacity: DEFAULT_OPACITY };
};

const round = (v: number, digits = 0) => Math.round(v * 10 ** digits) / 10 ** digits;

/** Rectangle droit qui contient l'image tournée, en pixels de l'image (largeur, hauteur). */
const turnedSize = (bg: Background): [number, number] => {
  const a = (bg.angle * Math.PI) / 180;
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  return [bg.width * c + bg.height * s, bg.width * s + bg.height * c];
};

/** Position dans le calque de la carte (cases, origine au coin du cadrage) : rectangle non tourné + rotation (degrés, écran). */
export const backgroundBox = (model: MapModel, bg: Background) => {
  const [sx, sy] = model.toScreen(bg.x, bg.y);
  const w = (bg.width * bg.scale) / model.grid;
  const h = (bg.height * bg.scale) / model.grid;
  const cx = sx - model.bounds.x;
  const cy = sy - model.bounds.y;
  return { x: cx - w / 2, y: cy - h / 2, w, h, cx, cy, rotate: -bg.angle };
};

/** Cadre de réglage posé sur la carte : rectangle droit qui contient l'image (tournée). */
export const backgroundShape = (bg: Background, id = "background"): Shape => {
  const [tw, th] = turnedSize(bg);
  const hw = (tw * bg.scale) / 2;
  const hh = (th * bg.scale) / 2;
  return { id, kind: "rect", style: "background", points: [bg.x - hw, bg.y - hh, bg.x + hw, bg.y + hh].map((v) => Math.round(v)) as Shape["points"] };
};

/**
 * Cadre déplacé ou redimensionné : l'image prend son centre et la taille la plus proche
 * de celle du cadre sans se déformer (moyenne géométrique des deux rapports).
 */
export const placementFromShape = (bg: Background, shape: Shape): Background => {
  const [x0, y0, x1, y1] = shape.points;
  const [tw, th] = turnedSize(bg);
  const scale = Math.sqrt((Math.abs(x1 - x0) / tw) * (Math.abs(y1 - y0) / th));
  return { ...bg, x: Math.round((x0 + x1) / 2), y: Math.round((y0 + y1) / 2), scale: round(scale, 3) || bg.scale };
};

/** Angle ramené dans ]-180, 180]. */
export const normalizeAngle = (angle: number): number => {
  const a = round((((angle % 360) + 540) % 360) - 180, 1);
  return a === -180 ? 180 : a;
};

export const rotateBackground = (bg: Background, delta: number): Background => ({ ...bg, angle: normalizeAngle(bg.angle + delta) });

/** Agrandit (facteur > 1) ou réduit l'image autour de son centre. */
export const zoomBackground = (bg: Background, factor: number): Background => ({ ...bg, scale: round(bg.scale * factor, 3) });

export const moveBackground = (bg: Background, dx: number, dy: number): Background => ({ ...bg, x: Math.round(bg.x + dx), y: Math.round(bg.y + dy) });

/** Même placement (pour savoir s'il reste des réglages à enregistrer). */
export const samePlacement = (a: Background | undefined, b: Background | undefined): boolean =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Ajouts d'un étage (objet vide stable si aucun). */
export const localFloorOf = (floors: LocalFloors | undefined, floorId: number | undefined): LocalFloor =>
  (floorId !== undefined && floors?.[String(floorId)]) || EMPTY_FLOOR;

/**
 * Meubles gardés par HA à utiliser (affichage, zones) : seulement pour un robot qui n'en gère
 * pas, comme l'éditeur (sinon ce sont ceux du robot, et ceux de HA ne seraient plus modifiables).
 */
export const localFurnituresFor = (model: Pick<MapModel, "furnituresSupported"> | undefined, floor: LocalFloor): readonly LocalFurniture[] =>
  model?.furnituresSupported ? NO_FURNITURES : (floor.furnitures ?? NO_FURNITURES);

type Unsubscribe = () => Promise<void>;

/**
 * Abonnement aux ajouts de l'appareil (les autres écrans ouverts suivent les changements).
 * Refusé (intégration plus ancienne) : aucun ajout, sans erreur.
 */
export class LocalMapFeed {
  floors?: LocalFloors;
  private _unsub?: Promise<Unsubscribe>;
  private _token?: object;

  constructor(private readonly _onChange: () => void) {}

  start(subscribe: (callback: (ev: { floors?: LocalFloors }) => void) => Promise<Unsubscribe>): void {
    this.stop();
    const token = {};
    this._token = token;
    const unsub = subscribe((ev) => {
      if (this._token !== token) return;
      this.floors = ev.floors ?? {};
      this._onChange();
    });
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

  /** Autre robot : rien de l'ancien ne doit rester affiché. */
  clear(): void {
    if (!this.floors) return;
    this.floors = undefined;
    this._onChange();
  }
}
