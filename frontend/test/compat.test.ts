// Compatibilité navigateurs : l'appli Home Assistant tourne aussi dans de vieilles WebView
// (iOS < 16.4). Une seule expression non comprise fait planter tout le bundle.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith(".ts") ? [path] : [];
  });

describe("compatibilité", () => {
  it("aucune expression régulière avec « lookbehind » (Safari < 16.4)", () => {
    const offenders = files(join(__dirname, "../src")).filter((p) => /\(\?<[=!]/.test(readFileSync(p, "utf8")));
    expect(offenders).toEqual([]);
  });
});
