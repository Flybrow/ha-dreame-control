// Fenêtre d'un obstacle : rien qui vise la carte en direct quand l'obstacle vient d'un aperçu.

import { describe, expect, it } from "vitest";
import type { Obstacle } from "../src/map/model";
import { isOpenObstacle, obstacleView } from "../src/map/obstacle-rules";

const obstacle = (over: Partial<Obstacle> = {}): Obstacle => ({ key: "2", x: 100, y: 200, type: 129, hasPicture: true, ignoreStatus: 0, ...over });
const live = { preview: false, aiDetection: true, admin: true };

describe("obstacleView", () => {
  it("carte en direct : photo et « Ignorer » proposés", () => {
    expect(obstacleView(obstacle(), live)).toEqual({ photo: true, ignore: true, autoIgnored: false });
  });

  it("carte d'aperçu (historique, récupération) : ni photo de la carte en direct, ni action sur le robot", () => {
    expect(obstacleView(obstacle(), { ...live, preview: true })).toEqual({ photo: false, ignore: false, autoIgnored: false });
    expect(obstacleView(obstacle({ ignoreStatus: 2 }), { ...live, preview: true }).autoIgnored).toBe(false);
  });

  it("ignoré automatiquement : mention seulement ; masqué ou inconnu : rien", () => {
    expect(obstacleView(obstacle({ ignoreStatus: 2 }), live)).toMatchObject({ ignore: false, autoIgnored: true });
    expect(obstacleView(obstacle({ ignoreStatus: 4 }), live)).toMatchObject({ ignore: false, autoIgnored: false });
    expect(obstacleView(obstacle({ ignoreStatus: null }), live)).toMatchObject({ ignore: false, autoIgnored: false });
  });

  it("sans détection IA ou sans droits d'administrateur : pas d'action", () => {
    expect(obstacleView(obstacle(), { ...live, aiDetection: false }).ignore).toBe(false);
    expect(obstacleView(obstacle(), { ...live, admin: false }).ignore).toBe(false);
    expect(obstacleView(obstacle({ hasPicture: false }), live).photo).toBe(false);
  });
});

describe("isOpenObstacle", () => {
  it("réponse d'« Ignorer » : seulement pour la fenêtre de cet obstacle", () => {
    const a = obstacle({ key: "1" });
    const b = obstacle({ key: "2" });
    expect(isOpenObstacle(a, a)).toBe(true);
    // B ouvert pendant que A était envoyé : l'erreur de A ne s'affiche pas chez B.
    expect(isOpenObstacle(b, a)).toBe(false);
    expect(isOpenObstacle(undefined, a)).toBe(false);
  });
});
