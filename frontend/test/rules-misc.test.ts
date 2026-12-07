// Petites règles d'interface : reprise d'une tâche, mention du fuseau horaire.

import { describe, expect, it } from "vitest";
import type { HassEntity, HomeAssistant } from "../src/ha-types";
import { serverTimeZoneHint } from "../src/views/format";
import { readFileSync } from "node:fs";
import { canResume, vacuumActions } from "../src/views/vacuum-actions";

const vac = (state: string, attributes: Record<string, unknown> = {}) => ({ entity_id: "vacuum.r", state, attributes }) as unknown as HassEntity;

describe("canResume", () => {
  it("en pause : reprend", () => expect(canResume(vac("paused"))).toBe(true));
  it("en erreur pendant une tâche : reprend", () => expect(canResume(vac("error", { started: true }))).toBe(true));
  it("en erreur sans tâche (à la base) : ne reprend pas, la sélection démarre", () => expect(canResume(vac("error", { started: false }))).toBe(false));
  it("au repos ou en nettoyage : rien à reprendre", () => {
    expect(canResume(vac("docked"))).toBe(false);
    expect(canResume(vac("cleaning", { started: true }))).toBe(false);
  });
});

describe("bouton principal « Reprendre »", () => {
  it("erreur à la base sans tâche : « Démarrer » (start lance un nettoyage complet, pas une reprise)", () => {
    expect(vacuumActions(vac("error", { started: false })).main.label).toBe("start");
  });
  it("pause ou erreur pendant une tâche : « Reprendre »", () => {
    expect(vacuumActions(vac("paused")).main.label).toBe("resume");
    expect(vacuumActions(vac("error", { started: true })).main.label).toBe("resume");
  });
  it("le bandeau d'erreur décide aussi avec canResume (pas l'état seul)", () => {
    // Composant Lit non rendu sous Node : on vérifie qu'il s'appuie sur la même règle.
    const src = readFileSync(new URL("../src/views/error-banner.ts", import.meta.url), "utf-8");
    expect(src).toMatch(/const resumable = !!vacuum && canResume\(/);
  });
});

describe("serverTimeZoneHint", () => {
  const hass = (zone?: string) => ({ config: { time_zone: zone } }) as unknown as HomeAssistant;
  it("fuseaux différents : nom du fuseau de HA", () => expect(serverTimeZoneHint(hass("Europe/Paris"), "America/New_York")).toBe("Europe/Paris"));
  it("même fuseau ou inconnu : rien", () => {
    expect(serverTimeZoneHint(hass("Europe/Paris"), "Europe/Paris")).toBeUndefined();
    expect(serverTimeZoneHint(hass(undefined), "Europe/Paris")).toBeUndefined();
  });
});
