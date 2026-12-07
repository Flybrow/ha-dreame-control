// Petites règles d'interface : reprise d'une tâche, mention du fuseau horaire.

import { describe, expect, it } from "vitest";
import type { HassEntity, HomeAssistant } from "../src/ha-types";
import { serverTimeZoneHint } from "../src/views/format";
import { canResume } from "../src/views/vacuum-actions";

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

describe("serverTimeZoneHint", () => {
  const hass = (zone?: string) => ({ config: { time_zone: zone } }) as unknown as HomeAssistant;
  it("fuseaux différents : nom du fuseau de HA", () => expect(serverTimeZoneHint(hass("Europe/Paris"), "America/New_York")).toBe("Europe/Paris"));
  it("même fuseau ou inconnu : rien", () => {
    expect(serverTimeZoneHint(hass("Europe/Paris"), "Europe/Paris")).toBeUndefined();
    expect(serverTimeZoneHint(hass(undefined), "Europe/Paris")).toBeUndefined();
  });
});
