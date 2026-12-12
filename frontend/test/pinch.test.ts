// Calculs des gestes de la carte : milieu, écart, zoom autour d'un point avec bornes.

import { describe, expect, it } from "vitest";
import { distance, midpoint, zoomAt } from "../src/map/pinch";

describe("gestes : calculs", () => {
  it("milieu et écart de deux doigts", () => {
    expect(midpoint({ x: 0, y: 0 }, { x: 10, y: 4 })).toEqual({ x: 5, y: 2 });
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it("zoom : le point sous le doigt reste en place ; échelle bornée", () => {
    const view = zoomAt({ scale: 1, tx: 0, ty: 0 }, 2, 100, 50, 0.5, 4);
    expect(view).toEqual({ scale: 2, tx: -100, ty: -50 });
    // Point (100, 50) de l'écran : même point de la carte avant et après.
    expect((100 - view.tx) / view.scale).toBe(100);
    expect(zoomAt({ scale: 3, tx: 0, ty: 0 }, 10, 0, 0, 0.5, 4).scale).toBe(4);
    expect(zoomAt({ scale: 1, tx: 0, ty: 0 }, 0.01, 0, 0, 0.5, 4).scale).toBe(0.5);
  });
});
