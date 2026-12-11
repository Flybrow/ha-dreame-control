// Programmations enregistrées dans le robot (comme l'appli Dreame), lues dans l'attribut
// `schedule` de l'aspirateur et écrites par les commandes WebSocket « robot_schedule » du serveur.
//
// Jours : dans l'interface, 0 = lundi … 6 = dimanche (comme le Planning) ; le robot les
// code sur 7 chiffres du dimanche (à gauche) au samedi (à droite).

import { DOMAIN, type DeviceInfo } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { nextAt } from "./automations";

export interface RobotTask {
  /** Absent : nouvelle programmation (le serveur choisit le numéro). */
  id?: number;
  enabled: boolean;
  /** Marquée invalide par le robot (carte supprimée…). */
  invalid: boolean;
  time: string;
  days: number[];
  once: boolean;
  /** Carte des pièces (0 : carte du moment, nettoyage complet). */
  mapId: number;
  suction: number;
  water: number;
  /** Vide : nettoyage complet. */
  rooms: number[];
}

/** Aspiration : code du robot = rang dans cette liste (options de l'entité select). */
export const SUCTION_CODES = ["quiet", "standard", "strong", "turbo"] as const;
/** Débit d'eau : code du robot = rang + 1. */
export const WATER_CODES = ["low", "medium", "high"] as const;

/** Position (0 = dimanche) dans le code du robot → jour de l'interface (0 = lundi). */
const dayOf = (pos: number) => (pos + 6) % 7;

export const daysFromRobot = (code: string): number[] =>
  [...code.padStart(7, "0").slice(-7)].flatMap((c, pos) => (c === "1" ? [dayOf(pos)] : [])).sort((a, b) => a - b);

export const daysToRobot = (days: readonly number[]): string =>
  [0, 1, 2, 3, 4, 5, 6].map((pos) => (days.includes(dayOf(pos)) ? "1" : "0")).join("");

const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** Programmations du robot ; undefined si le modèle n'en a pas (attribut absent). */
export function robotTasks(vacuum?: HassEntity): RobotTask[] | undefined {
  const raw = vacuum?.attributes.schedule;
  if (!Array.isArray(raw)) return undefined;
  const tasks: RobotTask[] = [];
  for (const t of raw as Record<string, unknown>[]) {
    const id = Number(t?.id);
    if (!Number.isInteger(id) || id < 1 || !isTime(t.time)) continue;
    const rooms = Array.isArray(t.options) ? t.options.map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
    tasks.push({
      id,
      enabled: !!t.enabled,
      invalid: !!t.invalid,
      time: t.time,
      days: t.once ? [] : daysFromRobot(String(t.repeats ?? "")),
      once: !!t.once,
      mapId: Number(t.map_id) || 0,
      suction: Number(t.suction_level) || 0,
      water: Number(t.water_volume) || 0,
      rooms,
    });
  }
  return sortTasks(tasks);
}

export const sortTasks = (tasks: RobotTask[]) => tasks.sort((a, b) => a.time.localeCompare(b.time) || (a.id ?? 0) - (b.id ?? 0));

/**
 * Délai pendant lequel l'effet attendu d'une action (créée, modifiée, supprimée) l'emporte sur
 * l'attribut : juste après une écriture, une relecture du robot peut encore renvoyer l'ancienne
 * liste (constaté sur un D10 Plus : programmation créée qui disparaît ~3 s puis revient).
 * Passé ce délai, l'attribut fait foi (un vrai refus du robot redevient visible).
 */
export const PENDING_MS = 30_000;

/** Effet attendu d'une action : la programmation telle qu'enregistrée, ou null (supprimée). */
export interface Pending {
  task: RobotTask | null;
  until: number;
}

/** Liste du robot avec les effets attendus encore en cours (expirés retirés de `pending`). */
export function withPending(tasks: RobotTask[], pending: Map<number, Pending>, now: number): RobotTask[] {
  for (const [id, p] of pending) if (p.until <= now) pending.delete(id);
  if (!pending.size) return tasks;
  const kept = tasks.filter((t) => !pending.has(t.id!));
  return sortTasks([...kept, ...[...pending.values()].flatMap((p) => (p.task ? [p.task] : []))]);
}

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/**
 * Prochain départ d'une programmation du robot, `undefined` si elle ne partira pas
 * (désactivée, invalide, ou pièces d'une autre carte que l'étage sélectionné `floor`).
 * @param timeZone fuseau du robot (attribut `timezone` de l'aspirateur) : il compte l'heure.
 */
export function nextRobotRun(task: RobotTask, floor: number | undefined, from = new Date(), timeZone?: string): Date | undefined {
  if (!task.enabled || task.invalid) return undefined;
  if (task.rooms.length && task.mapId && floor != null && task.mapId !== floor) return undefined;
  // Une seule fois : à la prochaine heure dite, quel que soit le jour.
  return nextAt([task.time], task.once ? ALL_DAYS : task.days, from, timeZone);
}

/** Code d'aspiration de l'état d'une entité select ; `fallback` si inconnu. */
export const suctionCode = (state: string | undefined, fallback = 1) => {
  const i = SUCTION_CODES.indexOf(state as (typeof SUCTION_CODES)[number]);
  return i < 0 ? fallback : i;
};

export const waterCode = (state: string | undefined, fallback = 2) => {
  const i = WATER_CODES.indexOf(String(state ?? "").toLowerCase() as (typeof WATER_CODES)[number]);
  return i < 0 ? fallback : i + 1;
};

/** Nouvelle programmation : réglages actuels du robot, du lundi au vendredi à 10:00. */
export const newRobotTask = (suction: number, water: number): RobotTask => ({
  enabled: true,
  invalid: false,
  time: "10:00",
  days: [0, 1, 2, 3, 4],
  once: false,
  mapId: 0,
  suction,
  water,
  rooms: [],
});

export const saveRobotTask = (hass: HomeAssistant, device: DeviceInfo, task: RobotTask) =>
  hass.callWS<{ id: number }>({
    type: `${DOMAIN}/robot_schedule/save`,
    entry_id: device.entry_id,
    task: {
      ...(task.id ? { id: task.id } : {}),
      enabled: task.enabled,
      time: task.time,
      days: daysToRobot(task.days),
      once: task.once,
      map_id: task.rooms.length ? task.mapId : 0,
      suction: task.suction,
      water: task.water,
      rooms: task.rooms,
    },
  });

/** Activer / désactiver : seul l'état change dans le robot. */
export const toggleRobotTask = (hass: HomeAssistant, device: DeviceInfo, id: number, enabled: boolean) =>
  hass.callWS<null>({ type: `${DOMAIN}/robot_schedule/toggle`, entry_id: device.entry_id, schedule_id: id, enabled });

export const deleteRobotTask = (hass: HomeAssistant, device: DeviceInfo, id: number) =>
  hass.callWS<null>({ type: `${DOMAIN}/robot_schedule/delete`, entry_id: device.entry_id, schedule_id: id });
