// Canvas refusé (mémoire iOS) : les cartes suivantes sont dessinées plus petites.
// Fichier à part : le budget est un état du module (Vitest isole chaque fichier).

import { beforeEach, describe, expect, it } from "vitest";
import {
  currentCanvasBudget,
  exceedsCanvasBudget,
  MapModel,
  reduceCanvasBudget,
  resetCanvasBudget,
  scaleForBudget,
  type RawMap,
} from "../src/map/model";

/** Grande carte : 1500 × 1500 cases. */
const big = (): RawMap => ({ size: [0, 0, 0, 0, 1500, 1500, 50, 0, [0, 0, 0, 0], null], data: { "255": [0, 0, 1] }, segments: [] });

beforeEach(() => {
  resetCanvasBudget();
});

describe("budget de pixels du canvas", () => {
  it("réduit après un refus : échelle plus petite, jamais sous le plancher", () => {
    const before = new MapModel(big(), {}).scale;
    expect(before).toBe(2); // √(12 M / 2,25 M) = 2,3
    reduceCanvasBudget();
    expect(new MapModel(big(), {}).scale).toBe(1);
    for (let i = 0; i < 10; i++) reduceCanvasBudget();
    expect(currentCanvasBudget()).toBe(1_500_000);
    expect(new MapModel(big(), {}).scale).toBe(1);
  });
});

describe("carte affichée trop grande pour le budget", () => {
  it("exceedsCanvasBudget : vrai tant que la carte n'a pas été reconstruite à la nouvelle échelle", () => {
    const shown = new MapModel(big(), {});
    expect(shown.scale).toBe(2);
    expect(exceedsCanvasBudget(shown)).toBe(false);
    reduceCanvasBudget();
    // La carte déjà affichée dépasse : la vue doit la reconstruire, sinon elle reste blanche.
    expect(exceedsCanvasBudget(shown)).toBe(true);
    const rebuilt = new MapModel(big(), {});
    expect(rebuilt.scale).toBe(1);
    expect(exceedsCanvasBudget(rebuilt)).toBe(false);
    expect(scaleForBudget(1500, 1500, 12_000_000)).toBe(2);
    expect(scaleForBudget(10, 10, 12_000_000)).toBe(6);
  });
});
