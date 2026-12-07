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
  // Valeurs de référence : gauche 1000 mm, haut 2000 mm, case 50 mm, hauteur 10 cases.
  // Même convention que l'amont (MapImageDimensions.to_coord) à 1/50 de case près.
  const ref = () => new MapModel(raw({ size: [1000, 2000, 0, 0, 10, 10, 50, 0, [0, 0, 0, 0], null] }), {});

  it("mm → cases écran : x depuis la gauche, y inversé depuis le haut", () => {
    expect(ref().toScreen(1500, 2100)).toEqual([10, 8]);
    expect(ref().toScreen(1000, 2000)).toEqual([0, 10]);
  });

  it("cases écran → mm", () => {
    expect(ref().toMm(10, 8)).toEqual([1500, 2100]);
    expect(ref().toMm(2, 3)).toEqual([1100, 2350]);
  });
});

describe("cadrage", () => {
  it("crop [gauche, haut, droite, bas] retiré des bornes", () => {
    const model = new MapModel(raw({ size: [0, 0, 0, 0, 10, 10, 50, 0, [1, 2, 3, 4], null] }), {});
    expect(model.bounds).toEqual({ x: 1, y: 2, w: 6, h: 4 });
  });

  it("visibleCrop utilisé seulement s'il y a une pièce masquée", () => {
    const size: RawMap["size"] = [0, 0, 0, 0, 10, 10, 50, 0, [0, 0, 0, 0], [5, 0, 0, 0]];
    expect(new MapModel(raw({ size }), {}).bounds.x).toBe(0);
    expect(new MapModel(raw({ size, segments: [segment(1), segment(2, false)] }), {}).bounds.x).toBe(5);
  });
});

describe("ordre des champs du format compact (dreame/map.py get_data)", () => {
  it("pièces : couleur [6], sol [8], sens [9], visibilité [10], ordre [12]", () => {
    const seg = [7, 1200, 3400, 0, null, 0, 4, [], 2, 90, true, false, 3];
    const room = new MapModel(raw({ segments: [seg] }), { "7": "Salon" }).rooms[0];
    expect(room).toMatchObject({ id: 7, name: "Salon", x: 1200, y: 3400, colorIndex: 4, floorMaterial: 2, floorDirection: 90, hidden: false, order: 3 });
  });

  it("obstacles : type [3], ignoré [5], photo [6] (photo seulement au statut 2)", () => {
    const model = new MapModel(raw({ obstacles: [["a", 10, 20, 128, 80, 1, 2], ["b", 0, 0, 1, 0, 0, 1], ["c", 0, 0, 1, 0, 0, 3]] }), {});
    expect(model.obstacles[0]).toMatchObject({ key: "a", x: 10, y: 20, type: 128, ignoreStatus: 1, hasPicture: true });
    // 1 = envoi en cours, 3 = échec : pas de photo à demander au serveur.
    expect(model.obstacles[1].hasPicture).toBe(false);
    expect(model.obstacles[2].hasPicture).toBe(false);
  });

  it("tapis : id [8], ovale [9], nettoyage [10], type [12] ; tapis détecté masqué [13] exclu", () => {
    const carpet = [0, 0, 100, 0, 100, 100, 0, 100, 5, true, 1, null, 6, false, false];
    const hiddenDetected = [0, 0, 10, 0, 10, 10, 0, 10, 9, false, 0, null, 7, true];
    const model = new MapModel(raw({ carpets: [carpet], detected_carpets: [hiddenDetected] } as Partial<RawMap>), {});
    expect(model.carpetEllipses).toEqual([true]);
    expect(model.carpetInfo).toHaveLength(1);
    expect(model.carpetInfo[0]).toMatchObject({ id: 5, objectType: 1, type: 6, cleaning: 1 });
  });

  it("masqués par le robot : non dessinés mais gardés pour l'éditeur (sinon supprimés à l'enregistrement)", () => {
    // Tapis créé à la main masqué (c[13]) et zone sans serpillière masquée (indice 9).
    const shown = [0, 0, 100, 0, 100, 100, 0, 100, 5, false, 1, null, 6, false, false];
    const hidden = [0, 0, 50, 0, 50, 50, 0, 50, 6, false, 1, null, 6, true, false];
    const model = new MapModel(
      raw({
        carpets: [shown, hidden],
        no_mop: [
          [0, 0, 10, 0, 10, 10, 0, 10, 0, 0],
          [0, 0, 20, 0, 20, 20, 0, 20, 0, 1],
        ],
      } as Partial<RawMap>),
      {},
    );
    expect(model.carpetHidden).toEqual([false, true]);
    expect(model.noMopHidden).toEqual([false, true]);
    expect(model.carpets).toHaveLength(2);
    expect(model.noMop).toHaveLength(2);
  });

  it("points visés (aller ici, nettoyage localisé) : décodés, les incomplets écartés", () => {
    const model = new MapModel(raw({ active_points: [[100, 200], [5]] }), {});
    expect(model.activePoints).toEqual([[100, 200]]);
  });

  it("trajet : [type, x, y, x, y…] par segment", () => {
    const model = new MapModel(raw({ path: [[1, 0, 0, 10, 10], [null as unknown as number, 10, 10, 20, 20]] }), {});
    expect(model.path).toEqual([
      { type: 1, points: [0, 0, 10, 10] },
      { type: null, points: [10, 10, 20, 20] },
    ]);
    expect(isCleaningPath(model.path[0].type)).toBe(true);
    expect(isCleaningPath(model.path[1].type)).toBe(false);
  });
});

describe("zones en biais", () => {
  it("angle (indice 8) appliqué comme l'amont (Area.to_img) : 30°, sommets précis", () => {
    // Référence calculée avec la formule de dreame/types.py Area.to_img (theta = -angle).
    const model = new MapModel(raw({ no_go: [[0, 0, 100, 0, 100, 100, 0, 100, 30]] }), {});
    const rounded = model.noGo[0].map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]);
    expect(rounded).toEqual([
      [31.6987, -18.3013],
      [118.3013, 31.6987],
      [68.3013, 118.3013],
      [-18.3013, 68.3013],
    ]);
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
  // Grille 10 × 10. Sans les gardes, fill() avec un début négatif écrit à la FIN de la grille.
  it("une ligne au-delà de la hauteur n'écrit nulle part", () => {
    // y = 12 → ligne écran -3 : sans garde, remplirait la ligne écran 7.
    const model = new MapModel(raw({ data: { "1": [0, 12, 3] } }), {});
    for (let sy = 0; sy < 10; sy++) expect(model.roomAt(0.5, sy + 0.5), `ligne ${sy}`).toBe(0);
  });

  it("un x négatif n'écrit pas sur la ligne précédente", () => {
    // y = 5 → ligne écran 4 ; x = -5 : sans garde, l'index 4×10-5 = 35 tombe sur la
    // ligne écran 3, cases 5..7.
    const model = new MapModel(raw({ data: { "1": [-5, 5, 3] } }), {});
    for (let x = 0; x < 10; x++) expect(model.roomAt(x + 0.5, 3.5), `case ${x}`).toBe(0);
  });

  it("une plage qui dépasse la fin de sa ligne est tronquée (ligne intermédiaire)", () => {
    // Ligne écran 4, x 8..12 : seules les cases 8 et 9 ; rien sur la ligne écran 5.
    const model = new MapModel(raw({ data: { "1": [8, 5, 5] } }), {});
    expect(model.roomAt(8.5, 4.5)).toBe(1);
    expect(model.roomAt(9.5, 4.5)).toBe(1);
    expect(model.roomAt(0.5, 5.5)).toBe(0);
    expect(model.roomAt(1.5, 5.5)).toBe(0);
  });
});
