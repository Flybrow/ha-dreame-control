// Programmations : prochain départ (Agenda), d'après une programmation ou une automatisation.

import { ALL_DAYS, WEEKDAYS } from "./days";
import { type SimpleSchedule } from "./automation-model";
import { mapOfTemplate } from "./automation-parse";

/** Date et heure affichées par une horloge du fuseau `timeZone`. */
const wallClock = (d: Date, timeZone: string) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
      .formatToParts(d)
      .map((p) => [p.type, Number(p.value)]),
  );
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
};

/** Instant où l'horloge du fuseau affiche `wall` (heure « murale » exprimée en UTC). */
const fromWallClock = (wall: number, timeZone: string) => {
  const guess = wall - (wallClock(new Date(wall), timeZone) - wall);
  // Deuxième passe : corrige un changement d'heure entre les deux instants.
  return new Date(guess - (wallClock(new Date(guess), timeZone) - wall));
};

/**
 * Prochain instant, après `from`, où l'horloge du fuseau affiche l'une des heures `times`
 * (HH:MM) un des jours `days` (0 = lundi) ; `undefined` si aucun jour.
 */
export const nextAt = (times: readonly string[], days: readonly number[], from = new Date(), timeZone?: string): Date | undefined => {
  if (!days.length) return undefined;
  const tz = timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const today = new Date(wallClock(from, tz));
  let next: Date | undefined;
  for (const time of times) {
    const [h, m] = time.split(":").map(Number);
    for (let i = 0; i < 8; i++) {
      const wall = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i, h, m);
      const weekday = (new Date(wall).getUTCDay() + 6) % 7; // 0 = lundi
      const at = fromWallClock(wall, tz);
      if (at > from && days.includes(weekday)) {
        if (!next || at < next) next = at;
        break;
      }
    }
  }
  return next;
};

const asList = (v: unknown): any[] => (v == null ? [] : Array.isArray(v) ? v : [v]);
const weekdaysOf = (w: unknown): number[] => {
  const days = asList(w).map((d) => WEEKDAYS.indexOf(d)).filter((i) => i >= 0);
  return asList(w).length ? days : [...ALL_DAYS];
};

/** Heure écrite en clair (« 7:30 », « 10:00:00 ») en « HH:MM:SS » ; undefined sinon (entité…). */
const clockOf = (v: unknown): string | undefined => {
  const m = typeof v === "string" ? /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(v) : null;
  return m && Number(m[1]) < 24 ? `${m[1].padStart(2, "0")}:${m[2]}:${m[3] ?? "00"}` : undefined;
};

/**
 * Actions qui lancent un nettoyage. Même liste côté serveur (`schedules_api.CLEAN_SERVICES`,
 * vue réduite envoyée aux non-administrateurs).
 */
export const CLEAN_SERVICES = new Set([
  "vacuum.start",
  "dreame_control.vacuum_clean_segment",
  "dreame_control.vacuum_clean_zone",
  "dreame_control.vacuum_clean_spot",
  "dreame_control.vacuum_start_shortcut",
  "dreame_control.vacuum_clean_named_zone",
  "dreame_vacuum.vacuum_clean_segment",
  "dreame_vacuum.vacuum_clean_zone",
  "dreame_vacuum.vacuum_clean_spot",
  "dreame_vacuum.vacuum_start_shortcut",
]);

/** Actions actives, celles des blocs (séquence, choix, si/sinon, en parallèle) comprises. */
const actionsOf = (node: unknown): any[] =>
  asList(node).flatMap((a) =>
    a && typeof a === "object" && a.enabled !== false
      ? [
          a,
          ...actionsOf(a.sequence),
          ...actionsOf(a.then),
          ...actionsOf(a.else),
          ...actionsOf(a.default),
          ...actionsOf(a.parallel),
          ...asList(a.choose).flatMap((c) => actionsOf(c?.sequence)),
        ]
      : [],
  );

/** L'automatisation lance-t-elle un nettoyage ? (Sinon : rappel, notification… pas dans l'Agenda.) */
export const cleansOf = (config: Record<string, any>): boolean =>
  actionsOf(config.actions ?? config.action).some((a) => CLEAN_SERVICES.has(a.action ?? a.service));

/** Conditions actives qui doivent toutes être vraies : liste du haut et blocs « et » (deux écritures). */
const requiredConditions = (node: unknown): any[] =>
  asList(node).flatMap((c) => {
    if (!c || typeof c !== "object" || c.enabled === false) return [];
    if (c.condition === "and") return requiredConditions(c.conditions);
    if (Array.isArray(c.and)) return requiredConditions(c.and);
    return [c];
  });

/** L'heure `clock` est-elle dans la plage d'une condition horaire (début compris, fin exclue) ? */
const inWindow = (clock: string, after?: string, before?: string): boolean => {
  if (after && before) return after <= before ? clock >= after && clock < before : clock >= after || clock < before;
  if (after) return clock >= after;
  if (before) return clock < before;
  return true;
};

/**
 * Prochain départ d'une automatisation quelconque (personnalisée dans Home Assistant) qui lance
 * un nettoyage, d'après ses déclencheurs à heure fixe, limités par les conditions horaires
 * obligatoires (jours, plage écrite en clair). Les autres conditions (présence, volet…) ne se
 * prévoient pas : c'est le prochain départ prévu, comme pour une programmation simple.
 * `undefined` sans heure fixe ou sans nettoyage.
 */
export const nextFromConfig = (config: Record<string, any>, from = new Date(), timeZone?: string): Date | undefined => {
  if (!cleansOf(config)) return undefined;
  const windows = requiredConditions(config.conditions ?? config.condition)
    .filter((c) => c.condition === "time")
    .map((c) => ({ days: weekdaysOf(c.weekday), after: clockOf(c.after), before: clockOf(c.before) }));
  let next: Date | undefined;
  for (const t of asList(config.triggers ?? config.trigger)) {
    if (!t || t.enabled === false || (t.trigger ?? t.platform) !== "time") continue;
    const clocks = asList(t.at)
      .map(clockOf)
      .filter((c): c is string => !!c && windows.every((w) => inWindow(c, w.after, w.before)));
    if (!clocks.length) continue;
    const days = windows.reduce((acc, w) => acc.filter((d) => w.days.includes(d)), weekdaysOf(t.weekday));
    const at = nextAt(
      clocks.map((c) => c.slice(0, 5)),
      days,
      from,
      timeZone,
    );
    if (at && (!next || at < next)) next = at;
  }
  return next;
};

/** Étage exigé par la condition de carte de Dreame Control (« dc:map »), s'il y en a une. */
export const mapOfConfig = (config: Record<string, any>): number | undefined => {
  const cond = requiredConditions(config.conditions ?? config.condition).find((c) => c.alias === "dc:map");
  return cond ? mapOfTemplate(cond.value_template) : undefined;
};


/**
 * Prochaine exécution d'une programmation simple, `undefined` si aucune.
 * @param timeZone fuseau de Home Assistant (celui où l'automatisation se déclenche).
 */
export const nextOccurrence = (s: SimpleSchedule, from = new Date(), timeZone?: string): Date | undefined =>
  s.timeEnabled ? nextAt([s.time, ...s.extraTimes], s.days, from, timeZone) : undefined;
