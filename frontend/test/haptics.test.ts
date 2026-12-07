// Retour haptique : HA vibre (navigateur ou appli compagnon) à l'événement « haptic ».

import { describe, expect, it } from "vitest";
import { haptic } from "../src/haptics";

describe("haptic", () => {
  it("événement « haptic » de la fenêtre, avec le type attendu par HA", () => {
    const target = new EventTarget();
    const got: unknown[] = [];
    target.addEventListener("haptic", (ev) => got.push((ev as CustomEvent).detail));
    haptic("medium", target);
    haptic("selection", target);
    expect(got).toEqual(["medium", "selection"]);
  });
});
