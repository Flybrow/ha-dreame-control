// Lecture de l'historique des nettoyages (capteur « cleaning_history » de l'intégration).

import type { DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";

export interface HistoryEntry {
  /** 1 = le plus récent (index attendu par dreame_control/map/history). */
  index: number;
  timestamp: number;
  duration: string;
  area: string;
  status: string;
  /** `undefined` : le modèle ne le signale pas (ni « terminé » ni « interrompu »). */
  completed: boolean | undefined;
  /** Motif d'interruption donné par le robot (certains modèles seulement). */
  reason?: string;
  /** Pièces que le robot n'a pas pu atteindre, avec le motif (clé : blocked_by_door…). */
  blocked?: Array<{ room: number; reason: string }>;
  /** Mode de nettoyage s'il n'est pas celui par défaut (clé : customized_cleaning, cleangenius…). */
  method?: string;
}

/** Texte de l'intégration (« Blocked by door ») en clé (« blocked_by_door »). */
const keyOf = (text: string): string => text.trim().toLowerCase().replace(/[\s-]+/g, "_");

/** Modes sans intérêt à afficher : celui par défaut et l'inconnu. */
const PLAIN_METHODS = new Set(["default_mode", "other"]);

const blockedOf = (value: unknown): Array<{ room: number; reason: string }> | undefined => {
  if (!value || typeof value !== "object") return undefined;
  const list = Object.entries(value as Record<string, unknown>)
    .map(([room, reason]) => ({ room: Number(room), reason: typeof reason === "string" ? keyOf(reason) : "" }))
    .filter((b) => Number.isInteger(b.room) && b.room > 0);
  return list.length ? list : undefined;
};

const methodOf = (value: unknown): string | undefined => {
  const key = typeof value === "string" ? keyOf(value) : "";
  return key && !PLAIN_METHODS.has(key) ? key : undefined;
};

const optional = <K extends string, V>(key: K, value: V | undefined): Partial<Record<K, V>> =>
  value === undefined ? {} : ({ [key]: value } as Record<K, V>);

export const historyEntries = (hass: HomeAssistant | undefined, device: DeviceInfo | undefined): HistoryEntry[] => {
  const id = device?.entities.sensor?.cleaning_history;
  const attrs = (id && hass?.states[id]?.attributes) || {};
  return Object.values(attrs)
    .filter((v): v is Record<string, unknown> => !!v && typeof v === "object" && "timestamp" in (v as object))
    .map((v, i) => ({
      index: i + 1,
      timestamp: Number(v.timestamp),
      duration: String(v.cleaning_time ?? ""),
      area: String(v.cleaned_area ?? ""),
      status: String(v.status ?? ""),
      completed: typeof v.completed === "boolean" ? v.completed : undefined,
      ...(typeof v.interrupt_reason === "string" && v.interrupt_reason ? { reason: v.interrupt_reason } : {}),
      ...optional("blocked", blockedOf(v.blocked_rooms)),
      ...optional("method", methodOf(v.cleanup_method)),
    }));
};

/** Nombre en tête d'un texte de l'intégration (« 40 min », « 39 m² ») ; 0 si illisible. */
const leadingNumber = (text: string): number => {
  const value = parseFloat(text);
  return Number.isFinite(value) ? value : 0;
};

export const minutesOf = (e: HistoryEntry): number => leadingNumber(e.duration);
export const areaOf = (e: HistoryEntry): number => leadingNumber(e.area);

/** Départ annulé tout de suite : ni durée ni surface, et pas terminé. */
export const isCancelled = (e: HistoryEntry): boolean => e.completed !== true && minutesOf(e) === 0 && areaOf(e) === 0;

export interface DayGroup {
  /** Jour (dans le fuseau de l'utilisateur), identique pour toutes ses entrées. */
  key: string;
  entries: HistoryEntry[];
}

/** Entrées regroupées par jour, dans l'ordre reçu (du plus récent au plus ancien). */
export const groupByDay = (entries: readonly HistoryEntry[], dayOf: (ts: number) => string): DayGroup[] => {
  const groups: DayGroup[] = [];
  for (const e of entries) {
    const key = dayOf(e.timestamp);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.entries.push(e);
    else groups.push({ key, entries: [e] });
  }
  return groups;
};

export interface Summary {
  count: number;
  minutes: number;
  area: number;
}

/** Nettoyages des `days` derniers jours (départs annulés exclus) : nombre, durée et surface totales. */
export const recentSummary = (entries: readonly HistoryEntry[], now: number, days = 7): Summary => {
  const since = now - days * 86400;
  const kept = entries.filter((e) => e.timestamp >= since && !isCancelled(e));
  return {
    count: kept.length,
    minutes: kept.reduce((sum, e) => sum + minutesOf(e), 0),
    area: Math.round(kept.reduce((sum, e) => sum + areaOf(e), 0)),
  };
};

/**
 * Statut d'un nettoyage non prévu par l'interface (« Follow wall cleaning ») : traduit comme
 * l'état du capteur de statut du robot (mêmes valeurs, traductions de l'intégration), sinon
 * `undefined` (l'appelant affiche alors la valeur brute).
 */
export const translatedStatus = (hass: HomeAssistant | undefined, device: DeviceInfo | undefined, raw: string): string | undefined => {
  const value = raw.toLowerCase().replace(/\s+/g, "_");
  const entity = device?.entities.sensor?.status;
  const obj = entity ? hass?.states[entity] : undefined;
  const text = obj ? hass?.formatEntityState?.(obj, value) : undefined;
  return text && text !== value ? text : undefined;
};
