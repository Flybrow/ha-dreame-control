// Programmations : relecture d'une automatisation (éditeur simple, ou complétée dans HA).

import { SCHEDULE_SELECTS, SCHEDULE_SWITCHES } from "./clean-settings";
import { entitiesOfCondition, entitiesOfTemplate } from "./presence-rules";
import { isExtraConditionAlias, isExtraTriggerId, parseCondition, parseTrigger } from "./schedule-rules";
import { ALL_DAYS, WEEKDAYS } from "./days";
import { type EditableSchedule, type ForeignParts, newSchedule, objectList, SETTING_ALIAS, type SimpleSchedule } from "./automation-model";

// --- Relecture ------------------------------------------------------------------


const isNumberList = (value: unknown, length?: number): value is number[] =>
  Array.isArray(value) && (length === undefined || value.length === length) && value.every((n) => typeof n === "number" && Number.isFinite(n));

/**
 * Ajouts faits dans HA : déclencheurs sans repère « dc: » autres que celui de l'heure, conditions
 * sans repère « dc: ». `time` : le déclencheur de l'heure (déjà repris par l'éditeur).
 */
export const foreignOf = (config: Record<string, any>, time?: Record<string, any>): ForeignParts => ({
  triggers: (objectList(config.triggers ?? config.trigger) ?? []).filter((t) => t !== time && !isExtraTriggerId(t.id)),
  conditions: (objectList(config.conditions ?? config.condition) ?? []).filter((c) => !(typeof c.alias === "string" && c.alias.startsWith("dc:"))),
});

/**
 * Programmation du Planning à laquelle seuls des déclencheurs ou conditions ont été ajoutés
 * dans HA : ses bases sont relues (et restent modifiables), les ajouts sont gardés tels quels.
 * `undefined` si elle suit exactement le modèle (voir `parseConfig`) ou si autre chose a changé
 * (actions, repères « dc: » modifiés…).
 */
export const parseEditable = (config: Record<string, any>): EditableSchedule | undefined => {
  if (parseConfig(config)) return undefined;
  const foreign: ForeignParts = { triggers: [], conditions: [] };
  const schedule = parseWith(config, foreign);
  if (!schedule || !(foreign.triggers.length || foreign.conditions.length)) return undefined;
  // Ajouts qui changeraient le sens de ce que réécrit l'éditeur : personnalisée.
  // - Un repère « dc: » imbriqué (dans un « ou », un « non »…) : l'éditeur ne le relit pas
  //   et en réécrirait un au premier niveau (« étage 3 OU X » deviendrait « étage 3 »).
  // - Une autre heure : laquelle est celle du Planning serait ambiguë, et ses jours (ou
  //   l'heure coupée ici) changeraient ce que fait l'autre.
  if ([...foreign.triggers, ...foreign.conditions].some(hasMarker)) return undefined;
  if (foreign.triggers.some((t) => (t.trigger ?? t.platform) === "time")) return undefined;
  return { schedule, foreign };
};

/** Un repère « dc: » (alias ou identifiant) à n'importe quelle profondeur. */
const hasMarker = (node: unknown): boolean => {
  if (Array.isArray(node)) return node.some(hasMarker);
  if (!node || typeof node !== "object") return false;
  return Object.entries(node).some(
    ([key, value]) => ((key === "alias" || key === "id") && typeof value === "string" && value.startsWith("dc:")) || hasMarker(value),
  );
};

export const parseConfig = (config: Record<string, any>): SimpleSchedule | undefined => parseWith(config);

/** Relecture ; `foreign` fourni : les ajouts faits dans HA y sont rangés au lieu de tout refuser. */
const parseWith = (config: Record<string, any>, foreign?: ForeignParts): SimpleSchedule | undefined => {
  if (!config || typeof config !== "object") return undefined;
  // Tout ce qui n'a pas la forme exacte de l'éditeur simple est « avancé » : jamais réécrit.
  const triggers = objectList(config.triggers ?? config.trigger);
  const conditions = objectList(config.conditions ?? config.condition);
  const actions = objectList(config.actions ?? config.action);
  if (!triggers || !conditions || !actions) return undefined;
  if (!triggers.length) return undefined;
  if (config.alias != null && typeof config.alias !== "string") return undefined;
  // Un alias « dc: » en double (action dupliquée dans l'éditeur de HA, qui copie l'alias) :
  // l'éditeur simple n'en relirait qu'un et l'enregistrement supprimerait l'autre.
  const aliases = [...conditions, ...actions].map((x) => x.alias).filter((a) => typeof a === "string" && a.startsWith("dc:"));
  if (new Set(aliases).size !== aliases.length) return undefined;

  const s = newSchedule();
  s.name = config.alias ?? "";
  const weekdays = (w: unknown): number[] | undefined => {
    if (w == null) return [...ALL_DAYS];
    const days = (Array.isArray(w) ? w : [w]).map((d) => WEEKDAYS.indexOf(d as string));
    return days.includes(-1) ? undefined : days;
  };
  // Déclencheurs : une heure (une ou plusieurs, mêmes jours) et ceux de « Plus de déclencheurs ».
  let timeTrigger = false;
  let triggerDays: number[] | undefined;
  let awayPresence: string[] | undefined;
  s.timeEnabled = false;
  const ids = new Set<string>();
  for (const tr of triggers) {
    // Identifiant en double (déclencheur copié dans l'éditeur de HA) : pas représentable.
    if (typeof tr.id === "string") {
      if (ids.has(tr.id)) return undefined;
      ids.add(tr.id);
    }
    // Ajouté dans HA (sans repère) : gardé tel quel en mode tolérant.
    const isOurs = isExtraTriggerId(tr.id) || ((tr.trigger ?? tr.platform) === "time" && !timeTrigger);
    if (foreign && !isOurs) {
      foreign.triggers.push(tr);
      continue;
    }
    if (!isExtraTriggerId(tr.id) && (tr.trigger ?? tr.platform) === "time") {
      const at: unknown[] = Array.isArray(tr.at) ? tr.at : [tr.at];
      if (timeTrigger || !at.length || !at.every((t) => typeof t === "string" && /^\d{2}:\d{2}(:\d{2})?$/.test(t))) return undefined;
      timeTrigger = true;
      s.timeEnabled = true;
      // Secondes gardées si elles ne sont pas nulles (réglées dans HA) : sinon un nouvel enregistrement les perdrait.
      const [first, ...rest] = (at as string[]).map((t) => (t.length > 5 && !t.endsWith(":00") ? t : t.slice(0, 5)));
      s.time = first;
      s.extraTimes = rest;
      triggerDays = weekdays(tr.weekday);
      if (!triggerDays) return undefined;
      continue;
    }
    const extra = parseTrigger(tr);
    if (!extra) return undefined;
    if (extra.presence) awayPresence = extra.presence;
    s.triggers.push(extra.trigger);
  }
  if (s.triggers.filter((t) => t.kind === "away").length > 1) return undefined;
  s.days = triggerDays ?? [...ALL_DAYS];
  let daysCondition = false;

  for (const c of conditions) {
    if (foreign && !(typeof c.alias === "string" && c.alias.startsWith("dc:"))) {
      foreign.conditions.push(c);
      continue;
    }
    if (c.alias === "dc:away") {
      s.presence = "skip";
      s.presenceEntities = entitiesOfCondition(c);
    }
    else if (c.alias === "dc:not_today") s.notToday = true;
    else if (c.alias === "dc:days") {
      // Désactivée dans HA : les jours affichés ne s'appliqueraient pas ; pas représentable.
      daysCondition = true;
      const days = c.condition === "time" && Object.keys(c).every((k) => ["alias", "condition", "weekday"].includes(k)) ? weekdays(c.weekday) : undefined;
      // Jours de l'heure et de la condition différents (modifiés dans HA) : pas représentable.
      if (!days || (timeTrigger && JSON.stringify([...days].sort()) !== JSON.stringify([...s.days].sort()))) return undefined;
      s.days = days;
    } else if (isExtraConditionAlias(c.alias)) {
      const extra = parseCondition(c);
      if (!extra) return undefined;
      s.conditions.push(extra);
    }
    else if (c.alias === "dc:map") {
      const mapId = mapOfTemplate(c.value_template);
      if (mapId === undefined) return undefined;
      s.mapId = mapId;
    } else return undefined;
  }
  let clean = false;
  for (const a of actions) {
    if (a.alias === "dc:wait_away") {
      s.presence = "wait";
      s.presenceEntities = entitiesOfTemplate(a.wait_template);
      const hours = timeoutHours(a.timeout);
      // Durée que l'éditeur simple ne sait pas représenter (1 h 30…) : modifiable dans HA seulement,
      // sinon un nouvel enregistrement l'écraserait.
      if (hours === undefined) return undefined;
      s.waitHours = hours;
    } else if (a.alias === "dc:suction") {
      const option = a.data?.option ?? null;
      if (option !== null && typeof option !== "string") return undefined;
      s.suction = option;
    } else if (typeof a.alias === "string" && a.alias.startsWith(SETTING_ALIAS)) {
      const key = a.alias.slice(SETTING_ALIAS.length);
      const service = a.action ?? a.service;
      if (SCHEDULE_SELECTS.includes(key) && service === "select.select_option" && typeof a.data?.option === "string") s.settings[key] = a.data.option;
      else if (SCHEDULE_SWITCHES.includes(key) && (service === "switch.turn_on" || service === "switch.turn_off")) s.settings[key] = service === "switch.turn_on";
      else return undefined;
    } else if (a.alias === "dc:clean_all") {
      // Nettoyage complet en plusieurs passages (toutes les pièces de l'étage).
      if (clean || (a.action ?? a.service) !== "dreame_control.vacuum_clean_segment") return undefined;
      clean = true;
      const rooms: unknown[] = [].concat(a.data?.segments ?? []);
      s.repeats = a.data?.repeats ?? 1;
      if (!rooms.length || !rooms.every((r) => Number.isInteger(r)) || !Number.isInteger(s.repeats) || s.repeats < 2) return undefined;
      s.mode = "all";
      s.rooms = rooms as number[];
    } else if (a.alias === "dc:clean") {
      if (clean) return undefined;
      clean = true;
      const service = a.action ?? a.service;
      s.repeats = a.data?.repeats ?? 1;
      if (!Number.isInteger(s.repeats)) return undefined;
      if (service === "dreame_control.vacuum_clean_segment") {
        s.mode = "rooms";
        const rooms: unknown[] = [].concat(a.data?.segments ?? []);
        if (!rooms.every((r) => Number.isInteger(r))) return undefined;
        s.rooms = rooms as number[];
      } else if (service === "dreame_control.vacuum_clean_zone") {
        s.mode = "zone";
        // Liste de zones [x1, y1, x2, y2] : une zone seule « à plat » est valide pour HA mais
        // pas pour l'éditeur simple (elle serait lue comme 4 zones) : « avancée ».
        const zones: unknown = a.data?.zone ?? [];
        if (!Array.isArray(zones) || !zones.every((z) => isNumberList(z, 4))) return undefined;
        s.zones = zones as number[][];
      } else if (service === "dreame_control.vacuum_clean_named_zone") {
        s.mode = "named";
        // Un nom seul (texte) est valide pour HA : lu comme une liste d'un nom.
        const names: unknown[] = [].concat(a.data?.zone ?? []);
        if (!names.length || !names.every((n) => typeof n === "string" && n.trim())) return undefined;
        s.namedZones = names as string[];
      } else if (service !== "vacuum.start") {
        return undefined;
      }
    } else {
      return undefined;
    }
  }
  // Jours limités avec d'autres déclencheurs mais sans leur condition (retirée dans HA) : un
  // nouvel enregistrement la rajouterait et changerait ce que font ces déclencheurs.
  if (s.triggers.length && s.days.length < 7 && !daysCondition) return undefined;
  // « Tout le monde part » suit la même base que la présence : différente (modifiée dans HA),
  // l'éditeur ne saurait pas la représenter.
  if (awayPresence) {
    if (s.presence === "any") s.presenceEntities = awayPresence;
    else if (s.presenceEntities === null || JSON.stringify(s.presenceEntities) !== JSON.stringify(awayPresence)) return undefined;
  }
  return clean ? s : undefined;
};


/**
 * Heures entières d'un délai HA (« 02:00:00 », secondes, ou { hours, minutes… }) ; sinon undefined.
 * Sans délai, l'attente est illimitée : ce n'est pas un modèle de l'éditeur simple (undefined).
 */
export const timeoutHours = (timeout: unknown): number | undefined => {
  let seconds: number;
  if (timeout == null) return undefined;
  if (typeof timeout === "number") seconds = timeout;
  else if (typeof timeout === "string") {
    const parts = timeout.split(":").map(Number);
    if (parts.some((n) => !Number.isFinite(n))) return undefined;
    const [h = 0, m = 0, s = 0] = parts;
    seconds = h * 3600 + m * 60 + s;
  } else if (typeof timeout === "object") {
    const t = timeout as Record<string, unknown>;
    seconds = Number(t.days ?? 0) * 86400 + Number(t.hours ?? 0) * 3600 + Number(t.minutes ?? 0) * 60 + Number(t.seconds ?? 0) + Number(t.milliseconds ?? 0) / 1000;
  } else return undefined;
  const hours = seconds / 3600;
  return Number.isInteger(hours) && hours >= 1 ? hours : undefined;
};


/** Étage comparé dans le modèle de la condition de carte (`… | int(-1) == 3`). */
export function mapOfTemplate(template: unknown): number | undefined {
  const match = /==\s*(\d+)/.exec(String(template ?? ""));
  return match ? Number(match[1]) : undefined;
}
