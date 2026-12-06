// Accès au backend : commandes WebSocket dreame_control/* et services.

import type { HassEntity, HomeAssistant } from "./ha-types";
import type { RawMap } from "./map/model";

export const DOMAIN = "dreame_control";

export interface DeviceInfo {
  entry_id: string;
  name: string;
  model: string | null;
  firmware: string | null;
  /** Entités par plateforme puis par clé (suffixe du unique_id). */
  entities: Record<string, Record<string, string>>;
}

export interface MapEvent {
  map: RawMap;
  names: Record<string, string>;
}

export const fetchDevices = (hass: HomeAssistant) =>
  hass.callWS<DeviceInfo[]>({ type: `${DOMAIN}/devices` });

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

export const editRooms = (hass: HomeAssistant, entryId: string, edit: RoomEdit) =>
  hass.callWS<void>({ type: `${DOMAIN}/rooms/edit`, entry_id: entryId, ...edit });

// --- Programmations ---------------------------------------------------------

export interface Schedule {
  id?: string;
  name: string;
  enabled: boolean;
  /** "HH:MM" */
  time: string;
  /** 0 = lundi … 6 = dimanche ; vide = une seule fois. */
  days: number[];
  mode: "all" | "rooms" | "zone";
  rooms: number[];
  zones: number[][];
  repeats: number;
  suction?: string | null;
  only_when_away: boolean;
}

export const listSchedules = (hass: HomeAssistant, entryId: string) =>
  hass.callWS<Schedule[]>({ type: `${DOMAIN}/schedules/list`, entry_id: entryId });

export const saveSchedule = (hass: HomeAssistant, entryId: string, schedule: Schedule) =>
  hass.callWS<Schedule>({ type: `${DOMAIN}/schedules/save`, entry_id: entryId, schedule });

export const deleteSchedule = (hass: HomeAssistant, entryId: string, scheduleId: string) =>
  hass.callWS<void>({ type: `${DOMAIN}/schedules/delete`, entry_id: entryId, schedule_id: scheduleId });

export const runSchedule = (hass: HomeAssistant, entryId: string, scheduleId: string) =>
  hass.callWS<void>({ type: `${DOMAIN}/schedules/run`, entry_id: entryId, schedule_id: scheduleId });

/** Message lisible d'une erreur WebSocket. */
export const errorText = (err: unknown): string =>
  (err as { message?: string })?.message ?? String(err);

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
