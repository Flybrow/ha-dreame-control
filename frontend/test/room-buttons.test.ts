// Pièces en boutons (Contrôle, Planning, outil Pièces) : sélection au clavier.

import { describe, expect, it } from "vitest";
import { renderRoomButtons } from "../src/views/widgets";

const rooms = [
  { id: 1, name: "Cuisine", x: 100, y: 200 },
  { id: 2, name: "Salon", x: 300, y: 400 },
  { id: 3, name: "Cachée", x: 0, y: 0, hidden: true },
];

describe("renderRoomButtons", () => {
  it("un bouton par pièce visible, état pressé, appui = même effet qu'un appui sur la carte", () => {
    const taps: unknown[] = [];
    const tpl = renderRoomButtons(rooms, new Set([2]), "Pièces", (d) => taps.push(d)) as { strings: readonly string[]; values: unknown[] };
    expect(tpl.strings.join("")).toContain('role="group"');
    const buttons = tpl.values[1] as Array<{ values: unknown[] }>;
    expect(buttons).toHaveLength(2);
    // values : classe, aria-pressed, clic, nom.
    expect(buttons.map((b) => b.values[1])).toEqual(["false", "true"]);
    expect(buttons.map((b) => b.values[3])).toEqual(["Cuisine", "Salon"]);
    (buttons[0].values[2] as () => void)();
    expect(taps).toEqual([{ room: 1, mm: [100, 200] }]);
  });

  it("aucune pièce visible : rien", () => {
    expect(renderRoomButtons([rooms[2]], new Set(), "Pièces", () => {})).toBe("");
  });
});
