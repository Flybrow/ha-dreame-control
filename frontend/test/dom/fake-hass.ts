// Faux Home Assistant pour monter un élément dans un DOM de test (happy-dom) : états, services
// et commandes WebSocket espionnés, connexion factice (abonnements jamais alimentés).

import { vi } from "vitest";
import type { DeviceInfo } from "../../src/api";
import type { HassEntity, HomeAssistant } from "../../src/ha-types";
import { localize, type StringKey } from "../../src/i18n";

/** Langue des tests d'interface (textes attendus en français). */
export const FR = { language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant;

/** Texte traduit attendu (français). */
export const fr = (key: StringKey, vars?: Record<string, string | number>) => localize(FR, key, vars);

export const entity = (entity_id: string, state: string, attributes: Record<string, unknown> = {}): HassEntity =>
  ({ entity_id, state, attributes, last_changed: "", last_updated: "" }) as HassEntity;

type WsHandler = (msg: Record<string, unknown>) => unknown;

export interface FakeHassOptions {
  states?: HassEntity[];
  admin?: boolean;
  /** Réponses aux commandes WebSocket, par type (fonction ou valeur) ; absentes : null. */
  ws?: Record<string, unknown>;
  callService?: (...args: unknown[]) => Promise<unknown>;
  callApi?: (method: string, path: string, data?: Record<string, unknown>) => Promise<unknown>;
}

export const fakeHass = (opts: FakeHassOptions = {}) => {
  const callService = vi.fn(opts.callService ?? (async (..._args: unknown[]) => undefined));
  const callWS = vi.fn(async (msg: Record<string, unknown>) => {
    const answer = opts.ws?.[msg.type as string];
    return typeof answer === "function" ? (answer as WsHandler)(msg) : (answer ?? null);
  });
  const callApi = vi.fn(opts.callApi ?? (async (_method: string, _path: string, _data?: Record<string, unknown>): Promise<unknown> => null));
  const subscribeMessage = vi.fn(async (_callback: (msg: unknown) => void, _msg: Record<string, unknown>) => async () => undefined);
  const hass = {
    ...FR,
    user: { is_admin: opts.admin ?? true },
    states: Object.fromEntries((opts.states ?? []).map((s) => [s.entity_id, s])),
    callService,
    callWS,
    callApi,
    connection: { subscribeMessage, addEventListener: () => undefined, removeEventListener: () => undefined },
  } as unknown as HomeAssistant;
  return { hass, callService, callWS, callApi, subscribeMessage };
};

export const fakeDevice = (entities: Record<string, Record<string, string>>, extra: Partial<DeviceInfo> = {}): DeviceInfo =>
  ({ entry_id: "e1", name: "Robot", model: null, firmware: null, entities, ...extra }) as DeviceInfo;

/** Boutons de l'ombre d'un élément. */
export const buttonsOf = (root: ParentNode) => [...root.querySelectorAll<HTMLButtonElement>("button")];

/** Bouton par son texte (espaces ignorés en bordure). */
export const buttonText = (root: ParentNode, text: string) => buttonsOf(root).find((b) => b.textContent!.trim() === text);
