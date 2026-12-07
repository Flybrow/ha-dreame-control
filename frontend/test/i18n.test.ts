// Traductions : les 6 langues ont les mêmes clés (imposé par le type Strings) ET
// les mêmes variables {x} — une variable oubliée affiche « {count} » à l'écran.

import { describe, expect, it } from "vitest";
import { de } from "../src/i18n/de";
import { en } from "../src/i18n/en";
import { es } from "../src/i18n/es";
import { fr } from "../src/i18n/fr";
import { it as itLang } from "../src/i18n/it";
import { nl } from "../src/i18n/nl";

const langs: Record<string, Record<string, string>> = { en, fr, de, es, it: itLang, nl };
const vars = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("traductions", () => {
  it("mêmes clés partout", () => {
    const keys = Object.keys(en).sort();
    for (const [name, strings] of Object.entries(langs)) expect(Object.keys(strings).sort(), name).toEqual(keys);
  });

  it("mêmes variables {x} que l'anglais", () => {
    const problems: string[] = [];
    for (const [key, text] of Object.entries(en)) {
      for (const [name, strings] of Object.entries(langs)) {
        if (JSON.stringify(vars(strings[key] ?? "")) !== JSON.stringify(vars(text))) problems.push(`${name}.${key}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("aucune chaîne vide", () => {
    const empty = Object.entries(langs).flatMap(([name, s]) => Object.entries(s).filter(([, v]) => !v.trim()).map(([k]) => `${name}.${k}`));
    expect(empty).toEqual([]);
  });
});
