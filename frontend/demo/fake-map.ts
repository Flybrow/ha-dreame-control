// Logement fictif pour la démo (captures du README) : aucune donnée réelle.

import type { RawMap } from "../src/map/model";

const GRID = 50;
const W = 200;
const H = 130;
const LEFT = -5000;
const TOP = -3250;

interface RoomDef {
  id: number;
  name: string;
  /** Nom anglais (démo en anglais). */
  en: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

// Cases (x vers la droite, y vers le haut dans le repère du robot).
export const ROOMS: RoomDef[] = [
  { id: 1, name: "Salon", en: "Living room", x0: 4, y0: 4, x1: 92, y1: 70 },
  { id: 2, name: "Cuisine", en: "Kitchen", x0: 94, y0: 40, x1: 140, y1: 70 },
  { id: 3, name: "Couloir", en: "Hallway", x0: 94, y0: 4, x1: 140, y1: 38 },
  { id: 4, name: "Chambre", en: "Bedroom", x0: 142, y0: 4, x1: 196, y1: 60 },
  { id: 5, name: "Bureau", en: "Office", x0: 4, y0: 72, x1: 70, y1: 126 },
  { id: 6, name: "Salle de bain", en: "Bathroom", x0: 142, y0: 62, x1: 196, y1: 100 },
];

const toMm = (cx: number, cy: number): [number, number] => [LEFT + cx * GRID, TOP + cy * GRID];

/** Cases en plages [x, y, longueur] comme le backend. */
const runsOf = (cells: Set<number>): number[] => {
  const runs: number[] = [];
  for (let y = 0; y < H; y++) {
    let start = -1;
    for (let x = 0; x <= W; x++) {
      const on = x < W && cells.has(y * W + x);
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        runs.push(start, y, x - start);
        start = -1;
      }
    }
  }
  return runs;
};

/** @param robotFurniture meubles enregistrés dans le robot (sinon : robot qui n'en gère pas). */
export const fakeMap = (withPath: boolean, robotStep = 0, robotFurniture = true): RawMap => {
  const layers: Record<string, Set<number>> = {};
  const walls = new Set<number>();
  for (const r of ROOMS) {
    const cells = (layers[String(r.id)] = new Set());
    for (let y = r.y0; y <= r.y1; y++) {
      for (let x = r.x0; x <= r.x1; x++) {
        cells.add(y * W + x);
      }
    }
    for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
      walls.add((r.y0 - 1) * W + x);
      walls.add((r.y1 + 1) * W + x);
    }
    for (let y = r.y0 - 1; y <= r.y1 + 1; y++) {
      walls.add(y * W + r.x0 - 1);
      walls.add(y * W + r.x1 + 1);
    }
  }
  // Portes : ouvertures dans les murs entre pièces voisines.
  const doors = [
    [93, 20, 93, 30],
    [93, 50, 93, 60],
    [100, 39, 112, 39],
    [141, 15, 141, 27],
    [150, 61, 162, 61],
    [20, 71, 34, 71],
  ];
  for (const [x0, y0, x1, y1] of doors) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) walls.delete(y * W + x);
  for (const cells of Object.values(layers)) for (const c of walls) cells.delete(c);

  const data: Record<string, number[]> = { "255": runsOf(walls) };
  for (const [k, cells] of Object.entries(layers)) data[k] = runsOf(cells);

  // Trajet en allers-retours dans le salon.
  const path: number[][] = [];
  if (withPath) {
    const line = [1];
    for (let i = 0, x = 8; x < 88; x += 4, i++) {
      const [ax, ay] = toMm(x, i % 2 ? 66 : 8);
      const [bx, by] = toMm(x, i % 2 ? 8 : 66);
      line.push(ax, ay, bx, by);
    }
    path.push(line.slice(0, 1 + Math.min(line.length - 1, 4 * (6 + robotStep))));
  }
  const last = path[0] ? path[0].slice(-2) : toMm(48, 30);
  return {
    size: [LEFT, TOP, LEFT, TOP, W, H, GRID, 0, [0, 0, 0, 0], null],
    data,
    map_id: 1,
    frame_id: robotStep,
    robot_position: [last[0], last[1], 90],
    charger_position: [...toMm(118, 6), 90],
    segments: ROOMS.map((r, i) => [r.id, ...toMm((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2), 0, null, 0, i, [], null, null, true, false, 0]),
    virtual_walls: [[...toMm(150, 30), ...toMm(185, 30)]],
    no_go: [[...toMm(60, 40), ...toMm(80, 40), ...toMm(80, 55), ...toMm(60, 55)]],
    no_mop: [[...toMm(150, 70), ...toMm(170, 70), ...toMm(170, 85), ...toMm(150, 85)]],
    path,
    // Meubles [x, y, largeur, hauteur, type, édition, angle, échelle, pièce, id] et rideau.
    furnitures: robotFurniture
      ? [
          [...toMm(40, 20), 2100, 900, 5, 0, 0, 1, 1, 1],
          [...toMm(117, 55), 1200, 700, 26, 0, 0, 1, 2, 2],
        ]
      : null,
    curtains: [[...toMm(4, 72), ...toMm(30, 72)]],
  };
};

/** Nom d'une pièce du logement fictif dans la langue de la démo (français, sinon anglais). */
export const roomName = (r: RoomDef, lang: string): string => (lang === "fr" ? r.name : r.en);

export const roomNamesIn = (lang: string): Record<string, string> =>
  Object.fromEntries(ROOMS.map((r) => [String(r.id), roomName(r, lang)]));

/** Meubles gardés par Home Assistant (démo d'un robot qui n'en gère pas) : canapé, table, lit. */
/** Zones de nettoyage nommées (gardées par HA) de la démo ?local=1. */
export const localZones = (fr: boolean) => [
  { id: "demo01", name: fr ? "Canapé" : "Sofa", x: toMm(40, 20)[0], y: toMm(40, 20)[1], width: 2100, height: 900, angle: 0, show_name: true },
  { id: "demo02", name: fr ? "Table" : "Table", x: toMm(117, 55)[0], y: toMm(117, 55)[1], width: 1200, height: 700, angle: 0, show_name: false },
  { id: "demo03", name: fr ? "Lit" : "Bed", x: toMm(169, 40)[0], y: toMm(169, 40)[1], width: 1600, height: 2000, angle: 0, show_name: false },
];

/** Taille du plan du logement fictif (demo/plan.svg, image de fond de la démo) : 5 px par case, 1 px = 10 mm. */
export const PLAN_SIZE = { width: W * 5, height: H * 5 };
