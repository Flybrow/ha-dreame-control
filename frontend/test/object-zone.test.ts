// Toucher un meuble ou un tapis en mode Zone : rectangle qui l'entoure.

import { describe, expect, it } from "vitest";
import { MapModel, PX_CARPET, type RawMap } from "../src/map/model";
import { boxBounds, hasZone, insideBox, mapObjects, objectZoneAt } from "../src/map/object-zone";
import type { Shape } from "../src/map/shapes";
import { zonesAfterObjectTap } from "../src/views/zone-rules";

/** Grille 100 × 100 cases de 50 mm, origine (0, 0). */
const raw = (extra: Partial<RawMap> = {}): RawMap =>
  ({
    size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
    data: { "1": [0, 0, 100] },
    map_id: 1,
    segments: [],
    ...extra,
  }) as unknown as RawMap;

/** Meuble compact : [x, y, largeur, hauteur, type, édition, angle, échelle, pièce, id]. */
const sofa = [1000, 1000, 2000, 800, 4, 0, 0, 1, 1, 1];

describe("meubles", () => {
  it("meuble du robot : zone = son rectangle", () => {
    const model = new MapModel(raw({ furnitures: [sofa] }), {});
    expect(objectZoneAt(model, [], 1500, 1200)).toEqual([0, 600, 2000, 1400]);
    expect(objectZoneAt(model, [], 2500, 1000)).toBeNull();
  });

  it("meuble gardé par HA : même chose (robot qui n'en gère pas)", () => {
    const model = new MapModel(raw(), {});
    const local = [{ type: 2, x: 3000, y: 3000, width: 1600, height: 2000, angle: 0 }];
    expect(objectZoneAt(model, local, 3500, 3900)).toEqual([2200, 2000, 3800, 4000]);
  });

  it("meuble tourné de 90° : touché dans sa vraie forme, zone droite qui le contient", () => {
    const f = { x: 0, y: 0, width: 2000, height: 800, angle: 90 };
    expect(insideBox(f, 0, 900)).toBe(true);
    expect(insideBox(f, 900, 0)).toBe(false);
    boxBounds(f).forEach((v, i) => expect(v).toBeCloseTo([-400, -1000, 400, 1000][i]));
  });

  it("meuble tourné de 45° : la zone contient ses quatre coins", () => {
    const [x0, y0, x1, y1] = boxBounds({ x: 0, y: 0, width: 1000, height: 1000, angle: 45 });
    expect(x1 - x0).toBeCloseTo(1000 * Math.SQRT2);
    expect(y1 - y0).toBeCloseTo(1000 * Math.SQRT2);
  });

  it("petit meuble : zone agrandie à la taille minimale, centrée", () => {
    const model = new MapModel(raw(), {});
    const bowl = [{ type: 12, x: 2000, y: 2000, width: 300, height: 300, angle: 0 }];
    expect(objectZoneAt(model, bowl, 2000, 2000)).toEqual([1800, 1800, 2200, 2200]);
  });

  it("fauteuil posé sur un tapis : le meuble l'emporte", () => {
    const carpet = [0, 0, 3000, 0, 3000, 3000, 0, 3000, 7, false, 2, null, 7, false, null];
    const model = new MapModel(raw({ carpets: [carpet] as unknown as number[][] }), {});
    const chair = [{ type: 3, x: 1500, y: 1500, width: 800, height: 800, angle: 0 }];
    expect(objectZoneAt(model, chair, 1500, 1500)).toEqual([1100, 1100, 1900, 1900]);
    expect(objectZoneAt(model, chair, 200, 200)).toEqual([0, 0, 3000, 3000]);
  });
});

describe("tapis", () => {
  it("tapis masqué par le robot : ignoré", () => {
    const hidden = [0, 0, 3000, 0, 3000, 3000, 0, 3000, 7, false, 2, null, 7, true, null];
    const model = new MapModel(raw({ carpets: [hidden] as unknown as number[][] }), {});
    expect(objectZoneAt(model, [], 200, 200)).toBeNull();
  });

  it("tapis détecté à contour ; ignoré par l'utilisateur : pas de zone", () => {
    const detected = [1000, 1000, 2000, 1000, 2000, 1600, 1000, 1600, 3, null, 2, null, 7, false];
    const ignored = [3000, 3000, 4000, 3000, 4000, 4000, 3000, 4000, 4, null, 2, null, 7, true];
    const model = new MapModel(raw({ detected_carpets: [detected, ignored] }), {});
    expect(objectZoneAt(model, [], 1500, 1300)).toEqual([1000, 1000, 2000, 1600]);
    expect(objectZoneAt(model, [], 3500, 3500)).toBeNull();
  });

  it("tapis dessiné par cases : tout le morceau touché, pas l'autre", () => {
    // Deux morceaux : cases x 10..19, y 20..29 et cases x 60..64, y 60..61.
    const runs: number[] = [];
    for (let y = 20; y < 30; y++) runs.push(10, y, 10);
    runs.push(60, 60, 5, 60, 61, 5);
    const model = new MapModel(raw({ data: { "1": [0, 0, 100], [PX_CARPET]: runs } }), {});
    expect(objectZoneAt(model, [], 12 * 50 + 10, 25 * 50)).toEqual([500, 1000, 1000, 1500]);
    // Doigt juste à côté (une case) : le tapis est trouvé quand même.
    expect(objectZoneAt(model, [], 20 * 50 + 10, 25 * 50)).toEqual([500, 1000, 1000, 1500]);
    // Petit morceau (250 × 100 mm) : agrandi à 400 mm de côté autour de son centre.
    expect(objectZoneAt(model, [], 61 * 50, 60 * 50 + 10)).toEqual([2925, 2850, 3325, 3250]);
    expect(objectZoneAt(model, [], 40 * 50, 40 * 50)).toBeNull();
  });
});

describe("zones créées en touchant un objet", () => {
  const zone = (id: string, points: [number, number, number, number]): Shape => ({ id, kind: "rect", style: "zone", points });

  it("remplace la zone posée d'office si elle n'a pas bougé", () => {
    const next = zonesAfterObjectTap([zone("auto", [0, 0, 1500, 1500])], [10, 20, 30, 40], "auto", 5);
    expect(next.map((z) => z.points)).toEqual([[10, 20, 30, 40]]);
  });

  it("s'ajoute aux zones de l'utilisateur, dans la limite du robot", () => {
    const mine = [zone("a", [0, 0, 1500, 1500])];
    expect(zonesAfterObjectTap(mine, [10, 20, 30, 40], undefined, 5).map((z) => z.points)).toEqual([[0, 0, 1500, 1500], [10, 20, 30, 40]]);
    const full = Array.from({ length: 5 }, (_, i) => zone(String(i), [i, 0, i + 500, 500]));
    expect(zonesAfterObjectTap(full, [10, 20, 30, 40], undefined, 5)).toBe(full);
  });

  it("toucher de nouveau le même objet retire sa zone", () => {
    const zones = [zone("a", [0, 0, 1500, 1500]), zone("b", [10, 20, 30, 40])];
    expect(zonesAfterObjectTap(zones, [10, 20, 30, 40], undefined, 5).map((z) => z.id)).toEqual(["a"]);
  });
});

describe("liste des zones, meubles et tapis (mode Zone)", () => {
  const carpet = [3000, 3000, 4000, 3000, 4000, 3600, 3000, 3600, 3, null, 2, null, 7, false];
  const local = { name: "Fauteuil", x: 4000, y: 1000, width: 800, height: 800, angle: 0 };

  it("zones nommées d'abord (leur nom), puis meubles du robot et tapis, avec la zone créée en les touchant", () => {
    const model = new MapModel(raw({ furnitures: [sofa], detected_carpets: [carpet] }), {});
    const objects = mapObjects(model, [local]);
    expect(objects.map((o) => [o.kind, o.type, o.name])).toEqual([
      ["zone", 0, "Fauteuil"],
      ["furniture", 4, undefined],
      ["carpet", 0, undefined],
    ]);
    expect(objects[0].zone).toEqual(objectZoneAt(model, [local], 4000, 1000));
    expect(objects[1].zone).toEqual(objectZoneAt(model, [local], 1000, 1000));
    expect(objects[2].zone).toEqual(objectZoneAt(model, [local], 3500, 3300));
  });

  it("carte sans meuble ni tapis : liste vide", () => {
    expect(mapObjects(new MapModel(raw(), {}), [])).toEqual([]);
  });

  it("zone déjà choisie : même rectangle au mm près", () => {
    const zone = (points: [number, number, number, number]): Shape => ({ id: "z", kind: "rect", style: "zone", points });
    expect(hasZone([zone([0.4, 600, 2000, 1400.2])], [0, 600, 2000, 1400])).toBe(true);
    expect(hasZone([zone([0, 600, 2000, 1500])], [0, 600, 2000, 1400])).toBe(false);
  });
});

describe("rectangle d'une zone nommée : le même que le serveur (cleaning_zones.zone_rect)", () => {
  // Mêmes entrées et résultats que tests/test_cleaning_zones.py::test_zone_rect_matches_the_clean_tab.
  const sofa = { x: 1000, y: -500, width: 1500, height: 900, angle: 0 };
  const at = (z: typeof sofa) => objectZoneAt(new MapModel(raw(), {}), [z], z.x, z.y);

  it("droit, tourné, agrandi, moitiés arrondies vers le haut", () => {
    expect(at(sofa)).toEqual([250, -950, 1750, -50]);
    expect(at({ ...sofa, angle: 90 })).toEqual([550, -1250, 1450, 250]);
    expect(at({ ...sofa, width: 100, height: 100 })).toEqual([800, -700, 1200, -300]);
    expect(at({ ...sofa, x: 0.5, width: 1000 })![0]).toBe(-499);
  });
});
