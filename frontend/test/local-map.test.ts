// Ajouts gardés par HA : placement de l'image de fond, meubles dans l'éditeur, abonnement.

import { describe, expect, it, vi } from "vitest";
import {
  LocalMapFeed,
  backgroundBox,
  backgroundShape,
  fitBackground,
  localFloorOf,
  normalizeAngle,
  placementFromShape,
  rotateBackground,
  zoneKey,
  zoomBackground,
  type Background,
} from "../src/map/local-map";
import { MapModel, type RawMap } from "../src/map/model";
import { translate } from "../src/map/shapes";
import { extrasOf, shapesFromModel } from "../src/views/editor-rules";
import { targetSize } from "../src/views/background-image";

/** Carte 200 × 100 cases de 50 mm (10 m × 5 m), origine (-5000, -2500). */
const raw = (extra: Partial<RawMap> = {}): RawMap =>
  ({
    size: [-5000, -2500, -5000, -2500, 200, 100, 50, 0, [0, 0, 0, 0], null],
    data: { "1": [0, 0, 200] },
    map_id: 7,
    saved_map_id: 3,
    segments: [],
    ...extra,
  }) as unknown as RawMap;

const bg = (changes: Partial<Background> = {}): Background => ({
  image_id: "a".repeat(32),
  width: 1000,
  height: 500,
  x: 0,
  y: 0,
  scale: 10,
  angle: 0,
  opacity: 0.5,
  ...changes,
});

describe("image de fond", () => {
  it("à l'ajout : posée sur toute la carte, centrée, sans déformation", () => {
    const model = new MapModel(raw(), {});
    // Image 2000 × 2000 px sur une carte de 10 m × 5 m : limitée par la hauteur (2,5 mm/px).
    const placed = fitBackground(model, "id", 2000, 2000);
    expect(placed).toMatchObject({ x: 0, y: 0, scale: 2.5, angle: 0, opacity: 0.5 });
  });

  it("position dans le calque de la carte : centre et taille en cases", () => {
    const model = new MapModel(raw(), {});
    const box = backgroundBox(model, bg({ x: 1000, y: 500 }));
    // 1000 px × 10 mm = 10 m = 200 cases ; centre (1000, 500) mm → case (120, 40).
    expect(box).toMatchObject({ w: 200, h: 100, cx: 120, cy: 40, x: 20, y: -10, rotate: -0 });
  });

  it("le cadre de réglage contient l'image, même tournée", () => {
    expect(backgroundShape(bg()).points).toEqual([-5000, -2500, 5000, 2500]);
    const turned = backgroundShape(bg({ angle: 90 })).points;
    expect(turned).toEqual([-2500, -5000, 2500, 5000]);
  });

  it("cadre déplacé : l'image suit ; cadre agrandi : l'image grandit sans se déformer", () => {
    const start = bg();
    const moved = placementFromShape(start, translate(backgroundShape(start), 300, -200));
    expect(moved).toMatchObject({ x: 300, y: -200, scale: 10 });
    // Cadre étiré seulement en largeur (×4) : taille moyenne (×2), proportions gardées.
    const stretched = placementFromShape(start, { ...backgroundShape(start), points: [-20000, -2500, 20000, 2500] });
    expect(stretched.scale).toBe(20);
    expect(stretched.width / stretched.height).toBe(2);
  });

  it("cadre d'une image tournée : la taille reste juste", () => {
    const turned = bg({ angle: 30 });
    expect(placementFromShape(turned, backgroundShape(turned)).scale).toBeCloseTo(10, 2);
  });

  it("rotation ramenée dans ]-180, 180], taille par pas", () => {
    expect(rotateBackground(bg({ angle: 170 }), 90).angle).toBe(-100);
    expect(rotateBackground(bg({ angle: -90 }), -90).angle).toBe(180);
    expect(normalizeAngle(540)).toBe(180);
    expect(zoomBackground(bg(), 1.02).scale).toBe(10.2);
  });

  it("image très grande : réduite à 3000 px de côté, proportions gardées", () => {
    expect(targetSize(6000, 3000)).toEqual([3000, 1500]);
    expect(targetSize(800, 600)).toEqual([800, 600]);
  });
});

describe("zones de nettoyage nommées dans l'éditeur", () => {
  const sofa = { id: "a1b2c3", name: "Canapé", x: 1000, y: 500, width: 1500, height: 900, angle: 0, show_name: false };

  it("deviennent des formes (identifiant et nom gardés), renvoyées à HA, jamais au robot", () => {
    const model = new MapModel(raw(), {});
    const shapes = shapesFromModel(model, [sofa]);
    const zone = shapes.find((s) => s.style === "cleaning-zone");
    expect(zone).toMatchObject({ id: "a1b2c3", label: "Canapé", meta: { show: 0, angle: 0 } });
    const extras = extrasOf(shapes, model);
    expect(extras.cleaningZones).toEqual([sofa]);
    expect(extras.furnitures).toEqual([]);
    const moved = shapes.map((s) => (s.style === "cleaning-zone" ? { ...translate(s, 100, 0), label: " Sofa ", meta: { ...s.meta, show: 1 } } : s));
    // Nom sans espaces autour ; œil gardé avec la zone.
    expect(extrasOf(moved, model).cleaningZones).toEqual([{ ...sofa, x: 1100, name: "Sofa", show_name: true }]);
  });

  it("largeur impaire : taille gardée, et une zone enregistrée revient identique (jamais réécrite)", () => {
    const model = new MapModel(raw(), {});
    const odd = { ...sofa, x: 501, y: 0, width: 1001, height: 901 };
    const once = extrasOf(shapesFromModel(model, [odd]), model).cleaningZones;
    expect(once[0]).toMatchObject({ width: 1001, height: 901 });
    expect(Math.abs(once[0].x - odd.x)).toBeLessThanOrEqual(0.5);
    for (const saved of [once, extrasOf(shapesFromModel(model, once), model).cleaningZones]) {
      expect(extrasOf(shapesFromModel(model, saved), model).cleaningZones).toEqual(saved);
    }
  });

  it("robot qui gère les meubles : zones et meubles séparés (les zones ne partent pas au robot)", () => {
    const model = new MapModel(raw({ furnitures: [[0, 0, 2000, 900, 5, 0, 0, 1, 1, 1]] }), {});
    const extras = extrasOf(shapesFromModel(model, [sofa]), model);
    expect(extras.furnitures).toHaveLength(1);
    expect(extras.cleaningZones).toEqual([sofa]);
  });

  it("noms comparés comme le serveur : sans accents, majuscules ni ponctuation", () => {
    expect(zoneKey("  Canapé-Lit ")).toBe("canape lit");
    expect(zoneKey("?!")).toBe("");
    expect(zoneKey("Salle_de bain")).toBe("salle de bain");
  });
});

describe("abonnement", () => {
  it("ajouts de l'étage affiché ; rien pour un autre étage", () => {
    const floors = { "3": { zones: [] } };
    expect(localFloorOf(floors, 3)).toBe(floors["3"]);
    expect(localFloorOf(floors, 4)).toEqual({});
    expect(localFloorOf(undefined, 3)).toEqual({});
  });

  it("refusé (intégration plus ancienne) : aucun ajout, sans erreur ; arrêté : messages ignorés", async () => {
    const onChange = vi.fn();
    const feed = new LocalMapFeed(onChange);
    feed.start(() => Promise.reject(new Error("unknown command")));
    await Promise.resolve();
    expect(feed.floors).toBeUndefined();

    let send: (ev: { floors?: Record<string, object> }) => void = () => undefined;
    const unsub = vi.fn(async () => undefined);
    feed.start((cb) => {
      send = cb;
      return Promise.resolve(unsub);
    });
    send({ floors: { "3": {} } });
    expect(feed.floors).toEqual({ "3": {} });
    expect(onChange).toHaveBeenCalledTimes(1);
    feed.stop();
    await Promise.resolve();
    await Promise.resolve();
    expect(unsub).toHaveBeenCalled();
    send({ floors: {} });
    expect(feed.floors).toEqual({ "3": {} });
  });
});

describe("garde-fous de la relecture", () => {
  it("image trop lourde : JPEG, puis plus petite, jusqu'à passer sous la limite", async () => {
    const { encodeWithin, ImageTooLarge } = await import("../src/views/background-image");
    const tries: string[] = [];
    // Poids simulé : PNG 12 Mo, JPEG 6 o par pixel.
    const encode = async (w: number, h: number, type: string) => {
      tries.push(`${type} ${w}x${h}`);
      return new Blob([new Uint8Array(type === "image/png" ? 12e6 : w * h * 6)]);
    };
    const out = await encodeWithin(encode, 2000, 1000, true, 9e6);
    expect(tries).toEqual(["image/png 2000x1000", "image/jpeg 2000x1000", "image/jpeg 1500x750"]);
    expect(out).toMatchObject({ width: 1500, height: 750, name: "plan.jpg" });
    await expect(encodeWithin(async () => new Blob([new Uint8Array(100)]), 10, 10, false, 10)).rejects.toBeInstanceOf(ImageTooLarge);
  });
});
