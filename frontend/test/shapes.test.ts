// Formes éditables (zones, murs, repères) : création autour d'un point, normalisation,
// déplacement, poignées (taille minimale d'un rectangle, extrémités d'un trait).

import { describe, expect, it } from "vitest";
import { MIN_RECT, lineAround, moveHandle, newShapeId, normalized, pointAt, rectAround, translate, type Shape } from "../src/map/shapes";

const rect = (points: Shape["points"]): Shape => ({ id: "r", kind: "rect", style: "no-go", points });
const line = (points: Shape["points"]): Shape => ({ id: "l", kind: "line", style: "wall", points });

describe("formes", () => {
  it("identifiants uniques", () => {
    const ids = new Set(Array.from({ length: 50 }, newShapeId));
    expect(ids.size).toBe(50);
  });

  it("rectangle, trait et repère centrés sur un point (arrondis au mm)", () => {
    expect(rectAround(1000.4, 2000.6, 800, "zone")).toMatchObject({ kind: "rect", style: "zone", points: [600, 1601, 1400, 2401] });
    expect(lineAround(1000, 2000.4, 1000, "wall")).toMatchObject({ kind: "line", style: "wall", points: [500, 2000, 1500, 2000] });
    expect(pointAt(10.6, -3.2)).toMatchObject({ kind: "point", style: "target", points: [11, -3, 11, -3] });
  });

  it("normalisation : rectangle remis dans l'ordre, trait gardé dans son sens", () => {
    expect(normalized(rect([500.4, 900, 100, 300.6]))).toEqual([100, 301, 500, 900]);
    expect(normalized(line([500, 900, 100, 300]))).toEqual([500, 900, 100, 300]);
  });

  it("déplacement : les deux points bougent, rien d'autre ne change", () => {
    const moved = translate(rect([0, 0, 100, 100]), 10, -5);
    expect(moved).toEqual({ id: "r", kind: "rect", style: "no-go", points: [10, -5, 110, 95] });
  });

  it("poignée d'un rectangle : le coin opposé reste fixe", () => {
    expect(moveHandle(rect([0, 0, 1000, 1000]), 0, -200, 300).points).toEqual([-200, 300, 1000, 1000]);
    expect(moveHandle(rect([0, 0, 1000, 1000]), 1, 1500, 2000).points).toEqual([0, 0, 1500, 2000]);
  });

  it("poignée trop près du coin opposé : taille minimale gardée, du côté où elle va", () => {
    expect(moveHandle(rect([0, 0, 1000, 1000]), 1, 100, -50).points).toEqual([0, 0, MIN_RECT, -MIN_RECT]);
    // Exactement sur le coin opposé : vers les valeurs positives.
    expect(moveHandle(rect([0, 0, 1000, 1000]), 0, 1000, 1000).points).toEqual([1000 + MIN_RECT, 1000 + MIN_RECT, 1000, 1000]);
  });

  it("poignée d'un trait : seule l'extrémité choisie bouge, sans taille minimale", () => {
    const wall = line([0, 0, 1000, 0]);
    expect(moveHandle(wall, 0, 10, 20).points).toEqual([10, 20, 1000, 0]);
    expect(moveHandle(wall, 1, 5, 5).points).toEqual([0, 0, 5, 5]);
    // Forme d'origine intacte.
    expect(wall.points).toEqual([0, 0, 1000, 0]);
  });
});
