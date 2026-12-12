// @vitest-environment happy-dom
// Mode Zone : zones créées en touchant un meuble, zone posée d'office, toucher une zone.

import { beforeAll, describe, expect, it } from "vitest";
import { MapModel, type RawMap } from "../../src/map/model";
import type { Shape } from "../../src/map/shapes";

/** Carte de 100 × 100 cases (5 m), un canapé du robot centré en (1000, 1000). */
const raw = {
  size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
  data: { "1": [0, 0, 100] },
  map_id: 1,
  segments: [],
  furnitures: [[1000, 1000, 2000, 800, 4, 0, 0, 1, 1, 1]],
} as unknown as RawMap;

/** Ce que le test utilise de la section (membres privés compris). */
interface Internals {
  model?: MapModel;
  localFloor?: object;
  mapView?: unknown;
  _zones: Shape[];
  _setMode(mode: string): void;
  _addZone(): void;
  onMapTap(detail: { room: number; mm: [number, number] }): void;
  onShapeTap(shape: Shape, mm: [number, number]): void;
  onShapeDelete(shape: Shape): void;
  _objects(): Array<{ object: { zone: number[] }; label: string }>;
  _toggleObjectZone(rect: number[]): void;
}

const section = () => {
  const el = document.createElement("dc-clean-section") as unknown as Internals;
  el.model = new MapModel(raw, {});
  el.mapView = { centerMm: () => [4000, 4000] };
  return el;
};
const sofa: [number, number] = [1000, 1000];
const around = [0, 600, 2000, 1400];

describe("mode Zone et meubles", () => {
  beforeAll(async () => {
    await import("../../src/views/clean-section");
  });

  it("la zone posée d'office est remplacée par celle du meuble touché", () => {
    const el = section();
    el._setMode("zone");
    expect(el._zones).toHaveLength(1);
    el.onMapTap({ room: 1, mm: sofa });
    expect(el._zones.map((z) => z.points)).toEqual([around]);
  });

  it("toucher la zone du meuble (posée dessus) la retire", () => {
    const el = section();
    el._setMode("zone");
    el.onMapTap({ room: 1, mm: sofa });
    el.onShapeTap(el._zones[0], sofa);
    expect(el._zones).toEqual([]);
  });

  it("zone ajoutée à la main : jamais remplacée, la zone du meuble s'ajoute", () => {
    const el = section();
    el._setMode("zone");
    el.onShapeDelete(el._zones[0]);
    el._addZone();
    el.onMapTap({ room: 1, mm: sofa });
    expect(el._zones).toHaveLength(2);
  });

  it("zone d'office simplement touchée (sans bouger) : reste « d'office »", () => {
    const el = section();
    el._setMode("zone");
    el.onShapeTap(el._zones[0], [4000, 4000]);
    el.onMapTap({ room: 1, mm: sofa });
    expect(el._zones.map((z) => z.points)).toEqual([around]);
  });

  it("meuble coché dans la liste : sa zone, comme en le touchant ; décoché : retirée", () => {
    const el = section();
    el._setMode("zone");
    const objects = el._objects();
    expect(objects).toHaveLength(1);
    expect(objects[0].object.zone).toEqual(around);
    el._toggleObjectZone(objects[0].object.zone);
    expect(el._zones.map((z) => z.points)).toEqual([around]);
    // Touché ensuite sur la carte : même zone, donc retirée (liste et carte restent d'accord).
    el.onMapTap({ room: 1, mm: sofa });
    expect(el._zones).toEqual([]);
  });

  it("meubles du même type dans la même pièce : numérotés", () => {
    const el = section();
    el.model = new MapModel({ ...raw, furnitures: [...raw.furnitures!, [3000, 3000, 2000, 800, 4, 0, 0, 1, 1, 2]] } as RawMap, {});
    const labels = el._objects().map((o) => o.label);
    expect(labels).toHaveLength(2);
    expect(labels[0]).not.toBe(labels[1]);
    expect(labels[0].replace(/ 1$/, "")).toBe(labels[1].replace(/ 2$/, ""));
  });

  it("zones de nettoyage nommées : en tête de liste sous leur nom, touchées comme un meuble", () => {
    const el = section();
    el.localFloor = { zones: [{ id: "a1b2c3", name: "Coin repas", x: 3000, y: 3000, width: 1000, height: 1000, angle: 0 }] };
    el._setMode("zone");
    expect(el._objects().map((o) => o.label)[0]).toBe("Coin repas");
    expect(el._objects()[0].object.zone).toEqual([2500, 2500, 3500, 3500]);
    el.onMapTap({ room: 1, mm: [3000, 3000] });
    expect(el._zones.map((z) => z.points)).toEqual([[2500, 2500, 3500, 3500]]);
  });
});
