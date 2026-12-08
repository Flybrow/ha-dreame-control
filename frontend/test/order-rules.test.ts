// Ordre de nettoyage : choix par touches, liste complète envoyée au robot.

import { describe, expect, it } from "vitest";
import { completeOrder, orderApplied, orderMap, togglePick } from "../src/views/order-rules";

const rooms = [
  { id: 1, order: 0 },
  { id: 2, order: 2 },
  { id: 3, order: 1 },
  { id: 4, order: 0, hidden: true },
];

describe("togglePick", () => {
  it("ajoute à la fin, retire une pièce déjà touchée (les suivantes remontent)", () => {
    expect(togglePick([], 2)).toEqual([2]);
    expect(togglePick([2, 1], 3)).toEqual([2, 1, 3]);
    expect(togglePick([2, 1, 3], 1)).toEqual([2, 3]);
  });
});

describe("completeOrder", () => {
  it("pièces touchées d'abord, puis les autres dans leur ordre actuel, sans rang à la fin par identifiant", () => {
    expect(completeOrder([1], rooms)).toEqual([1, 3, 2]);
    expect(completeOrder([2], [...rooms, { id: 6, order: 0 }])).toEqual([2, 3, 1, 6]);
  });

  it("toutes les pièces visibles, une seule fois ; pièce inconnue (autre étage) ou masquée ignorée", () => {
    // L'intégration exclut les pièces masquées de l'ordre (rang 0 à la relecture).
    expect(completeOrder([9, 4, 2], rooms)).toEqual([2, 3, 1]);
    expect(completeOrder([], rooms)).toEqual([3, 2, 1]);
  });
});

describe("orderMap / orderApplied", () => {
  it("rangs 1, 2, 3… dans l'ordre de la liste", () => {
    expect([...orderMap([3, 1, 2])]).toEqual([
      [3, 1],
      [1, 2],
      [2, 3],
    ]);
  });

  it("la carte reflète l'ordre quand chaque pièce de la liste a le bon rang", () => {
    expect(orderApplied([3, 2], rooms)).toBe(true);
    expect(orderApplied([2, 3], rooms)).toBe(false);
    expect(orderApplied([3, 2, 1], rooms)).toBe(false);
  });
});
