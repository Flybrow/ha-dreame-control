// Accès au backend : commandes WebSocket dreame_control/* et services.

import type { HassEntity, HomeAssistant } from "./ha-types";
import { localize, type StringKey } from "./i18n";
import type { RawMap } from "./map/model";

export const DOMAIN = "dreame_control";

export interface DeviceInfo {
  entry_id: string;
  name: string;
  model: string | null;
  firmware: string | null;
  /** Entités par plateforme puis par clé (suffixe du unique_id). */
  entities: Record<string, Record<string, string>>;
  /** Appareils HA du robot (Dreame Control et Dreame Vacuum) : automatisations liées. */
  device_ids?: string[];
  /** Fonctions gérées par le robot (floor_material, segment_visibility, wifi_map…). */
  capabilities?: Record<string, boolean>;
}

export interface MapEvent {
  map: RawMap;
  names: Record<string, string>;
}

export const fetchDevices = (hass: HomeAssistant) =>
  hass.callWS<DeviceInfo[]>({ type: `${DOMAIN}/devices` });

/**
 * Liste des robots. Si Home Assistant ne répond pas encore (démarrage), nouvel
 * essai toutes les 10 s tant que `alive()` ; `undefined` si on abandonne.
 */
export const loadDevices = async (hass: HomeAssistant, alive: () => boolean): Promise<DeviceInfo[] | undefined> => {
  for (;;) {
    try {
      return await fetchDevices(hass);
    } catch {
      await new Promise((r) => setTimeout(r, 10_000));
      if (!alive()) return undefined;
    }
  }
};

/** Événement envoyé quand les entités d'un robot ont changé (ex. après la bascule). */
export const DEVICES_CHANGED = "dc-devices-changed";

/**
 * Liste des robots périmée : l'aspirateur connu n'existe plus dans HA
 * (entités renommées ailleurs). Il faut la recharger.
 */
export const devicesStale = (hass: HomeAssistant, devices: DeviceInfo[]) =>
  devices.some((d) => {
    const id = vacuumEntityOf(d);
    return !id || !hass.states[id];
  });

/** Robot choisi dans la configuration (le premier si aucun) ; `undefined` s'il n'existe plus. */
export const pickDevice = (devices: DeviceInfo[], entryId?: string) =>
  entryId ? devices.find((d) => d.entry_id === entryId) : devices[0];

export const subscribeMap = (
  hass: HomeAssistant,
  entryId: string,
  mapIndex: number,
  callback: (event: MapEvent) => void,
) =>
  hass.connection.subscribeMessage<MapEvent>(callback, {
    type: `${DOMAIN}/map/subscribe`,
    entry_id: entryId,
    map_index: mapIndex,
  });

/** Carte d'un nettoyage passé (1 = le plus récent). */
export const fetchHistoryMap = (hass: HomeAssistant, entryId: string, index: number) =>
  hass.callWS<MapEvent>({ type: `${DOMAIN}/map/history`, entry_id: entryId, index });

/** Entité d'une plateforme par clé, sinon la première trouvée si `fallback`. */
export const entityOf = (
  device: DeviceInfo,
  platform: string,
  key?: string,
  fallback = false,
): string | undefined => {
  const list = device.entities[platform];
  if (!list) return undefined;
  if (key && list[key]) return list[key];
  return fallback ? Object.values(list)[0] : undefined;
};

export const vacuumEntityOf = (device: DeviceInfo) => entityOf(device, "vacuum", undefined, true);

/** Noms des pièces traduits par l'intégration (attribut « rooms » de l'aspirateur). */
export const roomNamesOf = (vacuum?: HassEntity): Record<string, string> => {
  const rooms = vacuum?.attributes.rooms as Record<string, Array<{ id: number; name: string }>> | undefined;
  const names: Record<string, string> = {};
  for (const list of Object.values(rooms ?? {})) for (const r of list) names[String(r.id)] = r.name;
  return names;
};

export const callVacuum = (hass: HomeAssistant, service: string, entityId: string) =>
  hass.callService("vacuum", service, { entity_id: entityId });

export const callDreame = (
  hass: HomeAssistant,
  service: string,
  entityId: string,
  data: Record<string, unknown> = {},
) => hass.callService(DOMAIN, service, { entity_id: entityId, ...data });

// --- Éditeur de carte -------------------------------------------------------

export interface Restrictions {
  walls: number[][];
  zones: number[][];
  no_mops: number[][];
}

export interface Snapshot {
  id: string;
  ts: number;
  map_id: number | null;
  reason: "edit" | "restore";
  data: Restrictions;
}

export const saveRestrictions = (hass: HomeAssistant, entryId: string, data: Restrictions) =>
  hass.callWS<void>({ type: `${DOMAIN}/restrictions/save`, entry_id: entryId, ...data });

export const listHistory = (hass: HomeAssistant, entryId: string) =>
  hass.callWS<Snapshot[]>({ type: `${DOMAIN}/history/list`, entry_id: entryId });

export const restoreSnapshot = (hass: HomeAssistant, entryId: string, snapshotId: string) =>
  hass.callWS<void>({ type: `${DOMAIN}/history/restore`, entry_id: entryId, snapshot_id: snapshotId });

export type RoomEdit =
  | { op: "merge"; segments: number[] }
  | { op: "split"; segment: number; line: number[] }
  | { op: "rename"; segment: number; name: string };

/** @param skipBackup continuer sans la sauvegarde de carte du robot (après confirmation). */
export const editRooms = (hass: HomeAssistant, entryId: string, edit: RoomEdit, skipBackup = false) =>
  hass.callWS<void>({ type: `${DOMAIN}/rooms/edit`, entry_id: entryId, ...edit, ...(skipBackup ? { skip_backup: true } : {}) });

/** Message lisible d'une erreur WebSocket. */
// Refus connus du backend (robot_ops) : message traduit quand hass est fourni.
const ERROR_KEYS: Record<string, StringKey> = { offline: "error_offline", busy: "error_busy", refused: "error_refused" };

export const errorText = (err: unknown, hass?: HomeAssistant): string => {
  const key = ERROR_KEYS[(err as { code?: string })?.code ?? ""];
  if (key && hass) return localize(hass, key);
  return (err as { message?: string })?.message ?? String(err);
};

// --- Gestion des cartes -------------------------------------------------------

export interface RecoveryInfo {
  index: number;
  ts: number | null;
  type: "edited" | "original" | "unknown";
}

export interface RobotMap {
  map_id: number;
  map_index: number;
  custom_name: string | null;
  selected: boolean;
  recovery: RecoveryInfo[];
}

export interface MapsInfo {
  maps: RobotMap[];
  multi_map: boolean;
  can_recover: boolean;
  running: boolean;
}

export const listMaps = (hass: HomeAssistant, entryId: string) =>
  hass.callWS<MapsInfo>({ type: `${DOMAIN}/maps/list`, entry_id: entryId });

export const fetchRecoveryMap = (hass: HomeAssistant, entryId: string, mapId: number, index: number) =>
  hass.callWS<MapEvent>({ type: `${DOMAIN}/map/recovery`, entry_id: entryId, map_id: mapId, index });

export type MapAction =
  | { op: "restore"; map_id: number; index: number }
  | { op: "rename"; map_id: number; name: string }
  | { op: "delete"; map_id: number }
  | { op: "select"; map_id: number }
  | { op: "fast_mapping" };

export const mapAction = (hass: HomeAssistant, entryId: string, action: MapAction) =>
  hass.callWS<void>({ type: `${DOMAIN}/maps/action`, entry_id: entryId, ...action });
