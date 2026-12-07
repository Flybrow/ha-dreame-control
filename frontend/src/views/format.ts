// Mise en forme commune : dates dans le fuseau choisi dans le profil HA,
// durées selon l'unité réelle du capteur, seuil d'usure des consommables.

import type { HassEntity, HomeAssistant } from "../ha-types";

/** Fuseau d'affichage : celui du serveur si le profil HA le demande, sinon celui du navigateur. */
export const userTimeZone = (hass?: HomeAssistant): string | undefined =>
  hass?.locale?.time_zone === "server" ? hass.config?.time_zone : undefined;

const langOf = (hass?: HomeAssistant) => hass?.locale?.language ?? hass?.language;

/** Date (objet, ou horodatage en secondes) formatée dans la langue et le fuseau de l'utilisateur. */
export const formatDateTime = (hass: HomeAssistant | undefined, date: Date | number, options: Intl.DateTimeFormatOptions): string =>
  (typeof date === "number" ? new Date(date * 1000) : date).toLocaleString(langOf(hass), { ...options, timeZone: userTimeZone(hass) });

/** Minutes par unité de durée (unités de HA). */
const MINUTES: Record<string, number> = { s: 1 / 60, min: 1, h: 60, d: 1440 };

/** Durée d'un capteur en minutes, quelle que soit l'unité d'affichage choisie ; `undefined` si illisible. */
export const durationMinutes = (state?: HassEntity): number | undefined => {
  const value = Number(state?.state);
  if (!state || !Number.isFinite(value)) return undefined;
  return value * (MINUTES[String(state.attributes.unit_of_measurement ?? "min")] ?? 1);
};

/** Seuil d'usure (%) à partir duquel un consommable est signalé (même défaut que les notifications). */
export const WEAR_THRESHOLD = 10;

/**
 * Fuseau de Home Assistant s'il diffère de celui du navigateur (sinon undefined) : les
 * programmations partent à l'heure de HA, à préciser quand l'écran n'est pas à la même heure.
 */
export const serverTimeZoneHint = (hass: HomeAssistant | undefined, browserZone?: string): string | undefined => {
  const server = hass?.config?.time_zone;
  const browser = browserZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  return server && browser && server !== browser ? server : undefined;
};
