// Onglets au clavier : flèches (avec bouclage), Début, Fin ; autres touches ignorées.

import { describe, expect, it } from "vitest";
import { nextTabIndex } from "../src/tab-keys";

describe("nextTabIndex", () => {
  it("flèches avec bouclage", () => {
    expect(nextTabIndex("ArrowRight", 0, 3)).toBe(1);
    expect(nextTabIndex("ArrowRight", 2, 3)).toBe(0);
    expect(nextTabIndex("ArrowLeft", 0, 3)).toBe(2);
  });

  it("Début et Fin", () => {
    expect(nextTabIndex("Home", 2, 3)).toBe(0);
    expect(nextTabIndex("End", 0, 3)).toBe(2);
  });

  it("autres touches et liste vide : rien", () => {
    expect(nextTabIndex("Enter", 1, 3)).toBe(-1);
    expect(nextTabIndex("ArrowRight", 0, 0)).toBe(-1);
  });
});
