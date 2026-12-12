// @vitest-environment happy-dom
// Dessin SVG posé sur la carte : tapis (masqués, ronds), rampes, meubles, zones et murs (masqués
// pendant l'édition), seuils, image de fond, tracé du robot (surface nettoyée, fondu, fin du
// tracé reliée au robot animé).

import { render, svg } from "lit";
import { afterEach, describe, expect, it } from "vitest";
import type { MapModel } from "../../src/map/model";
import { mapPoint, renderBackground, renderBox, renderPathBody, renderPathTail, renderStaticOverlay } from "../../src/map/overlay-render";
import type { Palette } from "../../src/map/palette";

/** Carte factice : 1 case = 10 mm, origine de la carte décalée de (5, 5) cases. */
const model = (patch: Record<string, unknown> = {}) =>
  ({
    grid: 10,
    bounds: { x: 5, y: 5, w: 100, h: 100 },
    toScreen: (x: number, y: number) => [x / 10, y / 10],
    carpets: [],
    carpetHidden: [],
    carpetEllipses: [],
    ramps: [],
    furnitures: [],
    noGo: [],
    noMop: [],
    noMopHidden: [],
    activeAreas: [],
    virtualThresholds: [],
    passableThresholds: [],
    impassableThresholds: [],
    walls: [],
    path: [],
    ...patch,
  }) as unknown as MapModel;

const PAL = { cleaned: "#fff", cleanedOpacity: 0.45 } as Palette;

const draw = (tpl: unknown) => {
  const host = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  document.body.append(host);
  render(svg`${tpl}`, host);
  return host;
};
const attrs = (el: Element, ...names: string[]) => names.map((n) => el.getAttribute(n));
const square = (x0: number, y0: number, x1: number, y1: number) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

afterEach(() => {
  document.body.innerHTML = "";
});

describe("repère", () => {
  it("point en mm → cases de la carte, origine au coin de la carte affichée", () => {
    expect(mapPoint(model())(100, 250)).toBe("5,20");
  });
});

describe("éléments fixes de la carte", () => {
  it("tapis : polygone ; rond : ellipse inscrite ; masqué par le robot : absent", () => {
    const m = model({ carpets: [square(100, 100, 300, 200), square(400, 400, 800, 600), square(0, 0, 10, 10)], carpetEllipses: [false, true, false], carpetHidden: [false, false, true] });
    const host = draw(renderStaticOverlay(m, mapPoint(m), false));
    const polygons = host.querySelectorAll("polygon.carpet");
    expect(polygons).toHaveLength(1);
    expect(polygons[0].getAttribute("points")).toBe("5,5 25,5 25,15 5,15");
    const ellipse = host.querySelector("ellipse.carpet")!;
    expect(attrs(ellipse, "cx", "cy", "rx", "ry")).toEqual(["55", "45", "20", "10"]);
  });

  it("zones interdites, sans serpillière (masquées une à une), murs et seuils virtuels ; zones actives et rampes", () => {
    const m = model({
      noGo: [square(0, 0, 100, 100)],
      noMop: [square(0, 0, 100, 100), square(200, 200, 300, 300)],
      noMopHidden: [true, false],
      walls: [[0, 0, 500, 0]],
      virtualThresholds: [[0, 100, 200, 100]],
      passableThresholds: [[0, 200, 100, 200]],
      impassableThresholds: [[0, 300, 100, 300]],
      activeAreas: [square(0, 0, 50, 50)],
      ramps: [square(0, 0, 20, 20)],
    });
    const host = draw(renderStaticOverlay(m, mapPoint(m), false));
    expect(host.querySelectorAll("polygon.no-go")).toHaveLength(1);
    expect(host.querySelectorAll("polygon.no-mop")).toHaveLength(1);
    expect(host.querySelector("polygon.no-mop")!.getAttribute("points")).toBe("15,15 25,15 25,25 15,25");
    expect(attrs(host.querySelector("line.wall")!, "x1", "y1", "x2", "y2")).toEqual(["-5", "-5", "45", "-5"]);
    expect([...host.querySelectorAll("line")].map((l) => l.getAttribute("class"))).toEqual(["threshold", "threshold passable", "threshold impassable", "wall"]);
    expect(host.querySelectorAll("polygon.active")).toHaveLength(1);
    expect(host.querySelectorAll("polygon.ramp")).toHaveLength(1);
  });

  it("pendant l'édition (restrictions masquées) : zones, murs et seuils virtuels absents ; seuils du robot gardés", () => {
    const m = model({
      noGo: [square(0, 0, 100, 100)],
      noMop: [square(0, 0, 100, 100)],
      noMopHidden: [false],
      walls: [[0, 0, 500, 0]],
      virtualThresholds: [[0, 100, 200, 100]],
      passableThresholds: [[0, 200, 100, 200]],
    });
    const host = draw(renderStaticOverlay(m, mapPoint(m), true));
    expect(host.querySelector(".no-go, .no-mop, .wall")).toBeNull();
    expect([...host.querySelectorAll("line")].map((l) => l.getAttribute("class"))).toEqual(["threshold passable"]);
  });

  it("modèle sans tapis ni seuils virtuels (anciennes cartes) : pas d'erreur", () => {
    const m = model({ carpets: undefined, virtualThresholds: undefined });
    expect(draw(renderStaticOverlay(m, mapPoint(m), false)).children).toHaveLength(0);
  });

  it("meuble : rectangle centré, tourné (sens du robot → sens de l'écran)", () => {
    const m = model();
    const rect = draw(renderBox(m, mapPoint(m), { x: 200, y: 300, width: 100, height: 40, angle: 30 }, "cleaning-zone")).querySelector("rect")!;
    expect(rect.getAttribute("class")).toBe("cleaning-zone");
    expect(attrs(rect, "x", "y", "width", "height")).toEqual(["10", "23", "10", "4"]);
    expect(rect.getAttribute("transform")).toBe("rotate(-30 15 25)");
    expect(draw(renderBox(m, mapPoint(m), { x: 0, y: 0, width: 10, height: 10, angle: 0 })).querySelector("rect")!.getAttribute("class")).toBe("furniture");
  });

  it("image de fond : adresse de l'image, taille à l'échelle, opacité et rotation", () => {
    const m = model();
    const image = draw(renderBackground(m, { image_id: "abc", width: 200, height: 100, x: 500, y: 500, scale: 2, angle: 90, opacity: 0.4 })).querySelector("image")!;
    expect(image.getAttribute("href")).toBe("/api/image/serve/abc/original");
    expect(attrs(image, "x", "y", "width", "height", "opacity")).toEqual(["25", "35", "40", "20", "0.4"]);
    expect(image.getAttribute("transform")).toBe("rotate(-90 45 45)");
  });
});

describe("tracé du robot", () => {
  /** Ligne de `n` points espacés de 100 mm. */
  const line = (type: number, n: number, y = 0) => ({ type, points: Array.from({ length: n }, (_, i) => [i * 100, y]).flat() });

  it("surface nettoyée sous les trajets de nettoyage seulement ; trajets de déplacement en pointillés", () => {
    const m = model({ path: [line(1, 4), line(0, 3, 1000)] });
    const host = draw(renderPathBody(m, PAL, mapPoint(m), "red", Infinity));
    const cleaned = host.querySelector("g")!;
    expect(cleaned.getAttribute("opacity")).toBe("0.45");
    expect(cleaned.querySelectorAll("path")).toHaveLength(1);
    // Largeur nettoyée : 240 mm, en cases.
    expect(cleaned.querySelector("path")!.getAttribute("stroke-width")).toBe("24");
    const strokes = [...host.querySelectorAll(":scope > path")];
    expect(strokes.map((p) => p.getAttribute("stroke-dasharray"))).toEqual(["none", "4 3"]);
    // Lissage : courbes par les milieux des segments.
    expect(strokes[0].getAttribute("d")).toBe("M-5,-5 Q5,-5 10,-5 Q15,-5 20,-5 L25,-5");
    expect(strokes[1].getAttribute("d")).toBe("M-5,95 Q5,95 10,95 L15,95");
  });

  it("deux points : segment droit ; plus marqué vers la fin du tracé (fondu)", () => {
    const m = model({ path: [line(1, 40)] });
    const host = draw(renderPathBody(m, PAL, mapPoint(m), "red", Infinity));
    const opacities = [...host.querySelectorAll(":scope > path")].map((p) => Number(p.getAttribute("stroke-opacity")));
    expect(opacities.length).toBeGreaterThan(1);
    expect(opacities).toEqual([...opacities].sort((a, b) => a - b));
    expect(opacities[opacities.length - 1]).toBe(1);
    const short = model({ path: [line(1, 2)] });
    expect(draw(renderPathBody(short, PAL, mapPoint(short), "red", Infinity)).querySelector(":scope > path")!.getAttribute("d")).toBe("M-5,-5 L5,-5");
  });

  it("animation : seuls les `shown` premiers points, et la fin du tracé reliée au robot", () => {
    const m = model({ path: [line(1, 3), line(1, 3, 1000)] });
    const host = draw(renderPathBody(m, PAL, mapPoint(m), "red", 4));
    const d = [...host.querySelectorAll(":scope > path")].map((p) => p.getAttribute("d"));
    expect(d).toEqual(["M-5,-5 Q5,-5 10,-5 L15,-5"]);
    const tail = draw(renderPathTail(m, mapPoint(m), "blue", { x: 300, y: 1000 }, 4)).querySelector("line.tail")!;
    // Dernier point affiché : premier point de la seconde ligne (0, 1000).
    expect(attrs(tail, "x1", "y1", "x2", "y2", "stroke")).toEqual(["-5", "95", "25", "95", "blue"]);
  });

  it("aucun point affiché : pas de liaison au robot", () => {
    const m = model({ path: [line(1, 3)] });
    expect(draw(renderPathTail(m, mapPoint(m), "blue", { x: 0, y: 0 }, 0)).querySelector("line")).toBeNull();
    const empty = model();
    expect(draw(renderPathTail(empty, mapPoint(empty), "blue", { x: 0, y: 0 }, 10)).querySelector("line")).toBeNull();
  });
});
