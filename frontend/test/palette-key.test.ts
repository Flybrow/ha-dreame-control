// Palette de la carte relue quand le thème change, y compris les couleurs du profil.

import { describe, expect, it } from "vitest";
import { themePaletteKey } from "../src/map/palette";

describe("clé de thème de la palette", () => {
  it("change avec la couleur principale ou d'accent choisie dans le profil", () => {
    const themes = { darkMode: false, theme: "default" };
    const base = themePaletteKey(themes, { theme: "default", dark: false });
    expect(themePaletteKey(themes, { theme: "default", dark: false, primaryColor: "#e91e63" })).not.toBe(base);
    expect(themePaletteKey(themes, { theme: "default", dark: false, accentColor: "#ff9800" })).not.toBe(base);
    expect(themePaletteKey(themes, { theme: "default", dark: false })).toBe(base);
    expect(themePaletteKey({ ...themes, darkMode: true }, { theme: "default", dark: false })).not.toBe(base);
  });
});
