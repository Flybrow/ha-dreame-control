// Vue 3D sur une carte tournée : le relief doit monter vers le HAUT de l'écran.

import { describe, expect, it } from "vitest";
import { toCanvasVector } from "../src/map/screen-vector";

/** Rotation appliquée à l'affichage (DOMMatrix.rotate : sens horaire, y vers le bas). */
const toScreen = (deg: number, x: number, y: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [Math.round((x * Math.cos(a) - y * Math.sin(a)) * 1e6) / 1e6 + 0, Math.round((x * Math.sin(a) + y * Math.cos(a)) * 1e6) / 1e6 + 0];
};

describe("toCanvasVector", () => {
  for (const deg of [0, 90, 180, 270]) {
    it(`carte tournée de ${deg}° : « haut de l'écran » une fois affiché`, () => {
      const [x, y] = toCanvasVector(deg, 0, -1);
      expect(toScreen(deg, x, y)).toEqual([0, -1]);
    });
  }

  it("valeurs attendues (sans rotation, le relief part vers -y du canvas)", () => {
    expect(toCanvasVector(0, 0, -1)).toEqual([0, -1]);
    expect(toCanvasVector(90, 0, -1)).toEqual([-1, 0]);
    expect(toCanvasVector(180, 0, -1)).toEqual([0, 1]);
    expect(toCanvasVector(270, 0, -1)).toEqual([1, 0]);
  });

  it("ombre vers l'avant (bas-droite de l'écran) conservée après rotation", () => {
    for (const deg of [0, 90, 180, 270]) {
      const [x, y] = toCanvasVector(deg, 6, 9);
      expect(toScreen(deg, x, y)).toEqual([6, 9]);
    }
  });
});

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

describe("toCanvasVector, comparé à la convention CSS écrite à la main", () => {
  it("la table elle-même respecte la spécification (rotate(90deg) : droite → bas)", () => {
    expect(CSS_ROTATE[90]([1, 0]).map((v) => v + 0)).toEqual([0, 1]);
    expect(CSS_ROTATE[90]([0, -1]).map((v) => v + 0)).toEqual([1, 0]);
  });

  for (const deg of [0, 90, 180, 270]) {
    it(`${deg}° : le vecteur du canvas, tourné par le navigateur, redonne le haut et l'avant de l'écran`, () => {
      expect(CSS_ROTATE[deg](toCanvasVector(deg, 0, -1)).map((v) => v + 0)).toEqual([0, -1]);
      expect(CSS_ROTATE[deg](toCanvasVector(deg, 6, 9)).map((v) => v + 0)).toEqual([6, 9]);
    });
  }

  it.runIf(typeof (globalThis as { DOMMatrix?: unknown }).DOMMatrix === "function")("avec DOMMatrix (si disponible)", () => {
    const M = (globalThis as unknown as { DOMMatrix: new () => DOMMatrix }).DOMMatrix;
    for (const deg of [90, 180, 270]) {
      const [x, y] = toCanvasVector(deg, 0, -1);
      const p = new M().rotate(deg).transformPoint({ x, y });
      expect([Math.round(p.x) + 0, Math.round(p.y) + 0]).toEqual([0, -1]);
    }
  });
});
