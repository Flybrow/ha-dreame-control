// Traductions : les 6 langues ont les mêmes clés (imposé par le type Strings) ET
// les mêmes variables {x} — une variable oubliée affiche « {count} » à l'écran.

import { describe, expect, it, vi } from "vitest";
import { de } from "../src/i18n/de";
import { languageGate, languageReady, loadLanguage, localize } from "../src/i18n";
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

describe("langues à la demande", () => {
  const hassIn = (language: string) => ({ language, locale: { language } }) as unknown as Parameters<typeof localize>[0];

  it("anglais intégré ; autre langue : prête après chargement, textes de cette langue ensuite", async () => {
    expect(languageReady(hassIn("en"))).toBe(true);
    expect(languageReady(hassIn("xx"))).toBe(true);
    const deHass = hassIn("de-CH");
    expect(languageReady(deHass)).toBe(false);
    // Pas encore chargée : anglais en attendant (les points d'entrée attendent la langue).
    expect(localize(deHass, "close")).toBe(en.close);
    const host = { requestUpdate: vi.fn() };
    expect(languageGate(host, deHass)).toBe(false);
    await loadLanguage(deHass);
    await Promise.resolve();
    expect(host.requestUpdate).toHaveBeenCalledTimes(1);
    expect(languageReady(deHass)).toBe(true);
    expect(localize(deHass, "close")).toBe(de.close);
    expect(languageGate(host, deHass)).toBe(true);
  });

  it("un seul téléchargement même demandé plusieurs fois", async () => {
    const nlHass = hassIn("nl");
    const a = loadLanguage(nlHass);
    const b = loadLanguage(nlHass);
    expect(a).toBe(b);
    await a;
    expect(localize(nlHass, "close")).toBe(nl.close);
  });
});
