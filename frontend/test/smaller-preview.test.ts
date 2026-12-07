// Aperçu reconstruit plus petit après un canvas refusé : la vue doit être redessinée
// avec le nouveau modèle (sinon l'aperçu reste blanc), et l'oublier à la fermeture.

import { beforeEach, describe, expect, it } from "vitest";
import { MapModel, reduceCanvasBudget, resetCanvasBudget, type RawMap } from "../src/map/model";
import { SmallerPreview } from "../src/map/smaller-preview";

const big = (): RawMap => ({ size: [0, 0, 0, 0, 600, 600, 50, 0, [0, 0, 0, 0], null], data: { "255": [0, 0, 1] }, segments: [] });

beforeEach(() => resetCanvasBudget());

// Grande carte (le budget doit pouvoir réduire l'échelle) : construction lente sur une machine chargée.
describe("SmallerPreview", { timeout: 30_000 }, () => {
  it("reconstruction : la vue est prévenue et affiche le modèle plus petit", () => {
    let updates = 0;
    const smaller = new SmallerPreview(() => updates++);
    const preview = new MapModel(big(), {});
    expect(smaller.model(preview)).toBe(preview);
    reduceCanvasBudget();
    smaller.shrink(preview);
    expect(updates).toBe(1);
    const shown = smaller.model(preview)!;
    expect(shown).not.toBe(preview);
    expect(shown.scale).toBeLessThan(preview.scale);
    // Nouveau refus : on repart du modèle déjà réduit.
    reduceCanvasBudget();
    smaller.shrink(preview);
    expect(updates).toBe(2);
    expect(smaller.model(preview)!.scale).toBeLessThanOrEqual(shown.scale);
  });

  it("aperçu fermé ou remplacé : l'ancien modèle est oublié", () => {
    const smaller = new SmallerPreview(() => undefined);
    const a = new MapModel(big(), {});
    const b = new MapModel(big(), {});
    reduceCanvasBudget();
    smaller.shrink(a);
    smaller.forget(a);
    expect(smaller.model(a)).not.toBe(a);
    smaller.forget(b);
    expect(smaller.model(b)).toBe(b);
    // Le même aperçu rouvert repart de son modèle d'origine.
    expect(smaller.model(a)).toBe(a);
    smaller.shrink(a);
    smaller.forget(undefined);
    expect(smaller.model(a)).toBe(a);
    expect(smaller.model(undefined)).toBeUndefined();
  });
});
