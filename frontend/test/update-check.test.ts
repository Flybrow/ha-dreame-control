// Annonce d'une nouvelle version de l'interface.

import { describe, expect, it } from "vitest";
import { compareTag } from "../src/update-check";

describe("compareTag", () => {
  it("empreinte différente de celle du chargement : mise à jour annoncée", () => {
    expect(compareTag('"a"', '"b"')).toEqual({ loaded: '"a"', update: true });
    expect(compareTag('"a"', '"a"')).toEqual({ loaded: '"a"', update: false });
  });

  it("première lecture ratée (HA en redémarrage) : la suivante sert de référence, sans annonce", () => {
    const first = compareTag(null, '"a"');
    expect(first).toEqual({ loaded: '"a"', update: false });
    // Ensuite une vraie mise à jour est bien annoncée.
    expect(compareTag(first.loaded, '"b"').update).toBe(true);
  });

  it("serveur sans empreinte : rien", () => {
    expect(compareTag('"a"', null)).toEqual({ loaded: '"a"', update: false });
  });
});
