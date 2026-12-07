// Carte native : calage de l'image de la caméra de carte sous les calques de la vue.

import { describe, expect, it } from "vitest";
import { MapModel, type RawMap } from "../src/map/model";
import {
  calibrationAffine,
  nativeAllowed,
  nativeIconRadius,
  nativeImageFor,
  NativeImageLoader,
  nativeTransform,
  stageAffine,
  type Affine,
  type NativeImage,
} from "../src/map/native-image";

// Valeurs relevées sur un D10 Plus réel (carte en direct 2, cases de 50 mm).
const raw = (extra: Partial<RawMap> = {}): RawMap => ({
  size: [-5325, -5175, -5300, -5150, 201, 123, 50, 0, [0, 0, 0, 0], null],
  data: { "1": [0, 0, 3] },
  map_id: 2,
  saved_map_id: 3,
  segments: [[1, 0, 0, 0, null, 0, 1, [], 0, null, true]],
  ...extra,
});
const CALIBRATION = [
  { vacuum: { x: 0, y: 0 }, map: { x: 482, y: 133 } },
  { vacuum: { x: 1000, y: 0 }, map: { x: 562, y: 133 } },
  { vacuum: { x: 0, y: 1000 }, map: { x: 482, y: 53 } },
];
const apply = ([a, b, c, d, e, f]: Affine, x: number, y: number): [number, number] => [a * x + c * y + e, b * x + d * y + f];

describe("calibration de la caméra", () => {
  it("mm → pixels de l'image d'après trois points", () => {
    const m = calibrationAffine(CALIBRATION)!;
    // Base du robot (-216, 439) : icône de base à (≈465, ≈98) sur l'image réelle.
    const [u, v] = apply(m, -216, 439);
    expect(u).toBeCloseTo(464.72, 2);
    expect(v).toBeCloseTo(97.88, 2);
  });

  it("image tournée d'un quart de tour : la rotation est prise en compte", () => {
    // Rotation 90° : x robot vers le bas de l'image, y robot vers la droite.
    const rotated = [
      { vacuum: { x: 0, y: 0 }, map: { x: 100, y: 200 } },
      { vacuum: { x: 1000, y: 0 }, map: { x: 100, y: 280 } },
      { vacuum: { x: 0, y: 1000 }, map: { x: 180, y: 200 } },
    ];
    const [u, v] = apply(calibrationAffine(rotated)!, 500, 250);
    expect(u).toBeCloseTo(120);
    expect(v).toBeCloseTo(240);
  });

  it("points absents, incomplets ou alignés : pas de calage", () => {
    expect(calibrationAffine(undefined)).toBeNull();
    expect(calibrationAffine("[]")).toBeNull();
    expect(calibrationAffine(CALIBRATION.slice(0, 2))).toBeNull();
    expect(calibrationAffine([CALIBRATION[0], { vacuum: { x: 1, y: null }, map: { x: 0, y: 0 } }, CALIBRATION[2]])).toBeNull();
    const aligned = [CALIBRATION[0], CALIBRATION[1], { vacuum: { x: 2000, y: 0 }, map: { x: 642, y: 133 } }];
    expect(calibrationAffine(aligned)).toBeNull();
  });
});

describe("image native dans le plateau de la vue", () => {
  it("un point de l'image tombe sur le même point de la carte dessinée par la vue", () => {
    const model = new MapModel(raw(), {});
    const toImage = calibrationAffine(CALIBRATION)!;
    const m = nativeTransform(model, toImage)!.match(/matrix\((.*)\)/)![1].split(",").map(Number) as Affine;
    for (const [x, y] of [
      [-216, 439],
      [-5325, -5175],
      [4700, 950],
    ]) {
      const [u, v] = apply(toImage, x, y);
      const [sx, sy] = apply(m, u, v);
      const [ex, ey] = apply(stageAffine(model), x, y);
      expect(sx).toBeCloseTo(ex, 3);
      expect(sy).toBeCloseTo(ey, 3);
    }
  });

  it("plateau = cases écran du modèle (toScreen) moins le cadrage, fois l'échelle", () => {
    const model = new MapModel(raw({ size: [-5325, -5175, -5300, -5150, 201, 123, 50, 0, [3, 4, 0, 0], null] }), {});
    const [sx, sy] = model.toScreen(-216, 439);
    const [x, y] = apply(stageAffine(model), -216, 439);
    expect(x).toBeCloseTo((sx - model.bounds.x) * model.scale, 6);
    expect(y).toBeCloseTo((sy - model.bounds.y) * model.scale, 6);
  });
});

describe("quand afficher la carte native", () => {
  const base = { enabled: true, tilted: false, preview: false, editingZones: false };
  it("demandée, en vue de dessus, sur la carte en direct", () => {
    expect(nativeAllowed(base)).toBe(true);
  });
  it("non demandée, en 3D, en aperçu ou pendant l'édition des zones : dessin de Dreame Control", () => {
    expect(nativeAllowed({ ...base, enabled: false })).toBe(false);
    expect(nativeAllowed({ ...base, tilted: true })).toBe(false);
    expect(nativeAllowed({ ...base, preview: true })).toBe(false);
    expect(nativeAllowed({ ...base, editingZones: true })).toBe(false);
  });
});

describe("icônes de pièce de l'image", () => {
  const sized = (w: number, h: number, rotation = 0) => new MapModel(raw({ size: [0, 0, 0, 0, w, h, 50, rotation, [0, 0, 0, 0], null] }), {});
  it("comme le moteur de rendu : 2,7 % de la largeur (hauteur si tournée d'un quart), entre 3 et 12 cases", () => {
    expect(nativeIconRadius(new MapModel(raw(), {}))).toBeCloseTo(201 * 0.027);
    expect(nativeIconRadius(sized(40, 30))).toBe(3);
    expect(nativeIconRadius(sized(900, 300))).toBe(12);
    // Carte haute et étroite, non tournée : la largeur compte, pas le plus grand côté.
    expect(nativeIconRadius(sized(100, 300))).toBe(3);
    expect(nativeIconRadius(sized(100, 300, 90))).toBeCloseTo(300 * 0.027);
  });
});

describe("chargement de l'image native", () => {
  const image = (src: string, shift = 0): NativeImage => ({ src, toImage: [0.08, 0, 0, -0.08, 482 + shift, 133] });
  const setup = () => {
    const loads: Array<{ src: string; done: (ok: boolean) => void }> = [];
    let changes = 0;
    const loader = new NativeImageLoader(
      () => changes++,
      (src, done) => loads.push({ src, done }),
    );
    return { loader, loads, changes: () => changes };
  };

  it("affichée seulement une fois chargée, avec sa propre calibration", () => {
    const { loader, loads, changes } = setup();
    loader.request(image("a"));
    expect(loader.shown).toBeUndefined();
    loads[0].done(true);
    expect(loader.shown?.src).toBe("a");
    // Carte suivante en cours de chargement : la précédente reste, avec SA calibration.
    loader.request(image("b", 10));
    expect(loader.shown?.toImage[4]).toBe(482);
    loads[1].done(true);
    expect(loader.shown?.toImage[4]).toBe(492);
    expect(changes()).toBe(2);
  });

  it("même demande répétée (chaque mise à jour de HA) : aucun nouveau chargement", () => {
    const { loader, loads } = setup();
    loader.request(image("a"));
    loader.request(image("a"));
    loads[0].done(true);
    loader.request(image("a"));
    expect(loads).toHaveLength(1);
  });

  it("image en échec : plus redemandée, retour au dessin ; la carte suivante est essayée", () => {
    const { loader, loads } = setup();
    loader.request(image("a"));
    loads[0].done(true);
    loader.request(image("b"));
    loads[1].done(false);
    expect(loader.shown).toBeUndefined();
    for (let i = 0; i < 5; i++) loader.request(image("b"));
    expect(loads).toHaveLength(2);
    loader.request(image("c"));
    expect(loads.map((l) => l.src)).toEqual(["a", "b", "c"]);
  });

  it("calibration mise à jour pour la même image : prise sans recharger", () => {
    const { loader, loads } = setup();
    loader.request(image("a"));
    loads[0].done(true);
    loader.request(image("a", 4));
    expect(loader.shown?.toImage[4]).toBe(486);
    expect(loads).toHaveLength(1);
  });

  it("chargement dépassé par une carte plus récente : ni l'une ni l'autre affichée avant son propre chargement", () => {
    const { loader, loads } = setup();
    loader.request(image("a"));
    loader.request(image("b"));
    loads[0].done(true);
    expect(loader.shown).toBeUndefined();
    loads[1].done(true);
    expect(loader.shown?.src).toBe("b");
  });

  it("retour vers une image en échec pendant un autre chargement : celui-ci n'est pas affiché", () => {
    const { loader, loads } = setup();
    loader.request(image("b"));
    loads[0].done(false);
    loader.request(image("c"));
    loader.request(image("b"));
    loads[1].done(true);
    expect(loader.shown).toBeUndefined();
  });

  it("carte native coupée pendant un chargement : l'image arrivée ensuite n'est pas affichée", () => {
    const { loader, loads } = setup();
    loader.request(image("a"));
    loader.request(null);
    loads[0].done(true);
    expect(loader.shown).toBeUndefined();
  });
});

describe("choix de l'image native", () => {
  const camera = (extra: Record<string, unknown> = {}, state = "2026-12-07 11:41:52") => ({
    state,
    attributes: { entity_picture: "/api/camera_proxy/camera.robot_map?token=abc&v=1765104112", map_id: 2, calibration_points: CALIBRATION, ...extra },
  });

  it("caméra de la même carte : adresse de l'image et calibration", () => {
    const model = new MapModel(raw(), {});
    const a = nativeImageFor(model, camera())!;
    // Adresse de la caméra telle quelle : elle change d'elle-même à chaque carte (v=…).
    expect(a.src).toBe("/api/camera_proxy/camera.robot_map?token=abc&v=1765104112");
    expect(a.toImage).toEqual(calibrationAffine(CALIBRATION));
    expect(nativeTransform(model, a.toImage)).toMatch(/^matrix\(/);
  });

  it("autre carte, caméra indisponible, sans image ou sans calibration : dessin de Dreame Control", () => {
    const model = new MapModel(raw(), {});
    expect(nativeImageFor(model, camera({ map_id: 3 }))).toBeNull();
    expect(nativeImageFor(model, camera({}, "unavailable"))).toBeNull();
    expect(nativeImageFor(model, camera({ entity_picture: undefined }))).toBeNull();
    expect(nativeImageFor(model, camera({ calibration_points: undefined }))).toBeNull();
    expect(nativeImageFor(model, undefined)).toBeNull();
    expect(nativeImageFor(undefined, camera())).toBeNull();
    expect(nativeImageFor(new MapModel(raw(), {}, false, true), camera())).toBeNull();
  });
});
