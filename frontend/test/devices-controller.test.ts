// Liste des robots périmée (robot supprimé, entité désactivée) : rechargée avec un délai
// croissant, pas toutes les 15 s indéfiniment.

import { describe, expect, it } from "vitest";
import { nextStaleDelay, STALE_CHECK, STALE_CHECK_MAX } from "../src/devices-controller";

describe("nextStaleDelay", () => {
  it("double tant que la liste reste périmée, jusqu'au maximum", () => {
    let delay = STALE_CHECK;
    const seen: number[] = [];
    for (let i = 0; i < 10; i++) seen.push((delay = nextStaleDelay(delay, true)));
    expect(seen.slice(0, 3)).toEqual([30_000, 60_000, 120_000]);
    expect(seen[seen.length - 1]).toBe(STALE_CHECK_MAX);
  });

  it("revient au délai court dès que la liste est bonne", () => {
    expect(nextStaleDelay(STALE_CHECK_MAX, false)).toBe(STALE_CHECK);
  });
});
