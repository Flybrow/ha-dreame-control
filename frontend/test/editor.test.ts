// Éditeur de carte : tapis renvoyés avec leur identifiant, zones envoyées seulement si elles changent.

import { describe, expect, it } from "vitest";
import { MapModel, deletedCarpetsOf, type RawMap } from "../src/map/model";
import { rectAround, translate } from "../src/map/shapes";
import { DEFAULT_CARPET_TYPE, NEW_CARPET_ID, carpetsPayload } from "../src/views/carpet-rules";
import { extrasOf, restrictionsChanged, shapesFromModel, toRestrictions } from "../src/views/editor-rules";

/** Tapis au format compact (get_data) : 8 coordonnées, id, ellipse, nettoyage, préférences, type, masqué, franges. */
const carpet = (x0: number, y0: number, x1: number, y1: number, id: number, ellipse: boolean, type: number) => [
  x0, y0, x1, y0, x1, y1, x0, y1, id, ellipse, 2, null, type, false, null,
];

const raw = (extra: Partial<RawMap> = {}): RawMap =>
  ({
    size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
    data: { "1": [0, 0, 3] },
    map_id: 17,
    saved_map_id: 3,
    segments: [],
    no_go: [[0, 0, 1000, 0, 1000, 500, 0, 500, 0]],
    no_mop: [],
    virtual_walls: [[0, 0, 100, 100]],
    carpets: [carpet(1000, 1000, 2000, 1500, 7, true, 5), carpet(3000, 3000, 3500, 3800, 9, false, 6)],
    ...extra,
  }) as unknown as RawMap;

describe("tapis renvoyés au robot", () => {
  it("un tapis non modifié repart avec son identifiant, sa forme et son type (l'amont garde tout)", () => {
    const model = new MapModel(raw(), {});
    expect(extrasOf(shapesFromModel(model)).carpets).toEqual([
      [1000, 1000, 2000, 1500, 7, 1, 5],
      [3000, 3000, 3500, 3800, 9, 0, 6],
    ]);
  });

  it("type inconnu (null) : type par défaut 7, jamais un type nul envoyé au robot", () => {
    const model = new MapModel(raw({ carpets: [carpet(1000, 1000, 2000, 1500, 7, false, null as unknown as number)] } as Partial<RawMap>), {});
    expect(extrasOf(shapesFromModel(model)).carpets).toEqual([[1000, 1000, 2000, 1500, 7, 0, DEFAULT_CARPET_TYPE]]);
  });

  it("type changé depuis la liste après l'ouverture de l'éditeur : le type actuel de la carte est envoyé", () => {
    // Formes lues à l'ouverture (tapis 7 de type 5), puis type changé à 6 sur le robot :
    // la carte reçue a le nouveau type, les formes non. L'enregistrement ne doit pas remettre 5.
    const opened = new MapModel(raw(), {});
    const shapes = shapesFromModel(opened);
    const now = new MapModel(raw({ carpets: [carpet(1000, 1000, 2000, 1500, 7, true, 6), carpet(3000, 3000, 3500, 3800, 9, false, 6)] } as Partial<RawMap>), {});
    expect(carpetsPayload(shapes, now)).toContainEqual([1000, 1000, 2000, 1500, 7, 1, 6]);
    // Rien d'autre modifié : aucun changement de tapis détecté, donc rien à renvoyer.
    expect(extrasOf(shapes, now).carpets).toEqual(extrasOf(shapesFromModel(now), now).carpets);
  });

  it("un tapis déplacé garde son identifiant", () => {
    const model = new MapModel(raw(), {});
    const shapes = shapesFromModel(model).map((s) => (s.style === "carpet" && s.meta?.carpetId === 9 ? translate(s, 100, 0) : s));
    expect(carpetsPayload(shapes)).toContainEqual([3100, 3000, 3600, 3800, 9, 0, 6]);
  });

  it("un nouveau tapis est envoyé sans identifiant (-1) : l'amont en attribue un", () => {
    const shapes = [rectAround(5000, 5000, 1000, "carpet")];
    const [payload] = carpetsPayload(shapes);
    expect(payload.slice(4)).toEqual([NEW_CARPET_ID, 0, DEFAULT_CARPET_TYPE]);
  });

  it("même longueur pour tous les tapis (le schéma du serveur l'exige)", () => {
    const model = new MapModel(raw(), {});
    const shapes = [...shapesFromModel(model), rectAround(5000, 5000, 1000, "carpet")];
    expect(new Set(carpetsPayload(shapes).map((c) => c.length))).toEqual(new Set([7]));
  });
});

describe("zones envoyées seulement si elles ont changé", () => {
  it("rien de changé : pas d'envoi des zones (ni de redressement des zones en biais)", () => {
    const model = new MapModel(raw(), {});
    expect(restrictionsChanged(model, toRestrictions(shapesFromModel(model)))).toBe(false);
  });

  it("un tapis modifié ne change pas les zones", () => {
    const model = new MapModel(raw(), {});
    const shapes = shapesFromModel(model).map((s) => (s.style === "carpet" ? translate(s, 50, 50) : s));
    expect(restrictionsChanged(model, toRestrictions(shapes))).toBe(false);
  });

  it("une zone ajoutée, déplacée ou supprimée est un changement", () => {
    const model = new MapModel(raw(), {});
    const shapes = shapesFromModel(model);
    expect(restrictionsChanged(model, toRestrictions([...shapes, rectAround(8000, 8000, 500, "no-go")]))).toBe(true);
    expect(restrictionsChanged(model, toRestrictions(shapes.map((s) => (s.style === "no-go" ? translate(s, 10, 0) : s))))).toBe(true);
    expect(restrictionsChanged(model, toRestrictions(shapes.filter((s) => s.style !== "wall")))).toBe(true);
  });

  it("sans carte : on envoie (rien à comparer)", () => {
    expect(restrictionsChanged(undefined, { walls: [], zones: [], no_mops: [] })).toBe(true);
  });
});

describe("tapis détectés ignorés", () => {
  /** Format compact (get_data) : 4 coins puis l'identifiant. */
  const ignored = (x0: number, y0: number, x1: number, y1: number, id: number | null) => [x0, y0, x1, y0, x1, y1, x0, y1, id];

  it("relus au format du robot ([x0, y0, x1, y1, id]) pour être renvoyés tels quels", () => {
    const model = new MapModel(raw({ deleted_carpets: [ignored(100, 200, 300, 400, 4), ignored(500, 600, 700, 800, 6)] } as Partial<RawMap>), {});
    expect(model.deletedCarpets).toEqual([
      [100, 200, 300, 400, 4],
      [500, 600, 700, 800, 6],
    ]);
  });

  it("un identifiant manquant : 4 valeurs pour tous (même longueur exigée par l'amont)", () => {
    expect(deletedCarpetsOf([ignored(100, 200, 300, 400, 4), ignored(500, 600, 700, 800, null)])).toEqual([
      [100, 200, 300, 400],
      [500, 600, 700, 800],
    ]);
  });

  it("aucun tapis ignoré connu du modèle : null (rien à renvoyer) ; liste vide : liste vide", () => {
    expect(new MapModel(raw(), {}).deletedCarpets).toBeNull();
    expect(new MapModel(raw({ deleted_carpets: [] } as Partial<RawMap>), {}).deletedCarpets).toEqual([]);
  });
});
