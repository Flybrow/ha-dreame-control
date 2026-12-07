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
}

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
    }));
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
