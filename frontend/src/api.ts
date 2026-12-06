// Accès au backend : commandes WebSocket dreame_control/* et services.

import type { HomeAssistant } from "./ha-types";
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

export const callVacuum = (hass: HomeAssistant, service: string, entityId: string) =>
  hass.callService("vacuum", service, { entity_id: entityId });

export const callDreame = (
  hass: HomeAssistant,
  service: string,
  entityId: string,
  data: Record<string, unknown> = {},
) => hass.callService(DOMAIN, service, { entity_id: entityId, ...data });
