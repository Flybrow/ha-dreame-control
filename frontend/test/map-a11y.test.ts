// Accessibilité de la carte : cibles tactiles des obstacles, rôle du panneau de la carte Lovelace.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

describe("accessibilité de la carte", () => {
  it("obstacles : cible tactile d'au moins 24 px autour du point (14 px)", () => {
    const src = read("map/map-view.styles.ts");
    const size = Number(src.match(/\.obstacle \{[^}]*?width: (\d+)px/)?.[1]);
    const border = Number(src.match(/\.obstacle \{[^}]*?border: (\d+)px/)?.[1]);
    const inset = Number(src.match(/\.obstacle::before \{[^}]*?inset: -(\d+)px/)?.[1]);
    // Boîte de bordure (bouton) : la cible va de la boîte de remplissage (taille − 2 bordures) ± l'écart.
    expect(size - 2 * border + 2 * inset).toBeGreaterThanOrEqual(24);
  });

  it("carte Lovelace : rôle tabpanel seulement avec la liste d'onglets des robots", () => {
    expect(read("card/card.ts")).toMatch(/role=\$\{selector \? "tabpanel" : nothing\}/);
  });
});
