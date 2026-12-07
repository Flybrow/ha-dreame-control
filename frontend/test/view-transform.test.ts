// Cadrage de la vue quand la place disponible change après un zoom.

import { describe, expect, it } from "vitest";
import { rescaleView } from "../src/map/view-transform";

/** Point écran d'un point de contenu c (repère de la scène) : tx + c × échelle. */
const project = (v: { scale: number; tx: number }, c: number) => v.tx + c * v.scale;

describe("rescaleView", () => {
  it("ce qui était au centre de l'ancienne vue reste au centre de la nouvelle", () => {
    const view = { scale: 3, tx: -500, ty: -200 };
    const oldCenter = { x: 400, y: 300 };
    const newCenter = { x: 600, y: 300 };
    // Contenu affiché au centre de l'ancienne vue (en x).
    const c = (oldCenter.x - view.tx) / view.scale;
    const next = rescaleView(view, 0.5, oldCenter, newCenter);
    expect(next.scale).toBe(1.5);
    expect(project(next, c)).toBeCloseTo(newCenter.x);
  });

  it("même place : seule l'échelle change, autour du centre", () => {
    const view = { scale: 2, tx: 100, ty: 50 };
    const center = { x: 300, y: 200 };
    const next = rescaleView(view, 2, center, center);
    const c = (center.x - view.tx) / view.scale;
    expect(project(next, c)).toBeCloseTo(center.x);
  });
});

describe("rescaleView en y", () => {
  it("le centre vertical suit aussi (hauteur disponible changée)", () => {
    const view = { scale: 3, tx: -500, ty: -200 };
    const oldCenter = { x: 400, y: 300 };
    const newCenter = { x: 400, y: 180 };
    const cy = (oldCenter.y - view.ty) / view.scale;
    const next = rescaleView(view, 0.5, oldCenter, newCenter);
    expect(next.ty + cy * next.scale).toBeCloseTo(newCenter.y);
    // Et x n'est pas faussé par le changement de y.
    const cx = (oldCenter.x - view.tx) / view.scale;
    expect(next.tx + cx * next.scale).toBeCloseTo(newCenter.x);
  });
});
