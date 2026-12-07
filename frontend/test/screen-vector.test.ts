// Carte tournée : sens de rotation de l'amont, et relief 3D vers le HAUT de l'écran.

import { describe, expect, it } from "vitest";
import { displayRotation, toCanvasVector } from "../src/map/screen-vector";

/**
 * Convention CSS (spécification « CSS Transforms », rotate(θ)), sans trigonométrie :
 * y vers le bas, sens horaire. rotate(90deg) envoie la flèche « droite » (1, 0) vers le
 * « bas » (0, 1) et le « haut » (0, -1) vers la « droite » (1, 0). Tables écrites à la main,
 * indépendantes de la formule du code : si la convention était inversée, ces tests échoueraient.
 */
const CSS_ROTATE: Record<number, (v: [number, number]) => [number, number]> = {
  0: ([x, y]) => [x, y],
  90: ([x, y]) => [-y, x], // (1,0)→(0,1) ; (0,-1)→(1,0)
  180: ([x, y]) => [-x, -y],
  270: ([x, y]) => [y, -x], // (1,0)→(0,-1)
};

/** Rotation CSS appliquée à l'affichage d'une carte tournée de `rotation` degrés. */
const shown = (rotation: number, v: [number, number]): [number, number] =>
  CSS_ROTATE[(((displayRotation(rotation) % 360) + 360) % 360)](v).map((n) => n + 0) as [number, number];

/**
 * Amont (`types.py`, `Point.rotated`) : par quart de tour, (x, y) → (y, w − x), y vers le
 * bas. Sur un vecteur (différence de deux points), w disparaît : (dx, dy) → (dy, −dx).
 * Recopié à la main : c'est la référence de l'image de la caméra (PIL ROTATE_90, anti-horaire).
 */
const upstreamRotated = (rotation: number, [x, y]: [number, number]): [number, number] => {
  let v: [number, number] = [x, y];
  for (let d = rotation; d > 0; d -= 90) v = [v[1], -v[0]];
  return v.map((n) => n + 0) as [number, number];
};

describe("sens de rotation de la carte (comme l'amont et l'appli)", () => {
  it("la table CSS respecte la spécification (rotate(90deg) : droite → bas)", () => {
    expect(CSS_ROTATE[90]([1, 0]).map((v) => v + 0)).toEqual([0, 1]);
    expect(CSS_ROTATE[90]([0, -1]).map((v) => v + 0)).toEqual([1, 0]);
  });

  it("référence amont : un quart de tour envoie la droite vers le haut (anti-horaire)", () => {
    expect(upstreamRotated(90, [1, 0])).toEqual([0, -1]);
  });

  for (const deg of [0, 90, 180, 270]) {
    it(`${deg}° : l'affichage tourne la carte comme l'image de la caméra de l'amont`, () => {
      for (const v of [[1, 0], [0, 1], [3, -2]] as [number, number][]) {
        expect(shown(deg, v)).toEqual(upstreamRotated(deg, v));
      }
    });
  }
});

describe("toCanvasVector : relief et ombre 3D une fois la carte tournée", () => {
  it("valeurs attendues (sans rotation, le relief part vers -y du canvas)", () => {
    expect(toCanvasVector(0, 0, -1)).toEqual([0, -1]);
    expect(toCanvasVector(90, 0, -1)).toEqual([1, 0]);
    expect(toCanvasVector(180, 0, -1)).toEqual([0, 1]);
    expect(toCanvasVector(270, 0, -1)).toEqual([-1, 0]);
  });

  for (const deg of [0, 90, 180, 270]) {
    it(`${deg}° : le vecteur du canvas, tourné à l'affichage, redonne le haut et l'avant de l'écran`, () => {
      expect(shown(deg, toCanvasVector(deg, 0, -1))).toEqual([0, -1]);
      expect(shown(deg, toCanvasVector(deg, 6, 9))).toEqual([6, 9]);
    });
  }
});
