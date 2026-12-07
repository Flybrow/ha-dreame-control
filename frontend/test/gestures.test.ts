// Appui long puis glissement : la carte ne bouge plus sous le menu ouvert.

import { describe, expect, it } from "vitest";
import { dragsMap } from "../src/map/gestures";

describe("gestes : appui long", () => {
  it("le doigt de l'appui long ne fait plus glisser la carte ; un autre doigt ou un pincement, si", () => {
    expect(dragsMap(undefined, 1, 1)).toBe(true);
    expect(dragsMap(1, 1, 1)).toBe(false);
    expect(dragsMap(1, 2, 1)).toBe(true);
    expect(dragsMap(1, 1, 2)).toBe(true);
  });
});
