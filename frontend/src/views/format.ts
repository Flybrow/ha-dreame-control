// Mise en forme commune : dates dans le fuseau choisi dans le profil HA,
// durées selon l'unité réelle du capteur, seuil d'usure des consommables.

import type { HassEntity, HomeAssistant } from "../ha-types";
import { ALL_DAYS } from "./days";

/** Fuseau d'affichage : celui du serveur si le profil HA le demande, sinon celui du navigateur. */
const userTimeZone = (hass?: HomeAssistant): string | undefined =>
  hass?.locale?.time_zone === "server" ? hass.config?.time_zone : undefined;

/** Langue de l'utilisateur (profil HA, sinon celle de HA). */
export const langOf = (hass?: HomeAssistant) => hass?.locale?.language ?? hass?.language;

/** Noms courts des jours, du lundi (0) au dimanche (6), dans la langue de l'utilisateur. */
export const weekdayNames = (hass?: HomeAssistant): string[] =>
  // 2024-01-01 est un lundi.
  ALL_DAYS.map((d) => new Date(2024, 0, 1 + d).toLocaleDateString(langOf(hass), { weekday: "short" }));

/** Date (objet, ou horodatage en secondes) formatée dans la langue et le fuseau de l'utilisateur. */
export const formatDateTime = (hass: HomeAssistant | undefined, date: Date | number, options: Intl.DateTimeFormatOptions): string =>
  (typeof date === "number" ? new Date(date * 1000) : date).toLocaleString(langOf(hass), { ...options, timeZone: userTimeZone(hass) });

/** Jour d'un horodatage (secondes) dans le fuseau de l'utilisateur : clé de regroupement. */
const dayFormats = new Map<string, Intl.DateTimeFormat>();
export const dayKey = (hass: HomeAssistant | undefined, ts: number): string => {
  const zone = userTimeZone(hass);
  let format = dayFormats.get(zone ?? "");
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
    dayFormats.set(zone ?? "", format);
  }
  const parts = format.formatToParts(new Date(ts * 1000));
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};

/** Veille d'un jour « AAAA-MM-JJ » (jours civils : juste même autour des changements d'heure). */
export const previousDay = (key: string): string => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
};

/** Durée en minutes lisible : « 45 min », « 2 h 05 ». */
export const formatMinutes = (minutes: number): string => {
  const m = Math.round(minutes);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
};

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
