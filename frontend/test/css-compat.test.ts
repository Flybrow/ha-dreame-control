// CSS récent ignoré par les anciens navigateurs (Safari < 16.2, anciennes WebView) :
// la page doit rester utilisable sans lui.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC = fileURLToPath(new URL("../src/", import.meta.url));
const read = (path: string) => readFileSync(join(SRC, path), "utf8");
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

/** Tous les fichiers de l'interface. */
const FILES = walk(SRC)
  .filter((f) => f.endsWith(".ts"))
  .map((f) => relative(SRC, f));

describe("compatibilité CSS", () => {
  it("color-mix : toujours précédé d'une valeur de repli pour la même propriété", () => {
    expect(FILES.length).toBeGreaterThan(30);
    const missing: string[] = [];
    for (const file of FILES) {
      const lines = read(file).split("\n");
      lines.forEach((line, i) => {
        const m = line.match(/^\s*([\w-]+):.*color-mix\(/);
        if (!m) return;
        const prev = lines[i - 1] ?? "";
        if (!new RegExp(`^\\s*${m[1]}:`).test(prev) || prev.includes("color-mix(")) missing.push(`${file}:${i + 1}`);
      });
    }
    expect(missing).toEqual([]);
  });

  it("console : disposition téléphone sans requête de conteneur (attribut narrow)", () => {
    const src = read("views/console-view.ts");
    expect(src).not.toMatch(/@container\b/);
    expect(src).toMatch(/toggleAttribute\("narrow"/);
    expect(src).toMatch(/:host\(\[narrow\]\) \.content\.with-map/);
  });
});
