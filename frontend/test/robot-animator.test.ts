// Animation du robot entre deux positions reçues : interpolation, plus court chemin pour la
// rotation, saut non animé, même cible ignorée, retour dans la page, trajet affiché.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MapModel, Pose } from "../src/map/model";
import { RobotAnimator } from "../src/map/robot-animator";

let now = 0;
let frames: Array<() => void> = [];
const model = (robot: Pose | null, pathPoints = 0) => ({ robot, path: [{ points: new Array(pathPoints * 2).fill(0) }] }) as unknown as MapModel;
/** Image suivante, à l'heure `at` (ms). */
const frame = (at: number) => {
  now = at;
  const pending = frames;
  frames = [];
  for (const f of pending) f();
};

beforeEach(() => {
  now = 1000;
  frames = [];
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => (frames.push(f), frames.length));
  vi.stubGlobal("cancelAnimationFrame", () => (frames = []));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("RobotAnimator", () => {
  it("première position (ou autre carte) : posé, pas animé", () => {
    const anim = new RobotAnimator(vi.fn(), vi.fn());
    anim.update(model({ x: 0, y: 0, angle: 0 }));
    expect(anim.pose).toEqual({ x: 0, y: 0, angle: 0 });
    expect(anim.animating).toBe(false);
    anim.update(model({ x: 500, y: 0, angle: 0 }));
    expect(anim.pose).toEqual({ x: 500, y: 0, angle: 0 });
    expect(frames).toHaveLength(0);
  });

  it("nouvelle position du même étage : glisse jusqu'à elle, trajet arrêté au robot puis complet", () => {
    const onFrame = vi.fn();
    const done = vi.fn();
    const anim = new RobotAnimator(onFrame, done);
    const prev = model({ x: 0, y: 0, angle: 0 }, 7);
    anim.update(prev);
    anim.update(model({ x: 1000, y: 0, angle: 90 }), prev);
    expect(anim.animating).toBe(true);
    // Trajet affiché : les points de l'image précédente.
    expect(anim.pathShown).toBe(7);
    // Durée par défaut : 2,5 s ; à mi-parcours, le robot est à mi-chemin.
    frame(1000 + 1250);
    expect(anim.pose).toEqual({ x: 500, y: 0, angle: 45 });
    expect(onFrame).toHaveBeenCalledOnce();
    frame(1000 + 2500);
    expect(anim.pose).toEqual({ x: 1000, y: 0, angle: 90 });
    expect(anim.animating).toBe(false);
    expect(anim.pathShown).toBe(Infinity);
    expect(done).toHaveBeenCalledOnce();
    expect(frames).toHaveLength(0);
  });

  it("rotation par le plus court chemin (350° → 10° : +20°, pas -340°)", () => {
    const anim = new RobotAnimator(vi.fn(), vi.fn());
    const prev = model({ x: 0, y: 0, angle: 350 });
    anim.update(prev);
    anim.update(model({ x: 100, y: 0, angle: 10 }), prev);
    frame(1000 + 5000);
    expect(anim.pose!.angle).toBe(370);
  });

  it("saut (relocalisation, plus de 3 m) : posé sans glisser", () => {
    const anim = new RobotAnimator(vi.fn(), vi.fn());
    const prev = model({ x: 0, y: 0, angle: 0 });
    anim.update(prev);
    anim.update(model({ x: 3500, y: 0, angle: 0 }), prev);
    expect(anim.pose).toEqual({ x: 3500, y: 0, angle: 0 });
    expect(anim.animating).toBe(false);
  });

  it("même cible reçue de nouveau : l'animation en cours n'est pas relancée", () => {
    const anim = new RobotAnimator(vi.fn(), vi.fn());
    const prev = model({ x: 0, y: 0, angle: 0 });
    anim.update(prev);
    anim.update(model({ x: 1000, y: 0, angle: 0 }), prev);
    frame(1500);
    const pose = anim.pose;
    anim.update(model({ x: 1000, y: 0, angle: 0 }), prev);
    expect(anim.pose).toBe(pose);
    expect(frames).toHaveLength(1);
  });

  it("carte retirée puis remise dans la page pendant l'animation : robot posé à sa cible", () => {
    const anim = new RobotAnimator(vi.fn(), vi.fn());
    const prev = model({ x: 0, y: 0, angle: 0 }, 3);
    anim.update(prev);
    anim.update(model({ x: 1000, y: 0, angle: 0 }), prev);
    anim.stop();
    expect(frames).toHaveLength(0);
    anim.resume();
    expect(anim.pose).toEqual({ x: 1000, y: 0, angle: 0 });
    expect(anim.animating).toBe(false);
    expect(anim.pathShown).toBe(Infinity);
  });

  it("durée suivant le rythme mesuré des positions (bornée entre 0,8 et 6 s)", () => {
    const anim = new RobotAnimator(vi.fn(), vi.fn());
    let prev = model({ x: 0, y: 0, angle: 0 });
    anim.update(prev);
    // Positions toutes les 100 ms : la durée descend vers le plancher de 0,8 s.
    for (let i = 1; i <= 20; i++) {
      now = 1000 + i * 100;
      const next = model({ x: i * 10, y: 0, angle: 0 });
      anim.update(next, prev);
      prev = next;
    }
    const start = now;
    frame(start + 799);
    expect(anim.animating).toBe(true);
    frame(start + 800);
    expect(anim.animating).toBe(false);
  });
});
