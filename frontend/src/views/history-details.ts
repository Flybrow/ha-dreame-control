// Détails d'un nettoyage passé, tirés du journal de bord de HA (logbook) : qui l'a lancé,
// qui ou quoi l'a arrêté, les erreurs rencontrées et les pauses. Le robot ne donne que la
// date de début, la durée et « terminé » ; HA sait en plus d'où viennent les ordres.
// Limité à la conservation de l'enregistreur (10 jours par défaut) : au-delà, rien.
//
// Un changement d'état arrivé après coup (le robot signale son départ quelques secondes
// plus tard) n'a pas de contexte : l'ordre est alors cherché parmi les actions appelées
// juste avant sur ce robot (`logbook/get_action_calls`, administrateurs). Sans ces actions,
// l'origine reste inconnue plutôt que d'être attribuée au robot à tort.

import type { HistoryEntry } from "./history-data";
import { minutesOf } from "./history-data";

/** Entrée de `logbook/get_events` (changement d'état et contexte de l'ordre). */
export interface LogEvent {
  when: number;
  entity_id: string;
  state: string;
  context_user_id?: string;
  context_event_type?: string;
  context_domain?: string;
  context_service?: string;
  context_entity_id?: string;
  context_entity_id_name?: string;
  context_name?: string;
  /** Action appelée (`logbook/get_action_calls`). */
  domain?: string;
  service?: string;
  service_data?: Record<string, unknown>;
}

/**
 * Origine d'un ordre : personne, script, automatisation, via HA sans plus de précision
 * (HomeKit, Matter, une autre intégration…), ou hors de HA (robot, appli Dreame).
 */
export type Actor =
  | { kind: "user"; userId: string; script?: string }
  | { kind: "script"; script?: string }
  | { kind: "automation"; name: string }
  | { kind: "ha" }
  | { kind: "robot" };

export interface CleaningDetails {
  started?: Actor;
  /** Arrêt avant la fin (nettoyage interrompu seulement). */
  stopped?: Actor;
  /** Erreurs du robot pendant le nettoyage (noms de l'intégration : « brush », « drop »…), sans doublon. */
  errors: string[];
  pauses: number;
  /** Changements d'état sans contexte (départ, arrêt) : instants où chercher l'action appelée. */
  unresolved: number[];
}

export interface DetailsOptions {
  vacuumId: string;
  errorId?: string;
  /** Actions appelées autour des instants `unresolved` ; absent : non lues (origine inconnue). */
  calls?: readonly LogEvent[];
  /** Autres aspirateurs existants (leurs actions ne concernent pas ce robot). */
  others?: ReadonlySet<string>;
  /** Appareils HA du robot (actions ciblées par appareil). */
  deviceIds?: readonly string[];
}

/** Écart toléré entre l'horloge du robot (début noté) et celle de HA (changement d'état). */
const CLOCK_SLACK = 120;
/** Fenêtre maximale après la fin théorique : retour à la base, reprise après une erreur… */
const AFTER_END = 3 * 3600;
const IDLE_STATES = new Set(["returning", "docked", "idle"]);
const IGNORED_ERRORS = new Set(["no_error", "unavailable", "unknown", ""]);
/** Délai entre l'action appelée et le changement d'état signalé par le robot (fenêtre lue). */
export const CALL_BEFORE = 90;
export const CALL_AFTER = 5;
const START_SERVICES = /^(start|clean_spot|vacuum_clean_(segment|zone|spot)|vacuum_start_.*)$/;
const STOP_SERVICES = /^(stop|pause|return_to_base|vacuum_stop.*)$/;
/** Actions génériques des scripts : `context_service` ne nomme alors pas le script. */
const GENERIC_SCRIPT_SERVICES = new Set(["turn_on", "turn_off", "toggle", "reload"]);

const hasOrder = (e: LogEvent) => !!(e.context_user_id || e.context_event_type || e.context_domain);

const asList = (raw: unknown): string[] => (Array.isArray(raw) ? raw : [raw]).filter((t): t is string => typeof t === "string");

/**
 * L'action vise-t-elle ce robot ? `true` : oui ; `false` : un autre ; `undefined` : on ne
 * sait pas (ciblée par pièce, par étiquette…). Ce robot : son identifiant actuel, un de ses
 * appareils, ou un aspirateur qui n'existe plus (HA renomme l'entité dans le journal des
 * états mais pas dans les actions enregistrées, ex. « vacuum.robot_2 » avant une migration).
 */
const targets = (call: LogEvent, o: DetailsOptions): boolean | undefined => {
  const entities = asList(call.service_data?.entity_id);
  const devices = asList(call.service_data?.device_id);
  if (entities.includes(o.vacuumId) || devices.some((d) => o.deviceIds?.includes(d))) return true;
  if (entities.some((t) => t.startsWith("vacuum.") && !o.others?.has(t))) return true;
  return entities.length || devices.length ? false : undefined;
};

const contextActor = (e: LogEvent): Actor => {
  if (e.context_event_type === "automation_triggered" || e.context_domain === "automation") {
    return { kind: "automation", name: e.context_name ?? e.context_entity_id_name ?? e.context_entity_id ?? "" };
  }
  const isScript = e.context_domain === "script";
  const script = isScript && e.context_service && !GENERIC_SCRIPT_SERVICES.has(e.context_service) ? e.context_service : undefined;
  if (e.context_user_id) return { kind: "user", userId: e.context_user_id, ...(script ? { script } : {}) };
  if (isScript) return { kind: "script", ...(script ? { script } : {}) };
  // Ordre passé par HA sans personne ni automatisation (HomeKit, Matter, autre intégration…).
  return { kind: "ha" };
};

/**
 * Origine d'un changement d'état. Sans contexte : l'action de départ ou d'arrêt appelée juste
 * avant sur ce robot ; aucune → hors de HA ; actions non lues, ou une action dont la cible
 * est incertaine → inconnue (jamais attribuée au robot à tort).
 */
const actorOf = (e: LogEvent, kind: "start" | "stop", o: DetailsOptions): Actor | undefined => {
  if (hasOrder(e)) return contextActor(e);
  if (!o.calls) return undefined;
  const services = kind === "start" ? START_SERVICES : STOP_SERVICES;
  const candidates = o.calls
    .filter((c) => (c.domain === "vacuum" || c.domain === "dreame_control") && services.test(c.service ?? ""))
    .filter((c) => c.when >= e.when - CALL_BEFORE && c.when <= e.when + CALL_AFTER)
    .map((c) => ({ c, ours: targets(c, o) }))
    .filter((x) => x.ours !== false)
    .sort((a, b) => b.c.when - a.c.when);
  if (!candidates.length) return { kind: "robot" };
  return candidates[0].ours ? contextActor(candidates[0].c) : undefined;
};

/**
 * Changement d'état qui correspond au début noté par le robot (à CLOCK_SLACK près). Un départ
 * avorté (suivi d'un retour au repos avant l'heure notée) est écarté. Un ordre avec contexte
 * l'emporte : un robot qui repart tout seul juste après n'est pas le lancement. Sinon, le
 * plus proche de l'heure notée.
 */
const startEvent = (entry: HistoryEntry, vacuum: readonly LogEvent[]): LogEvent | undefined => {
  const aborted = (c: LogEvent) => vacuum.some((e) => IDLE_STATES.has(e.state) && e.when > c.when && e.when < entry.timestamp - 5);
  const near = vacuum.filter((e) => e.state === "cleaning" && Math.abs(e.when - entry.timestamp) <= CLOCK_SLACK && !aborted(e));
  const ordered = near.filter(hasOrder);
  const pool = ordered.length ? ordered : near;
  return pool.sort((a, b) => Math.abs(a.when - entry.timestamp) - Math.abs(b.when - entry.timestamp))[0];
};

/**
 * Détails de chaque nettoyage (liste du plus récent au plus ancien, comme l'historique).
 * La fenêtre d'un nettoyage s'arrête au lancement du suivant, pour ne pas lui attribuer
 * ses événements.
 */
export const historyDetails = (entries: readonly HistoryEntry[], events: readonly LogEvent[], o: DetailsOptions): CleaningDetails[] => {
  const sorted = [...events].sort((a, b) => a.when - b.when);
  const vacuum = sorted.filter((e) => e.entity_id === o.vacuumId);
  const starts = entries.map((e) => startEvent(e, vacuum));
  return entries.map((entry, i) => {
    const details: CleaningDetails = { errors: [], pauses: 0, unresolved: [] };
    const start = starts[i];
    if (!start) return details;
    const next = i > 0 ? (starts[i - 1]?.when ?? entries[i - 1].timestamp - CLOCK_SLACK) : Infinity;
    const until = Math.min(next, entry.timestamp + minutesOf(entry) * 60 + AFTER_END);
    details.started = actorOf(start, "start", o);
    if (!hasOrder(start)) details.unresolved.push(start.when);
    const after = vacuum.filter((e) => e.when > start.when && e.when < until);
    const stopIndex = after.findIndex((e) => IDLE_STATES.has(e.state));
    const during = stopIndex < 0 ? after : after.slice(0, stopIndex);
    details.pauses = during.filter((e) => e.state === "paused").length;
    if (entry.completed === false && stopIndex >= 0) {
      // Pause juste avant le retour (pause puis retour à la base) : c'est la pause qui porte l'ordre.
      const stop = after[stopIndex];
      const before = during[during.length - 1];
      const order = !hasOrder(stop) && before?.state === "paused" ? before : stop;
      details.stopped = actorOf(order, "stop", o);
      if (!hasOrder(order)) details.unresolved.push(order.when);
    }
    const stopAt = stopIndex >= 0 ? after[stopIndex].when : until;
    const errors = sorted.filter((e) => e.entity_id === o.errorId && e.when >= start.when && e.when <= stopAt && !IGNORED_ERRORS.has(e.state));
    details.errors = [...new Set(errors.map((e) => e.state))];
    return details;
  });
};
