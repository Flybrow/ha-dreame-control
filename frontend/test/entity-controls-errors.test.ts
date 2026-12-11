// Réglages : une action refusée par Home Assistant (qui l'affiche déjà) ne laisse pas de
// rejet non géré dans la console. Gestionnaires appelés directement : un DOM de test attache
// parfois lui-même un gestionnaire aux promesses renvoyées par les écouteurs (pas un navigateur).

import { describe, expect, it, vi } from "vitest";
import type { HassEntity, HomeAssistant } from "../src/ha-types";
import { renderEntityControl } from "../src/views/entity-controls";

const entity = (entity_id: string, state: string, attributes: Record<string, unknown> = {}) =>
  ({ entity_id, state, attributes }) as unknown as HassEntity;

/** Gestionnaires d'événement d'un gabarit Lit (sous-gabarits compris), dans l'ordre. */
const handlers = (value: unknown): Array<() => unknown> => {
  if (typeof value === "function") return [value as () => unknown];
  if (Array.isArray(value)) return value.flatMap(handlers);
  const t = value as { values?: unknown[] } | null;
  return t && Array.isArray(t.values) ? t.values.flatMap(handlers) : [];
};

describe("action refusée", () => {
  it.each([
    ["bascule", entity("switch.robot_dnd", "off")],
    ["choix en boutons", entity("select.robot_mode", "a", { options: ["a", "b"] })],
    ["bouton", entity("button.robot_reset", "unknown")],
  ])("%s : pas de rejet non géré", (_name, obj) => {
    // Réponse de HA espionnée : un gestionnaire d'erreur doit lui être attaché.
    const reply = { then: vi.fn(), catch: vi.fn() };
    const callService = vi.fn(() => reply);
    const hass = { callService } as unknown as HomeAssistant;
    const [onClick] = handlers(renderEntityControl(hass, obj, "Réglage"));
    onClick();
    expect(callService).toHaveBeenCalledTimes(1);
    expect(reply.catch.mock.calls.length + reply.then.mock.calls.filter((c) => typeof c[1] === "function").length).toBe(1);
  });
});
