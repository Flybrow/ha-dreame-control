// Lecture des couleurs du thème : formats récents (oklch, color()) sans sol noir ni opacité perdue.

import { describe, expect, it } from "vitest";
import { cssColorToRgba, parseCanvasColor } from "../src/map/palette";

/** Faux contexte : garde les couleurs non sRGB telles quelles (comme certains navigateurs). */
const fakeCtx = (pixel: number[]) => {
  let style = "#000000";
  return {
    get fillStyle() {
      return style;
    },
    set fillStyle(v: string) {
      style = v === "#000" ? "#000000" : v;
    },
    globalCompositeOperation: "source-over",
    save() {},
    restore() {},
    setTransform() {},
    fillRect() {},
    getImageData: () => ({ data: Uint8ClampedArray.from(pixel) }),
  } as unknown as CanvasRenderingContext2D;
};

describe("couleurs du thème", () => {
  it("parseCanvasColor : hexadécimal, rgb()/rgba() avec virgules ou espaces", () => {
    expect(parseCanvasColor("#03a9f4")).toEqual([3, 169, 244, 255]);
    expect(parseCanvasColor("rgba(10, 20, 30, 0.5)")).toEqual([10, 20, 30, 128]);
    expect(parseCanvasColor("rgb(10 20 30 / 50%)")).toEqual([10, 20, 30, 128]);
    expect(parseCanvasColor("oklch(0.7 0.1 200)")).toBeUndefined();
    expect(parseCanvasColor("color(display-p3 1 0 0)")).toBeUndefined();
  });

  it("cssColorToRgba : couleur non lue → pixel peint puis relu (opacité gardée)", () => {
    // Pixel prémultiplié relu pour une couleur à moitié transparente (100, 50, 0).
    expect(cssColorToRgba(fakeCtx([50, 25, 0, 128]), "oklch(0.7 0.1 50 / 0.5)")).toEqual([100, 50, 0, 128]);
    expect(cssColorToRgba(fakeCtx([0, 0, 0, 0]), "oklch(0.7 0.1 50 / 0)")).toEqual([0, 0, 0, 0]);
    expect(cssColorToRgba(fakeCtx([9, 9, 9, 9]), "#03a9f4")).toEqual([3, 169, 244, 255]);
  });
});
