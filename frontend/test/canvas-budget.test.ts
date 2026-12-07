// Canvas refusé (mémoire iOS) : les cartes suivantes sont dessinées plus petites.
// Fichier à part : le budget est un état du module (Vitest isole chaque fichier).

import { beforeEach, describe, expect, it } from "vitest";
import {
  afterRenderFailure,
  CANVAS_BUDGET_RECOVERY_MS,
  currentCanvasBudget,
  MapModel,
  noteRenderSuccess,
  reduceCanvasBudget,
  renderFailureAction,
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
  it("budget réduit : une carte construite ensuite l'est à la nouvelle échelle", () => {
    const shown = new MapModel(big(), {});
    expect(shown.scale).toBe(2);
    reduceCanvasBudget();
    const rebuilt = new MapModel(big(), {});
    expect(rebuilt.scale).toBe(1);
    expect(scaleForBudget(1500, 1500, 12_000_000)).toBe(2);
    expect(scaleForBudget(10, 10, 12_000_000)).toBe(6);
  });
});

describe("après un canvas refusé", () => {
  it("carte trop grande pour le nouveau budget : reconstruite plus petite", () => {
    const model = new MapModel(big(), {}); // échelle 2
    const before = currentCanvasBudget();
    expect(afterRenderFailure(model, before, reduceCanvasBudget())).toBe("rebuild");
    // La reconstruction tient compte du budget réduit.
    expect(model.rebuilt().scale).toBe(1);
  });

  it("budget encore réductible : nouvel essai plus tard", () => {
    const small = new MapModel({ ...big(), size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null] }, {});
    const before = currentCanvasBudget();
    expect(afterRenderFailure(small, before, reduceCanvasBudget())).toBe("retry");
  });

  it("le budget ne reste pas bloqué au plancher : il remonte d'un cran par délai sans refus", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 10; i++) reduceCanvasBudget(t0);
    expect(currentCanvasBudget()).toBe(1_500_000);
    // Rendus réussis juste après le refus : rien ne change (pas d'oscillation).
    expect(noteRenderSuccess(t0 + 1000)).toBe(1_500_000);
    // Délai écoulé : un cran ; le cran suivant attend un nouveau délai.
    expect(noteRenderSuccess(t0 + CANVAS_BUDGET_RECOVERY_MS)).toBe(3_000_000);
    expect(noteRenderSuccess(t0 + CANVAS_BUDGET_RECOVERY_MS + 1000)).toBe(3_000_000);
    expect(noteRenderSuccess(t0 + 2 * CANVAS_BUDGET_RECOVERY_MS)).toBe(6_000_000);
    // Un nouveau refus repart de là et relance le délai.
    expect(reduceCanvasBudget(t0 + 2 * CANVAS_BUDGET_RECOVERY_MS + 5)).toBe(3_000_000);
    expect(noteRenderSuccess(t0 + 3 * CANVAS_BUDGET_RECOVERY_MS)).toBe(3_000_000);
    for (let i = 3; i < 10; i++) noteRenderSuccess(t0 + i * 2 * CANVAS_BUDGET_RECOVERY_MS);
    expect(currentCanvasBudget()).toBe(12_000_000);
    // Carte reconstruite à pleine échelle une fois la mémoire revenue.
    expect(new MapModel(big(), {}).scale).toBe(2);
  });

  it("budget au plancher et carte à sa plus petite taille : on abandonne (pas d'essai sans fin)", () => {
    for (let i = 0; i < 10; i++) reduceCanvasBudget();
    const model = new MapModel(big(), {}); // échelle 1, budget au plancher
    const before = currentCanvasBudget();
    expect(afterRenderFailure(model, before, reduceCanvasBudget())).toBe("give-up");
  });
});

describe("échec du seul calque de sélection", () => {
  it("jamais d'abandon de la carte (message) pour la sélection seule : nouvel essai plus tard", () => {
    expect(renderFailureAction(false, "give-up")).toBe("selection-later");
    expect(renderFailureAction(false, "retry")).toBe("retry");
    expect(renderFailureAction(false, "rebuild")).toBe("rebuild");
    // La carte elle-même refusée : décision inchangée (abandon signalé au plancher).
    expect(renderFailureAction(true, "give-up")).toBe("give-up");
    expect(renderFailureAction(true, "retry")).toBe("retry");
  });
});
