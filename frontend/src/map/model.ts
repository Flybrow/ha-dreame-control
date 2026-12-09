// Décodage des données de carte du backend (format compact de get_data).
//
// Repère « écran » : unités = cases de la grille, origine en haut à gauche,
// y vers le bas. Le robot utilise des millimètres avec y vers le haut.

/** Données brutes envoyées par dreame_control/map/subscribe. */
export interface RawMap {
  /** [left, top, origLeft, origTop, width, height, grid, rotation, crop, visibleCrop] */
  size?: [number, number, number, number, number, number, number, number, number[], number[] | null];
  data?: Record<string, number[]> | null;
  empty_map?: boolean;
  map_id?: number;
  /** Carte enregistrée (étage) dont la carte en direct est issue. */
  saved_map_id?: number | null;
  frame_id?: number;
  robot_position?: number[] | null;
  charger_position?: number[] | null;
  docked?: boolean;
  robot_status?: number;
  segments?: unknown[][] | null;
  active_segments?: number[] | null;
  active_areas?: number[][] | null;
  active_points?: number[][] | null;
  virtual_walls?: number[][] | null;
  no_go?: number[][] | null;
  no_mop?: number[][] | null;
  carpets?: number[][] | null;
  path?: number[][] | null;
  completed_segments?: number[] | null;
  obstacles?: unknown[][] | null;
  virtual_thresholds?: number[][] | null;
  passable_thresholds?: number[][] | null;
  impassable_thresholds?: number[][] | null;
  ramps?: number[][] | null;
  furnitures?: number[][] | null;
  curtains?: number[][] | null;
  detected_carpets?: unknown[][] | null;
  /** Tapis détectés que l'utilisateur a fait ignorer : [x0,y0,x1,y1,x2,y2,x3,y3, id]. */
  deleted_carpets?: unknown[][] | null;
  router_position?: number[] | null;
}

/** Tapis modifiable : identifiant, origine (0 détecté, 1 créé à la main), type et nettoyage. */
export interface CarpetInfo {
  id: number;
  objectType: 0 | 1;
  /** 5 poils moyens, 6 poils ras, 7 tapis, 8 tapis de sol fin ; null = inconnu. */
  type: number | null;
  /** 0 non défini, 1 éviter, 2 adapter, 3 retirer la serpillière, 4 adapter sans trajet, 5 aspirer et laver, 6 ignorer. */
  cleaning: number | null;
  /** Centre (mm) : position du numéro sur la carte. */
  x: number;
  y: number;
}

/** Obstacle détecté (IA) ; `key` sert à demander sa photo. */
export interface Obstacle {
  key: string;
  x: number;
  y: number;
  type: number;
  hasPicture: boolean;
  /** 0 non ignoré, 1 ignoré à la main, 2 ignoré automatiquement, 4 masqué ; null = inconnu. */
  ignoreStatus: number | null;
}

/** Meuble : centre, taille (mm), angle et données d'origine (renvoyées telles quelles). */
export interface Furniture {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  type: number;
  editType: number;
  scale: number;
  segmentId: number;
  furnitureId: number;
}

export interface Room {
  id: number;
  name: string;
  /** Centre en mm (position de l'étiquette). */
  x: number;
  y: number;
  colorIndex: number;
  order: number;
  hidden: boolean;
  /** 0 aucun, 1 parquet, 2 carrelage… ; orientation des lames (0 / 90). */
  floorMaterial: number;
  floorDirection: number | null;
  /** Surface au sol (m²), d'après les cases de la pièce. */
  area: number;
}

export interface Pose {
  x: number;
  y: number;
  angle: number;
}

/** Polyligne de trajet : type (1 aspiration, 2 aspiration + serpillière, 3 serpillière ;
 *  absent = simple déplacement) + points en mm. */
export interface PathLine {
  type: number;
  points: number[];
}

export type Polygon = number[][];

/** Trajet de nettoyage (et non simple déplacement). */
export const isCleaningPath = (type: number | null | undefined): boolean => type === 1 || type === 2 || type === 3;

/** Surface maximale du canvas de la carte (pixels). */
const MAX_CANVAS_PIXELS = 12_000_000;
/** Plancher du budget réduit : en dessous, la carte deviendrait illisible. */
const MIN_CANVAS_PIXELS = 1_500_000;
/** Délai sans canvas refusé avant de remonter le budget d'un cran (mémoire libérée entre-temps). */
export const CANVAS_BUDGET_RECOVERY_MS = 10 * 60_000;
let canvasBudget = MAX_CANVAS_PIXELS;
let lastCanvasChange = -Infinity;

/**
 * Un canvas a été refusé (mémoire, iOS) : les cartes suivantes sont dessinées plus
 * petites (budget divisé par deux, jusqu'à un plancher). Renvoie le nouveau budget.
 */
export const reduceCanvasBudget = (now = Date.now()): number => {
  lastCanvasChange = now;
  return (canvasBudget = Math.max(MIN_CANVAS_PIXELS, Math.floor(canvasBudget / 2)));
};

/**
 * Rendu réussi : sans refus depuis CANVAS_BUDGET_RECOVERY_MS, le budget remonte d'un
 * cran (×2, jusqu'au maximum) pour les cartes suivantes. Sans cela, un seul pic de
 * mémoire laisserait toutes les cartes au plancher jusqu'au rechargement de la page.
 * Un cran à la fois, espacés du même délai : au pire un refus (aussitôt corrigé) par délai.
 */
export const noteRenderSuccess = (now = Date.now()): number => {
  if (canvasBudget < MAX_CANVAS_PIXELS && now - lastCanvasChange >= CANVAS_BUDGET_RECOVERY_MS) {
    lastCanvasChange = now;
    canvasBudget = Math.min(MAX_CANVAS_PIXELS, canvasBudget * 2);
  }
  return canvasBudget;
};

/** Budget de pixels courant (tests). */
export const currentCanvasBudget = (): number => canvasBudget;

/** Budget remis au maximum (tests : chaque test part d'un état connu). */
export const resetCanvasBudget = (): number => {
  lastCanvasChange = -Infinity;
  return (canvasBudget = MAX_CANVAS_PIXELS);
};

/** Pixels de canvas par case pour une zone utile de w × h cases et un budget donné (1 à 6). */
export const scaleForBudget = (w: number, h: number, budget: number): number =>
  Math.max(1, Math.min(6, Math.floor(Math.sqrt(budget / (w * h)))));

/**
 * Après un canvas refusé (le budget vient d'être réduit de `before` à `after`) :
 * - « rebuild » : la carte affichée dépasse le budget, la reconstruire plus petite ;
 * - « retry » : le budget a encore pu baisser, réessayer plus tard ;
 * - « give-up » : budget au plancher et carte déjà à sa plus petite taille : ne plus
 *   réessayer (sinon un rendu lourd tourne chaque seconde sans fin), le signaler.
 */
export const afterRenderFailure = (
  model: { scale: number; bounds: { w: number; h: number } },
  before: number,
  after: number,
): "rebuild" | "retry" | "give-up" => {
  if (model.scale > scaleForBudget(model.bounds.w, model.bounds.h, after)) return "rebuild";
  return after < before ? "retry" : "give-up";
};

/** Délai avant un nouvel essai du seul calque de sélection quand le budget est au plancher. */
export const SELECTION_RETRY_MS = 30_000;

/**
 * Décision après un échec, selon ce qui a échoué. La carte dessinée n'est jamais
 * abandonnée pour le seul calque de sélection (« Impossible de dessiner la carte » sur
 * une carte visible) : ce calque est vidé et retenté plus tard (« selection-later »).
 */
export const renderFailureAction = (
  mapFailed: boolean,
  decision: "rebuild" | "retry" | "give-up",
): "rebuild" | "retry" | "give-up" | "selection-later" => (!mapFailed && decision === "give-up" ? "selection-later" : decision);

export const PX_WALL = 255;
const PX_FLOOR = 254;
const PX_NEW_SEGMENT = 253;
const PX_UNKNOWN = 252;
export const PX_OBSTACLE_WALL = 251;
export const PX_CARPET = 512;

/**
 * Numéro de pièce porté par un type de case, sinon 0. Les murs d'une pièce (100 + n)
 * appartiennent à la pièce pour un appui (`roomAt`), mais sont dessinés comme des murs.
 */
export const roomOfPixel = (type: number): number => {
  if (type >= 1 && type < 100) return type;
  if (type > 100 && type < 200) return type - 100;
  return 0;
};

/**
 * Rôle d'un type de case au dessin (carte normale, pas la carte Wi-Fi), comme le rendu
 * de l'amont (`DreameVacuumMapRenderer`) :
 * - 1 à 99 : sol d'une pièce ;
 * - 101 à 199 : mur rattaché à une pièce (100 + n), couleur de mur ;
 * - 201 à 231 : bord de pièce (200 + n) non dessiné ;
 * - 255 / 251 : murs ; 254 / 253 / 252 et autres codes < 250 : sol ; 512 : tapis.
 */
export type PixelKind = "room" | "wall" | "floor" | "carpet" | "none";
export const pixelKind = (type: number): PixelKind => {
  if (type >= 1 && type < 100) return "room";
  if (type > 100 && type < 200) return "wall";
  if (type > 200 && type < 232) return "none";
  if (type === PX_WALL || type === PX_OBSTACLE_WALL) return "wall";
  if (type === PX_CARPET) return "carpet";
  if (type === PX_FLOOR || type === PX_NEW_SEGMENT || type === PX_UNKNOWN) return "floor";
  return type > 0 && type < 250 ? "floor" : "none";
};

/**
 * Rectangle (4 valeurs) ou quadrilatère (8 valeurs) en liste de points mm.
 * `angle` (degrés) : zone en biais, coins tournés autour du centre comme le fait
 * le backend pour son rendu (Area.to_img).
 */
const toPolygon = (values: number[], angle = 0): Polygon => {
  if (values.length >= 8) {
    const points = [
      [values[0], values[1]],
      [values[2], values[3]],
      [values[4], values[5]],
      [values[6], values[7]],
    ];
    if (!angle) return points;
    const theta = (-angle * Math.PI) / 180;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const cx = points.reduce((s, p) => s + p[0], 0) / 4;
    const cy = points.reduce((s, p) => s + p[1], 0) / 4;
    return points.map(([x, y]) => {
      const tx = x - cx;
      const ty = y - cy;
      return [tx * cos + ty * sin + cx, -tx * sin + ty * cos + cy];
    });
  }
  const [x0, y0, x1, y1] = values;
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
};

/** Tapis ignorés du format compact (4 coins + id) au format renvoyé au robot. */
export const deletedCarpetsOf = (items: readonly unknown[][]): number[][] => {
  const rows = items
    .filter((c) => Array.isArray(c) && c.length >= 6)
    .map((c) => ({ rect: [c[0], c[1], c[4], c[5]].map((v) => Math.round(Number(v))), id: c[8] }));
  const withIds = rows.length > 0 && rows.every((r) => typeof r.id === "number" && Number.isInteger(r.id) && r.id >= 0);
  return rows.map((r) => (withIds ? [...r.rect, r.id as number] : r.rect));
};

export class MapModel {
  readonly empty: boolean;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly grid: number;
  readonly rotation: number;
  /** Zone utile en cases écran : x, y, largeur, hauteur. */
  readonly bounds: { x: number; y: number; w: number; h: number };
  readonly layers: Map<number, number[]>;
  readonly rooms: Room[];
  readonly robot: Pose | null;
  readonly charger: Pose | null;
  readonly walls: number[][];
  readonly noGo: Polygon[];
  readonly noMop: Polygon[];
  readonly activeAreas: Polygon[];
  readonly activeSegments: number[];
  /** Points visés par un nettoyage localisé ou un « aller ici » (mm). */
  readonly activePoints: number[][];
  /** Pièces terminées pendant le nettoyage en cours (si le robot les signale). */
  readonly completedSegments: number[];
  readonly path: PathLine[];
  /** Carte en direct (identité du rendu). */
  readonly mapId: number;
  /** Étage : carte enregistrée dont vient la carte en direct (programmations, éditeur, sauvegardes). */
  readonly floorId: number;
  /** Au moins une zone interdite / sans serpillière en biais : le backend ne sait les réécrire que droites. */
  readonly angledZones: boolean;
  /** Tapis dessinés en ellipse (même ordre que `carpets`). */
  readonly carpetEllipses: boolean[];
  /**
   * Tapis détectés ignorés, au format attendu par le robot (« nocpt ») : [x0, y0, x1, y1]
   * plus l'identifiant quand tous en ont un (l'amont exige des listes de même longueur).
   * `null` = non géré par le modèle. Le robot remplace toute la liste à chaque envoi des
   * tapis : elle doit être renvoyée telle quelle, sinon ces tapis ne sont plus ignorés.
   */
  readonly deletedCarpets: number[][] | null;
  /**
   * Masqués par le robot : tapis créés à la main (c[13]) et zones sans serpillière en
   * aspiration seule (indice 9). Non dessinés, comme le rendu amont, mais gardés dans
   * `carpets` / `noMop` : l'éditeur les renvoie au robot (sinon ils seraient supprimés).
   */
  readonly carpetHidden: boolean[];
  readonly noMopHidden: boolean[];
  readonly frameId: number;
  /** Empreinte des cases : le dessin n'est refait que si elles changent. */
  readonly layersKey: string;
  readonly docked: boolean;
  readonly obstacles: Obstacle[];
  /** `null` = élément non géré par le modèle (outil d'édition masqué). */
  readonly carpets: Polygon[] | null;
  /** Tapis (créés à la main puis détectés) avec leurs réglages. */
  readonly carpetInfo: CarpetInfo[];
  /** Contours des tapis détectés par le robot (hors tapis ignorés), sur les modèles qui les donnent. */
  readonly detectedCarpets: Polygon[];
  /** Routeur Wi-Fi placé par l'utilisateur (carte Wi-Fi). */
  readonly router: Pose | null;
  readonly virtualThresholds: number[][] | null;
  readonly passableThresholds: number[][];
  readonly impassableThresholds: number[][];
  readonly ramps: Polygon[];
  readonly furnitures: Furniture[];
  readonly furnituresSupported: boolean;
  /** `null` = rideaux non gérés par le modèle. */
  readonly curtains: number[][] | null;
  private readonly roomGrid: Uint8Array;

  /**
   * @param robotAtDock robot sur sa base selon l'appareil : si la carte n'a pas
   *   de position (robot à l'arrêt, carte restaurée), on le place sur la base.
   */
  /** Carte de couverture Wi-Fi (couleurs de signal au lieu des pièces). */
  readonly wifi: boolean;
  /** Pixels de canvas par case : 6 au plus, réduit pour les grandes cartes (limite iOS ~16 Mpx). */
  readonly scale: number;

  constructor(
    private readonly _raw: RawMap,
    private readonly _names: Record<string, string>,
    private readonly _robotAtDock = false,
    wifi = false,
  ) {
    const raw = _raw;
    const names = _names;
    const robotAtDock = _robotAtDock;
    const size = raw.size;
    this.empty = !!raw.empty_map || !size || !raw.data;
    const [left, top, , , width, height, grid, rotation, crop, visibleCrop] = size ?? [0, 0, 0, 0, 1, 1, 50, 0, [0, 0, 0, 0], null];
    // Pièces masquées : ni dessinées, ni cliquables, hors du cadrage.
    // Visibilité : false ou 0 selon la façon dont le backend l'a enregistrée.
    const isHidden = (seg: unknown[]) => seg[10] === false || seg[10] === 0;
    const hiddenRooms = new Set((raw.segments ?? []).filter(isHidden).map((seg) => Number(seg[0])));
    this.left = left;
    this.top = top;
    this.width = width;
    this.height = height;
    this.grid = grid || 50;
    this.rotation = rotation || 0;
    const frame = hiddenRooms.size && visibleCrop?.length === 4 ? visibleCrop : crop;
    const [cl, ct, cr, cb] = frame?.length === 4 ? frame : [0, 0, 0, 0];
    this.bounds = { x: cl, y: ct, w: Math.max(1, width - cl - cr), h: Math.max(1, height - ct - cb) };
    this.wifi = wifi;
    // Au moins 1 px par case : au-delà de 3 M cases, 2 px dépasseraient la limite.
    this.scale = scaleForBudget(this.bounds.w, this.bounds.h, canvasBudget);
    this.mapId = raw.map_id ?? 0;
    this.floorId = raw.saved_map_id || raw.map_id || 0;
    this.frameId = raw.frame_id ?? 0;
    this.docked = !!raw.docked;

    this.layers = new Map();
    this.roomGrid = new Uint8Array(width * height);
    let hash = 0;
    for (const [key, runs] of Object.entries(raw.data ?? {})) {
      hash = (hash * 31 + Number(key)) | 0;
      for (let i = 0; i < runs.length; i++) hash = (hash * 31 + runs[i]) | 0;
    }
    this.layersKey = `${width}x${height}:${left},${top}:${hash}:${[...hiddenRooms].join(",")}`;
    const cells = new Map<number, number>();
    for (const [key, runs] of Object.entries(raw.data ?? {})) {
      const type = Number(key);
      // Carte Wi-Fi : les codes 10 à 14 sont des niveaux de signal, pas des pièces.
      const room = wifi ? 0 : roomOfPixel(type);
      if (hiddenRooms.has(room)) continue;
      this.layers.set(type, runs);
      if (!room) continue;
      for (let i = 0; i + 2 < runs.length; i += 3) {
        cells.set(room, (cells.get(room) ?? 0) + runs[i + 2]);
        const sy = height - 1 - runs[i + 1];
        // Données hors grille ignorées (fill() avec un début négatif remplirait la fin).
        if (sy < 0 || sy >= height || runs[i] < 0 || runs[i] >= width) continue;
        const start = sy * width + runs[i];
        this.roomGrid.fill(room, start, Math.min(start + runs[i + 2], (sy + 1) * width));
      }
    }

    this.rooms = (raw.segments ?? []).map((seg) => {
      const id = Number(seg[0]);
      return {
        id,
        name: names[String(id)] ?? `#${id}`,
        x: Number(seg[1]),
        y: Number(seg[2]),
        colorIndex: Number(seg[6] ?? id),
        order: Number(seg[12] ?? 0),
        hidden: isHidden(seg),
        floorMaterial: Number(seg[8] ?? 0),
        floorDirection: seg[9] == null ? null : Number(seg[9]),
        area: ((cells.get(id) ?? 0) * this.grid * this.grid) / 1e6,
      };
    });

    const pose = (p?: number[] | null): Pose | null => (p && p.length >= 2 ? { x: p[0], y: p[1], angle: p[2] ?? 0 } : null);
    this.charger = pose(raw.charger_position);
    this.robot = pose(raw.robot_position) ?? (robotAtDock && this.charger ? { ...this.charger } : null);
    this.walls = raw.virtual_walls ?? [];
    // Zones : 8 coordonnées puis l'angle (indice 8).
    const zone = (v: number[]) => toPolygon(v.slice(0, 8), v.length >= 9 ? Number(v[8]) || 0 : 0);
    this.noGo = (raw.no_go ?? []).map(zone);
    this.noMop = (raw.no_mop ?? []).map(zone);
    this.noMopHidden = (raw.no_mop ?? []).map((v) => v.length >= 10 && !!Number(v[9]));
    this.angledZones = [...(raw.no_go ?? []), ...(raw.no_mop ?? [])].some((v) => v.length >= 9 && Number(v[8]) !== 0 && !!v[8]);
    this.activeAreas = (raw.active_areas ?? []).map((v) => toPolygon(v));
    this.activeSegments = raw.active_segments ?? [];
    this.activePoints = (raw.active_points ?? []).filter((p) => p.length >= 2);
    this.completedSegments = raw.completed_segments ?? [];
    this.path = (raw.path ?? []).map((line) => ({ type: line[0], points: line.slice(1) }));
    this.obstacles = (raw.obstacles ?? []).map((o) => ({
      key: String(o[0]),
      x: Number(o[1]),
      y: Number(o[2]),
      type: Number(o[3]),
      // Photo servie par le serveur seulement si elle est envoyée (statut 2 : map.py get_obstacle_image).
      hasPicture: Number(o[6]) === 2,
      ignoreStatus: o[5] == null ? null : Number(o[5]),
    }));
    this.carpets = raw.carpets ? raw.carpets.map((c) => toPolygon(c.slice(0, 8))) : null;
    this.carpetEllipses = (raw.carpets ?? []).map((c) => !!c[9]);
    this.deletedCarpets = raw.deleted_carpets ? deletedCarpetsOf(raw.deleted_carpets) : null;
    this.carpetHidden = (raw.carpets ?? []).map((c) => !!(c as unknown[])[13]);
    const info = (c: unknown[], objectType: 0 | 1): CarpetInfo | null => {
      if (c.length < 9 || c[8] == null) return null;
      const xs = [0, 2, 4, 6].map((i) => Number(c[i]));
      const ys = [1, 3, 5, 7].map((i) => Number(c[i]));
      return {
        id: Number(c[8]),
        objectType,
        type: c[12] == null ? null : Number(c[12]),
        cleaning: c[10] == null ? null : Number(c[10]),
        x: xs.reduce((a, b) => a + b, 0) / 4,
        y: ys.reduce((a, b) => a + b, 0) / 4,
      };
    };
    this.carpetInfo = [
      ...(raw.carpets ?? []).map((c) => info(c, 1)),
      ...(raw.detected_carpets ?? []).filter((c) => c[13] !== true).map((c) => info(c, 0)),
    ].filter((c): c is CarpetInfo => !!c);
    this.detectedCarpets = (raw.detected_carpets ?? [])
      .filter((c) => c[13] !== true && c.length >= 8 && c.slice(0, 8).every((v) => typeof v === "number"))
      .map((c) => toPolygon((c as number[]).slice(0, 8)));
    const router = raw.router_position;
    this.router = router && router.length >= 2 ? { x: Number(router[0]), y: Number(router[1]), angle: 0 } : null;
    this.virtualThresholds = raw.virtual_thresholds ?? null;
    this.passableThresholds = raw.passable_thresholds ?? [];
    this.impassableThresholds = raw.impassable_thresholds ?? [];
    this.ramps = (raw.ramps ?? []).map(zone);
    this.furnitures = (raw.furnitures ?? []).map((f) => ({
      x: f[0],
      y: f[1],
      width: f[2],
      height: f[3],
      type: f[4],
      editType: f[5] ?? 0,
      angle: f[6] ?? 0,
      scale: f[7] ?? 1,
      segmentId: f[8] ?? 0,
      furnitureId: f[9] ?? -1,
    }));
    this.furnituresSupported = raw.furnitures != null;
    this.curtains = raw.curtains ?? null;
  }

  /** Même carte, reconstruite avec le budget de canvas courant (plus petite après un refus). */
  rebuilt(): MapModel {
    return new MapModel(this._raw, this._names, this._robotAtDock, this.wifi);
  }

  /** mm → cases écran. */
  toScreen(x: number, y: number): [number, number] {
    return [(x - this.left) / this.grid, this.height - (y - this.top) / this.grid];
  }

  /** Cases écran → mm (arrondi). */
  toMm(sx: number, sy: number): [number, number] {
    return [Math.round(this.left + sx * this.grid), Math.round(this.top + (this.height - sy) * this.grid)];
  }

  /** Pièce sous un point écran, 0 sinon. */
  roomAt(sx: number, sy: number): number {
    const x = Math.floor(sx);
    const y = Math.floor(sy);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0;
    return this.roomGrid[y * this.width + x];
  }

  /** Angle écran (degrés, sens horaire) d'un cap robot. */
  screenAngle(angle: number): number {
    return -angle;
  }
}
