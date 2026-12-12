// @vitest-environment happy-dom
// Calques canvas de la carte : redessinés seulement si quelque chose change ; canvas refusé
// (mémoire) : nouvel essai espacé, carte reconstruite plus petite, abandon, sélection
// retentée plus tard ; carte native : dessin effacé après son fondu ; mémoire rendue au départ.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const renderer = vi.hoisted(() => ({ map: vi.fn(() => true), selection: vi.fn(() => true) }));
vi.mock("../src/map/renderer", () => ({ renderMap: renderer.map, renderSelection: renderer.selection }));

import { CanvasLayers, type DrawRequest } from "../src/map/canvas-layers";
import { reduceCanvasBudget, resetCanvasBudget, type MapModel } from "../src/map/model";
import type { Palette } from "../src/map/palette";

const canvas = () => ({ width: 100, height: 100 }) as HTMLCanvasElement;
const model = (extra: Record<string, unknown> = {}) =>
  ({ layersKey: "k1", rotation: 0, scale: 1, rooms: [{ colorIndex: 0 }], bounds: { w: 10, h: 10 }, ...extra }) as unknown as MapModel;

const setup = () => {
  const host = { requestUpdate: vi.fn(), canvas: vi.fn(), nativeActive: vi.fn(() => false), tooLarge: vi.fn(), gaveUp: vi.fn() };
  const layers = new CanvasLayers(host);
  const req: DrawRequest = {
    canvas: canvas(),
    selectionCanvas: canvas(),
    model: model(),
    palette: {} as Palette,
    relief: 0,
    tilted: false,
    selected: new Set<number>(),
    fadeMs: 300,
  };
  host.canvas.mockReturnValue(req.canvas);
  return { host, layers, req };
};

beforeEach(() => {
  vi.useFakeTimers();
  resetCanvasBudget();
  renderer.map.mockReset().mockReturnValue(true);
  renderer.selection.mockReset().mockReturnValue(true);
});
afterEach(() => {
  vi.useRealTimers();
});

describe("CanvasLayers", () => {
  it("rien de changé : rien de redessiné ; sélection changée : son calque seul ; palette ou 3D : tout", () => {
    const { layers, req } = setup();
    layers.draw(req);
    layers.draw(req);
    expect(renderer.map).toHaveBeenCalledOnce();
    expect(renderer.selection).toHaveBeenCalledOnce();
    layers.draw({ ...req, selected: new Set([2]) });
    expect(renderer.map).toHaveBeenCalledOnce();
    expect(renderer.selection).toHaveBeenCalledTimes(2);
    layers.draw({ ...req, selected: new Set([2]), palette: {} as Palette });
    expect(renderer.map).toHaveBeenCalledTimes(2);
    layers.draw({ ...req, selected: new Set([2]), palette: req.palette, tilted: true });
    expect(renderer.map).toHaveBeenCalledTimes(3);
  });

  it("canvas vidé (largeur 1 ou moins) : redessiné même sans changement", () => {
    const { layers, req } = setup();
    layers.draw(req);
    req.canvas.width = 0;
    layers.draw(req);
    expect(renderer.map).toHaveBeenCalledTimes(2);
  });

  it("carte refusée, plus petite impossible mais budget réduit : nouvel essai après 1 s, pas avant", () => {
    const { host, layers, req } = setup();
    renderer.map.mockReturnValue(false);
    layers.draw(req);
    expect(host.tooLarge).not.toHaveBeenCalled();
    layers.draw(req);
    expect(renderer.map).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(1000);
    expect(host.requestUpdate).toHaveBeenCalledOnce();
    renderer.map.mockReturnValue(true);
    layers.draw(req);
    expect(renderer.map).toHaveBeenCalledTimes(2);
  });

  it("carte refusée, dessinable plus petite : la vue la reconstruit (map-too-large)", () => {
    const { host, layers, req } = setup();
    renderer.map.mockReturnValue(false);
    layers.draw({ ...req, model: model({ scale: 6, bounds: { w: 4000, h: 4000 } }) });
    expect(host.tooLarge).toHaveBeenCalledOnce();
  });

  it("budget au plancher : carte abandonnée (message), plus aucun essai pour elle", () => {
    const { host, layers, req } = setup();
    for (let i = 0; i < 40; i++) reduceCanvasBudget();
    renderer.map.mockReturnValue(false);
    layers.draw(req);
    expect(host.gaveUp).toHaveBeenCalledWith(req.model);
    layers.draw({ ...req, gaveUp: req.model, palette: {} as Palette });
    expect(renderer.map).toHaveBeenCalledOnce();
  });

  it("seul le calque de sélection refusé au plancher : vidé, retenté 30 s plus tard, carte gardée", () => {
    const { host, layers, req } = setup();
    for (let i = 0; i < 40; i++) reduceCanvasBudget();
    renderer.selection.mockReturnValue(false);
    layers.draw(req);
    expect(host.gaveUp).not.toHaveBeenCalled();
    expect(req.selectionCanvas!.width).toBe(0);
    layers.draw({ ...req, selected: new Set([1]) });
    expect(renderer.selection).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(30_000);
    expect(host.requestUpdate).toHaveBeenCalledOnce();
    renderer.selection.mockReturnValue(true);
    layers.draw({ ...req, selected: new Set([1]) });
    expect(renderer.selection).toHaveBeenCalledTimes(2);
  });

  it("carte native : plus de dessin, l'ancien effacé après son fondu ; revenu avant : gardé", () => {
    const { host, layers, req } = setup();
    layers.draw(req);
    host.nativeActive.mockReturnValue(true);
    layers.draw({ ...req, palette: {} as Palette });
    expect(renderer.map).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(349);
    expect(req.canvas.width).toBe(100);
    vi.advanceTimersByTime(1);
    expect(req.canvas.width).toBe(0);
    // Retour au dessin : refait (canvas vidé).
    host.nativeActive.mockReturnValue(false);
    layers.draw(req);
    expect(renderer.map).toHaveBeenCalledTimes(2);
    // Carte native puis retour pendant le fondu : le dessin reste là.
    req.canvas.width = 100;
    host.nativeActive.mockReturnValue(true);
    layers.draw(req);
    host.nativeActive.mockReturnValue(false);
    layers.draw(req);
    vi.advanceTimersByTime(1000);
    expect(req.canvas.width).toBe(100);
  });

  it("carte retirée de la page : canvas vidés, essais annulés, tout redessiné au retour", () => {
    const { host, layers, req } = setup();
    renderer.map.mockReturnValue(false);
    layers.draw(req);
    layers.release([req.canvas, req.selectionCanvas]);
    expect([req.canvas.width, req.canvas.height, req.selectionCanvas!.width]).toEqual([0, 0, 0]);
    vi.advanceTimersByTime(5000);
    expect(host.requestUpdate).not.toHaveBeenCalled();
    renderer.map.mockReturnValue(true);
    layers.draw(req);
    expect(renderer.map).toHaveBeenCalledTimes(2);
    expect(renderer.selection).toHaveBeenCalledTimes(2);
  });
});
