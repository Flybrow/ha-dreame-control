// Compatibilité navigateurs : l'appli Home Assistant tourne aussi dans de vieilles WebView
// (iOS < 16.4). Une seule expression non comprise fait planter tout le bundle : le code
// source ET le bundle publié (dépendances comprises) sont contrôlés.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith(".ts") ? [path] : [];
  });

const BUNDLE = join(__dirname, "../../custom_components/dreame_control/control/www/dreame-control.js");

// Syntaxe ou API absente des Safari / WebView iOS encore utilisés par l'appli HA.
const FORBIDDEN: [string, RegExp][] = [
  ["expression régulière avec « lookbehind » (Safari < 16.4)", /\(\?<[=!]/],
  ["bloc « static { } » de classe (Safari < 16.4)", /\bstatic\s*\{/],
  ["Array.prototype.at (Safari < 15.4)", /\.at\(/],
  ["structuredClone (Safari < 15.4)", /\bstructuredClone\b/],
  ["findLast / findLastIndex (Safari < 15.4)", /\bfindLast(Index)?\b/],
  ["Object.hasOwn (Safari < 15.4)", /\bObject\.hasOwn\(/],
];

const offenders = (sources: [string, string][]) =>
  FORBIDDEN.flatMap(([what, re]) => sources.filter(([, text]) => re.test(text)).map(([path]) => `${what} : ${path}`));

describe("compatibilité", () => {
  it("le code source n'utilise aucune syntaxe ou API trop récente", () => {
    expect(offenders(files(join(__dirname, "../src")).map((p) => [p, readFileSync(p, "utf8")]))).toEqual([]);
  });

  it("le bundle publié (dépendances comprises) non plus", () => {
    expect(offenders([[BUNDLE, readFileSync(BUNDLE, "utf8")]])).toEqual([]);
  });

  it("les motifs détectent bien ce qu'ils visent", () => {
    const samples = ["/(?<=a)b/", "class A{static{}}", "x.at(-1)", "structuredClone(o)", "a.findLast(f)", "Object.hasOwn(o,k)"];
    expect(samples.map((s) => offenders([["s", s]]).length)).toEqual(samples.map(() => 1));
  });
});
