// Progression du nettoyage : pièces prévues, pièce en cours, pièces terminées (signalées par
// le robot ou quittées après un séjour suffisant), surface restante ; rien hors nettoyage.

import { afterEach, describe, expect, it, vi } from "vitest";
import type { HassEntity } from "../src/ha-types";
import type { MapModel } from "../src/map/model";
import { ProgressTracker } from "../src/views/progress";

const vac = (state: string, cleaned_area?: number) => ({ entity_id: "vacuum.robot", state, attributes: { cleaned_area } }) as unknown as HassEntity;

/** Carte factice : pièce sous le robot = pièce dont l'abscisse (écran) est la plus proche. */
const model = (opts: { robotRoom?: number; active?: number[]; completed?: number[]; areas?: unknown[]; points?: unknown[]; empty?: boolean } = {}) =>
  ({
    empty: !!opts.empty,
    rooms: [
      { id: 1, name: "Salon", area: 20.4, x: 100 },
      { id: 2, name: "Cuisine", area: 10.2, x: 200 },
      { id: 3, name: "Chambre", area: 12, x: 300 },
      { id: 4, name: "Cachée", area: 50, x: 400, hidden: true },
    ],
    activeSegments: opts.active ?? [],
    activeAreas: opts.areas ?? [],
    activePoints: opts.points ?? [],
    completedSegments: opts.completed ?? [],
    robot: opts.robotRoom === undefined ? undefined : { x: opts.robotRoom * 100, y: 0 },
    toScreen: (x: number, y: number) => [x, y],
    roomAt: (sx: number) => (sx >= 100 && sx <= 400 ? sx / 100 : 0),
  }) as unknown as MapModel;

const states = (p: ReturnType<ProgressTracker["update"]>) => p!.rooms.map((r) => `${r.name}:${r.state}`);

afterEach(() => {
  vi.useRealTimers();
});

describe("progression du nettoyage", () => {
  it("hors nettoyage, sans carte ou carte vide : rien", () => {
    const t = new ProgressTracker();
    expect(t.update(model(), vac("docked"))).toBeUndefined();
    expect(t.update(undefined, vac("cleaning"))).toBeUndefined();
    expect(t.update(model({ empty: true }), vac("cleaning"))).toBeUndefined();
    expect(t.update(model(), undefined)).toBeUndefined();
  });

  it("nettoyage complet : toutes les pièces visibles prévues, surface arrondie et ratio", () => {
    const p = new ProgressTracker().update(model({ robotRoom: 1 }), vac("cleaning", 10.6));
    expect(states(p)).toEqual(["Salon:current", "Cuisine:todo", "Chambre:todo"]);
    expect(p!.total).toBe(43);
    expect(p!.cleaned).toBe(10.6);
    expect(p!.ratio).toBeCloseTo(10.6 / 43);
  });

  it("pièces choisies : seules celles-ci ; ratio plafonné à 1", () => {
    const p = new ProgressTracker().update(model({ active: [2, 3] }), vac("cleaning", 30));
    expect(states(p)).toEqual(["Cuisine:todo", "Chambre:todo"]);
    expect(p!.total).toBe(22);
    expect(p!.ratio).toBe(1);
  });

  it("zone ou point : ni pièces ni ratio (surface de la maison sans rapport)", () => {
    for (const m of [model({ areas: [[[0, 0]]] }), model({ points: [[0, 0]] })]) {
      const p = new ProgressTracker().update(m, vac("cleaning", 2));
      expect(p).toEqual({ rooms: [], total: 0, cleaned: 2, ratio: undefined });
    }
  });

  it("pièces signalées terminées par le robot : terminées, gardées ensuite", () => {
    const t = new ProgressTracker();
    expect(states(t.update(model({ robotRoom: 2, completed: [1] }), vac("cleaning")))).toEqual(["Salon:done", "Cuisine:current", "Chambre:todo"]);
    expect(states(t.update(model({ robotRoom: 3 }), vac("paused")))).toContain("Salon:done");
  });

  it("pièce quittée après au moins une minute : terminée ; simple passage : non", () => {
    vi.useFakeTimers();
    const t = new ProgressTracker();
    t.update(model({ robotRoom: 1 }), vac("cleaning"));
    vi.advanceTimersByTime(30_000);
    // Passage de 30 s dans le salon : pas terminé.
    expect(states(t.update(model({ robotRoom: 2 }), vac("cleaning")))).toEqual(["Salon:todo", "Cuisine:current", "Chambre:todo"]);
    vi.advanceTimersByTime(60_000);
    expect(states(t.update(model({ robotRoom: 3 }), vac("error")))).toEqual(["Salon:todo", "Cuisine:done", "Chambre:current"]);
  });

  it("fin du nettoyage : tout est oublié pour le suivant", () => {
    const t = new ProgressTracker();
    t.update(model({ completed: [1] }), vac("cleaning"));
    expect(t.update(model(), vac("returning"))).toBeUndefined();
    expect(states(t.update(model(), vac("cleaning")))).toEqual(["Salon:todo", "Cuisine:todo", "Chambre:todo"]);
  });

  it("robot hors des pièces : aucune en cours", () => {
    const p = new ProgressTracker().update(model({ robotRoom: 0 }), vac("cleaning"));
    expect(states(p)).toEqual(["Salon:todo", "Cuisine:todo", "Chambre:todo"]);
  });
});
