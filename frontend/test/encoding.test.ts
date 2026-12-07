// Accents abîmés par un aller-retour d'encodage (UTF-8 relu comme Windows-1252 : « Ã© » pour « é ») : (encodage-ok)
// les commentaires CSS finissent dans le bundle publié, les chaînes à l'écran.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

describe("encodage des sources", () => {
  it("aucun accent abîmé (Ã, Â suivis d'un caractère Latin-1) dans l'interface ni ses tests", () => {
    const files = [...walk(join(ROOT, "src")), ...walk(join(ROOT, "test"))].filter((f) => f.endsWith(".ts"));
    expect(files.length).toBeGreaterThan(60);
    const broken: string[] = [];
    for (const file of files) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/[ÃÂ][\u0080-ÿ‐-›€ŒœŠšŸŽžƒˆ˜]/.test(line) && !line.includes("encodage-ok"))
            broken.push(`${relative(ROOT, file)}:${i + 1}`);
        });
    }
    expect(broken).toEqual([]);
  });
});
