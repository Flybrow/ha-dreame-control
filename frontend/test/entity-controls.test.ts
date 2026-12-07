// Réglages : choix accessibles et menu déroulant honnête pour un état inconnu.

import { describe, expect, it } from "vitest";
import type { HassEntity, HomeAssistant } from "../src/ha-types";
import { renderEntityControl } from "../src/views/entity-controls";

/** Texte statique d'un gabarit Lit (sous-gabarits compris), sans rendu DOM. */
const markup = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(markup).join("");
  const t = value as { strings?: readonly string[]; values?: unknown[] } | null;
  if (t && t.strings && t.values) return t.strings.map((s, i) => s + (i < t.values!.length ? markup(t.values![i]) : "")).join("");
  return typeof value === "string" ? value : "";
};

const hass = {} as HomeAssistant;
const select = (state: string, options: string[]): HassEntity =>
  ({ entity_id: "select.robot_mode", state, attributes: { options } }) as unknown as HassEntity;

describe("renderEntityControl (select)", () => {
  it("choix en boutons : groupe nommé pour les lecteurs d'écran", () => {
    const html = markup(renderEntityControl(hass, select("a", ["a", "b"]), "Mode"));
    expect(html).toMatch(/class="segmented" role="group" aria-label=/);
  });

  it("menu déroulant : option vide désactivée si l'état est inconnu, absente sinon", () => {
    const options = ["a", "b", "c", "d", "e"];
    expect(markup(renderEntityControl(hass, select("unknown", options), "Mode"))).toContain('<option value="" disabled selected>');
    expect(markup(renderEntityControl(hass, select("c", options), "Mode"))).not.toContain('<option value="" disabled selected>');
  });
});
