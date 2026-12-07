// Carte native : calage de l'image native (style de la caméra de carte) sous les calques de la vue.

import { describe, expect, it, vi } from "vitest";
import { MapModel, type RawMap } from "../src/map/model";
import {
  calibrationAffine,
  NativeFade,
  NativeFeed,
  nativeAllowed,
  nativeFrame,
  nativeIconRadius,
  nativeImageFor,
  NativeImageLoader,
  nativeTransform,
  sameNative,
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
  // Message de dreame_control/map/native/subscribe (image réduite à quelques octets).
  const event = (extra: Record<string, unknown> = {}) => ({ image: "iVBORw0KGgo=", calibration: CALIBRATION, map_id: 2, ...extra });

  it("image reçue : PNG en ligne, calibration et carte d'origine", () => {
    const frame = nativeFrame(event())!;
    expect(frame.src).toBe("data:image/png;base64,iVBORw0KGgo=");
    expect(frame.toImage).toEqual(calibrationAffine(CALIBRATION));
    expect(frame.mapId).toBe(2);
  });

  it("robot ou trajet masqués dans les options : signalés, pour ne pas les dessiner", () => {
    expect(nativeFrame(event())).toMatchObject({ hideRobot: false, hidePath: false });
    expect(nativeFrame(event({ hidden: ["path"] }))).toMatchObject({ hideRobot: false, hidePath: true });
    expect(nativeFrame(event({ hidden: ["robot", "path"] }))).toMatchObject({ hideRobot: true, hidePath: true });
    const a = nativeFrame(event())!;
    expect(sameNative(a, nativeFrame(event({ hidden: ["robot"] })))).toBe(false);
    expect(sameNative(a, nativeFrame(event()))).toBe(true);
  });

  it("message incomplet ou calibration inutilisable : rien", () => {
    expect(nativeFrame(event({ image: "" }))).toBeNull();
    expect(nativeFrame(event({ image: undefined }))).toBeNull();
    expect(nativeFrame(event({ map_id: "2" }))).toBeNull();
    expect(nativeFrame(event({ calibration: undefined }))).toBeNull();
    expect(nativeFrame(event({ calibration: CALIBRATION.map((p) => ({ ...p, map: { x: 1, y: 1 } })) }))).toBeNull();
    expect(nativeFrame(null)).toBeNull();
    expect(nativeFrame({ reload: true })).toBeNull();
  });

  it("image de la carte affichée : posée par sa calibration", () => {
    const model = new MapModel(raw(), {});
    const a = nativeImageFor(model, nativeFrame(event())!)!;
    expect(a.src).toBe("data:image/png;base64,iVBORw0KGgo=");
    expect(nativeTransform(model, a.toImage)).toMatch(/^matrix\(/);
  });

  it("image d'une autre carte, absente, carte vide ou Wi-Fi : dessin de Dreame Control", () => {
    const model = new MapModel(raw(), {});
    const frame = nativeFrame(event())!;
    expect(nativeImageFor(model, nativeFrame(event({ map_id: 3 }))!)).toBeNull();
    expect(nativeImageFor(model, undefined)).toBeNull();
    expect(nativeImageFor(undefined, frame)).toBeNull();
    expect(nativeImageFor(new MapModel(raw(), {}, false, true), frame)).toBeNull();
  });
});

describe("abonnement à l'image native", () => {
  const event = { image: "iVBORw0KGgo=", calibration: CALIBRATION, map_id: 2 };
  type Cb = (ev: unknown) => void;

  /** Abonnement simulé : rappels et désabonnements comptés. */
  const server = () => {
    const calls: Cb[] = [];
    let closed = 0;
    let fail = false;
    const subscribe = (cb: Cb) => {
      calls.push(cb);
      return fail ? Promise.reject(new Error("no map camera")) : Promise.resolve(async () => void closed++);
    };
    return { calls, subscribe, closed: () => closed, failNext: () => (fail = true) };
  };
  const flush = () => new Promise((r) => setTimeout(r, 0));

  it("un seul abonnement tant qu'il est voulu ; coupé sinon, l'image gardée", async () => {
    const s = server();
    let changes = 0;
    const feed = new NativeFeed(() => changes++, () => undefined);
    feed.sync(true, s.subscribe);
    feed.sync(true, s.subscribe);
    expect(s.calls).toHaveLength(1);
    s.calls[0](event);
    expect(feed.frame?.mapId).toBe(2);
    expect(changes).toBe(1);
    feed.sync(false, s.subscribe);
    await flush();
    expect(s.closed()).toBe(1);
    // Reconnexion, onglet caché : la dernière image reste jusqu'à `clear`.
    expect(feed.frame).toBeDefined();
    feed.clear();
    expect(feed.frame).toBeUndefined();
  });

  it("message d'un abonnement coupé : ignoré", () => {
    const s = server();
    const feed = new NativeFeed(() => undefined, () => undefined);
    feed.sync(true, s.subscribe);
    feed.stop();
    s.calls[0](event);
    expect(feed.frame).toBeUndefined();
  });

  it("message reçu pendant l'appel d'abonnement : pris en compte", () => {
    const feed = new NativeFeed(() => undefined, () => undefined);
    feed.sync(true, (cb) => {
      cb(event);
      return Promise.resolve(async () => undefined);
    });
    expect(feed.frame?.mapId).toBe(2);
  });

  it("intégration rechargée : réabonnement demandé, l'ancien abonnement est fermé", async () => {
    const s = server();
    let reloads = 0;
    const feed: NativeFeed = new NativeFeed(() => undefined, () => {
      reloads++;
      feed.stop();
    });
    // Rechargement annoncé pendant l'appel lui-même.
    feed.sync(true, (cb) => {
      cb({ reload: true });
      return s.subscribe(() => undefined);
    });
    await flush();
    expect(reloads).toBe(1);
    expect(s.closed()).toBe(1);
    feed.sync(true, s.subscribe);
    expect(s.calls).toHaveLength(2);
  });

  it("échec (pas de caméra de carte) : pas de nouvel essai en boucle, relancé au prochain sync voulu", async () => {
    const s = server();
    s.failNext();
    const feed = new NativeFeed(() => undefined, () => undefined);
    feed.sync(true, s.subscribe);
    await flush();
    expect(s.calls).toHaveLength(1);
    feed.sync(true, s.subscribe);
    expect(s.calls).toHaveLength(2);
  });
});

describe("NativeFade", () => {
  const img = (n: number) => ({ src: `data:${n}`, transform: `matrix(${n})` });

  it("carte native quittée : la dernière image reste sous le dessin le temps du fondu", () => {
    vi.useFakeTimers();
    try {
      const changed = vi.fn();
      const fade = new NativeFade(changed, 350);
      fade.track(img(1));
      fade.track(img(2));
      expect(fade.leaving).toBeUndefined();
      fade.track(undefined);
      expect(fade.leaving).toEqual(img(2));
      // Mises à jour pendant le fondu (robot qui bouge) : l'image reste.
      vi.advanceTimersByTime(200);
      fade.track(undefined);
      expect(fade.leaving).toEqual(img(2));
      vi.advanceTimersByTime(200);
      expect(fade.leaving).toBeUndefined();
      expect(changed).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("retour à la carte native pendant le fondu : plus rien à garder, minuterie annulée", () => {
    vi.useFakeTimers();
    try {
      const changed = vi.fn();
      const fade = new NativeFade(changed, 350);
      fade.track(img(1));
      fade.track(undefined);
      fade.track(img(3));
      expect(fade.leaving).toBeUndefined();
      vi.advanceTimersByTime(1000);
      expect(changed).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("autre carte (étage, robot) ou vue retirée : l'ancienne image n'est pas gardée", () => {
    const fade = new NativeFade(() => {}, 350);
    fade.track(img(1));
    fade.track(undefined, true);
    expect(fade.leaving).toBeUndefined();
    fade.track(img(2));
    fade.track(undefined);
    fade.stop();
    expect(fade.leaving).toBeUndefined();
  });
});
