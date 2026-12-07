// Décodage du format compact de la carte (DreameVacuumMapRenderer.get_data).

import { describe, expect, it } from "vitest";
import { isCleaningPath, MapModel, type RawMap } from "../src/map/model";

/** Segment au format get_data : [id, x, y, type, nom, index, couleur, voisins, sol, sens, visibilité, …]. */
const segment = (id: number, visibility: unknown = true) => [id, 0, 0, 0, null, 0, id, [], 0, null, visibility];

const raw = (extra: Partial<RawMap> = {}): RawMap => ({
  // [gauche, haut, gauche d'origine, haut d'origine, largeur, hauteur, case (mm), rotation, cadrage]
  size: [0, 0, 0, 0, 10, 10, 50, 0, [0, 0, 0, 0], null],
  // Pièce 1 : ligne y=0, x 0..2 ; pièce 2 : ligne y=5, x 4..6.
  data: { "1": [0, 0, 3], "2": [4, 5, 3] },
  map_id: 17,
  saved_map_id: 3,
  segments: [segment(1), segment(2)],
  ...extra,
});

describe("identifiants de carte", () => {
  it("floorId = carte enregistrée (saved_map_id), mapId = carte en direct", () => {
    const model = new MapModel(raw(), {});
    expect(model.floorId).toBe(3);
    expect(model.mapId).toBe(17);
  });

  it("sans saved_map_id, l'étage est la carte elle-même", () => {
    expect(new MapModel(raw({ saved_map_id: undefined }), {}).floorId).toBe(17);
  });

  it("saved_map_id = 0 (carte pas encore enregistrée) : comme le serveur, la carte elle-même", () => {
    // Le serveur (devices.floor_id) fait « saved_map_id or map_id » : 0 ne doit pas être un étage.
    expect(new MapModel(raw({ saved_map_id: 0 }), {}).floorId).toBe(17);
  });
});

describe("pièces masquées", () => {
  for (const hidden of [false, 0]) {
    it(`visibilité ${JSON.stringify(hidden)} : ni dessinée ni cliquable`, () => {
      const model = new MapModel(raw({ segments: [segment(1), segment(2, hidden)] }), {});
      expect(model.rooms.find((r) => r.id === 2)?.hidden).toBe(true);
      expect(model.layers.has(2)).toBe(false);
      // Case (4, 5) en mm → écran : y écran = hauteur - 1 - y.
      expect(model.roomAt(4.5, 10 - 1 - 5 + 0.5)).toBe(0);
      expect(model.roomAt(0.5, 9.5)).toBe(1);
    });
  }
});

describe("repères", () => {
  it("toMm(toScreen(p)) redonne p", () => {
    const model = new MapModel(raw(), {});
    const [sx, sy] = model.toScreen(1234, 2345);
    expect(model.toMm(sx, sy)).toEqual([1234, 2345]);
  });
});

describe("zones en biais", () => {
  it("l'angle (indice 8) est appliqué autour du centre et signalé", () => {
    // Rectangle 200 × 100 mm tourné de 90° : il devient 100 × 200 autour du même centre (100, 50).
    const model = new MapModel(raw({ no_go: [[0, 0, 200, 0, 200, 100, 0, 100, 90]] }), {});
    const xs = model.noGo[0].map((p) => p[0]);
    const ys = model.noGo[0].map((p) => p[1]);
    expect(Math.round(Math.max(...xs) - Math.min(...xs))).toBe(100);
    expect(Math.round(Math.max(...ys) - Math.min(...ys))).toBe(200);
    expect(Math.round((Math.max(...xs) + Math.min(...xs)) / 2)).toBe(100);
    expect(model.angledZones).toBe(true);
  });

  it("zones droites : inchangées, pas d'alerte", () => {
    const model = new MapModel(raw({ no_go: [[0, 0, 200, 0, 200, 100, 0, 100, 0]] }), {});
    expect(model.noGo[0]).toEqual([[0, 0], [200, 0], [200, 100], [0, 100]]);
    expect(model.angledZones).toBe(false);
  });
});

describe("carte Wi-Fi", () => {
  it("les codes de signal ne sont pas des pièces", () => {
    const model = new MapModel(raw({ data: { "12": [0, 0, 3] }, segments: [] }), {}, false, true);
    expect(model.roomAt(0.5, 9.5)).toBe(0);
  });
});

describe("trajet", () => {
  it("types 1, 2 et 3 = nettoyage ; sans type = déplacement", () => {
    expect([1, 2, 3].every(isCleaningPath)).toBe(true);
    expect([0, 4, null, undefined].some((t) => isCleaningPath(t as number))).toBe(false);
  });
});

describe("données hors grille", () => {
  it("une plage hors de la grille est ignorée sans déborder", () => {
    const model = new MapModel(raw({ data: { "1": [0, 50, 3, 8, 0, 9] } }), {});
    // y=50 est hors grille (hauteur 10) : ignorée. x 8..16 tronquée à la ligne.
    expect(model.roomAt(9.5, 9.5)).toBe(1);
    expect(model.roomAt(0.5, 0.5)).toBe(0);
  });
});
