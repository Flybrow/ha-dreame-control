// Focus à travers les shadow DOM : sans cela, il est « rendu » à l'hôte home-assistant.

import { describe, expect, it } from "vitest";
import { deepActiveElement } from "../src/focus";

const el = (name: string, shadowActive?: unknown) => ({ name, focus: () => undefined, shadowRoot: shadowActive ? { activeElement: shadowActive } : null });

describe("deepActiveElement", () => {
  it("descend jusqu'à l'élément focalisé au fond des shadow DOM", () => {
    const button = el("bouton de la tuile");
    const card = el("tuile", button);
    const host = el("home-assistant", card);
    expect(deepActiveElement({ activeElement: host } as unknown as Document)).toBe(button);
  });

  it("rien de focalisable : undefined", () => {
    expect(deepActiveElement({ activeElement: null } as unknown as Document)).toBeUndefined();
  });
});
