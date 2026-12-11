// Programmations = vraies automatisations Home Assistant.
//
// L'éditeur simple du Planning génère une automatisation standard ; chaque
// condition / action générée porte un alias « dc:… » qui permet de la relire.
// Toute automatisation qui ne suit pas ce modèle (modifiée dans HA, créée à la
// main) est « avancée » : listée, activable et lançable, modifiable dans HA.

import { DOMAIN, isAdmin, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { SCHEDULE_SELECTS, SCHEDULE_SWITCHES } from "./clean-settings";
import { awayTemplate, cleanEntities, entitiesOfCondition, entitiesOfTemplate, replacePresenceCondition, ZONE_AWAY_TEMPLATE } from "./presence-rules";
import {
  buildConditions,
  buildTriggers,
  isExtraConditionAlias,
  isExtraTriggerId,
  parseCondition,
  parseTrigger,
  type ExtraCondition,
  type ExtraTrigger,
} from "./schedule-rules";

const LABEL_NAME = "Dreame Control";

/** Programmations enregistrées ou supprimées : les vues qui les affichent se rafraîchissent. */
export const SCHEDULES_CHANGED = "dc-schedules-changed";
export const notifySchedulesChanged = () => window.dispatchEvent(new Event(SCHEDULES_CHANGED));

/** Carte affichée : identifiant en direct et étage (carte enregistrée). */
export interface LiveFloor {
  mapId: number;
  floorId: number;
}

/**
 * Étage d'une programmation. La v1.0.0 enregistrait l'identifiant de la carte EN DIRECT
 * (ex. 17) au lieu de l'étage (ex. 3) : sa condition ne pouvait jamais être vraie. Une telle
 * valeur, égale à la carte en direct affichée ET qui n'est l'identifiant d'aucun étage
 * connu du robot (`knownFloors`, attribut `maps` de l'aspirateur), désigne l'étage affiché.
 * Sans liste d'étages connus, on ne réinterprète rien (pas de risque de confondre deux étages).
 */
export const scheduleFloor = (mapId: number | null, live?: LiveFloor, knownFloors?: readonly number[]): number | null =>
  mapId != null &&
  live &&
  live.mapId !== live.floorId &&
  mapId === live.mapId &&
  knownFloors?.length &&
  !knownFloors.includes(mapId)
    ? live.floorId
    : mapId;

/** Nom donné à une programmation sans nom (« Robot cuisine 10:00 »). */
export const defaultScheduleName = (robotName: string, time: string) => `${robotName} ${time}`;

/**
 * Nom du robot pour le nom par défaut : celui de l'appareil (plusieurs robots ne donnent
 * plus des automatisations toutes nommées « Aspirateur 10:00 »), sinon le nom générique.
 */
export const scheduleRobotName = (device: { name?: string } | undefined, fallback: string): string =>
  device?.name?.trim() || fallback;

/**
 * Nom à proposer dans l'éditeur : vide si c'est le nom par défaut de son heure (nom du robot
 * ou ancien nom générique), pour qu'il suive l'heure au prochain enregistrement (sinon
 * « 11:00 · Aspirateur 10:00 »).
 */
export const editableName = (s: SimpleSchedule, robotNames: string | readonly string[]): string =>
  ([] as string[]).concat(robotNames).some((n) => s.name === defaultScheduleName(n, s.time)) ? "" : s.name;

/** Programmations (pièces ou zones) liées à un étage : elles ne partiront plus s'il est supprimé. */
export const schedulesOnFloor = <A extends { simple?: SimpleSchedule; editable?: EditableSchedule }>(items: readonly A[], floorId: number): A[] =>
  items.filter((a) => {
    const s = a.simple ?? a.editable?.schedule;
    return !!s && usesMap(s) && s.mapId === floorId;
  });

/** Identifiants des étages du robot (attribut `maps` de l'aspirateur). */
export const knownFloorsOf = (vacuum?: { attributes: Record<string, unknown> }): number[] =>
  ((vacuum?.attributes.maps as Array<{ id?: unknown }> | undefined) ?? [])
    .map((m) => Number(m?.id))
    .filter((id) => Number.isFinite(id));

/** Identifiant d'automatisation sûr (inséré dans une URL de l'API). */
export const isSafeId = (id: unknown): id is string => typeof id === "string" && /^[a-z0-9_]+$/.test(id);
const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export type Presence = "any" | "skip" | "wait";

/** Programmation telle que l'éditeur simple la représente. */
export interface SimpleSchedule {
  name: string;
  time: string; // "HH:MM"
  /** Heure fixe : `time` et `extraTimes` déclenchent (sinon seulement les autres déclencheurs). */
  timeEnabled: boolean;
  /** Autres heures, les mêmes jours. */
  extraTimes: string[];
  /** Déclencheurs ajoutés (« Plus de déclencheurs ») : la programmation part au premier. */
  triggers: ExtraTrigger[];
  /** Conditions ajoutées (« Plus de conditions ») : toutes doivent être vraies. */
  conditions: ExtraCondition[];
  /** Jours : ceux de l'heure, et une condition quand d'autres déclencheurs existent. */
  days: number[]; // 0 = lundi … 6 = dimanche
  mode: "all" | "rooms" | "zone";
  rooms: number[];
  zones: number[][];
  repeats: number;
  suction: string | null;
  presence: Presence;
  /**
   * Base de « maison vide » : [] = zone Maison de HA (personnes à la maison), sinon les
   * entités choisies ; null = condition modifiée dans Home Assistant (conservée telle quelle).
   */
  presenceEntities: string[] | null;
  waitHours: number;
  notToday: boolean;
  /** Carte des pièces / zones choisies : la programmation ne part que si elle est sélectionnée. */
  mapId: number | null;
  /**
   * Réglages du robot appliqués juste avant le nettoyage (clé de l'entité : option d'une liste
   * de choix, ou marche / arrêt d'un interrupteur). Absent = inchangé.
   */
  settings: Record<string, string | boolean>;
}

/**
 * Nettoyage complet en plusieurs passages : le robot ne sait répéter que des pièces ; toutes
 * les pièces de l'étage sont alors nettoyées (liste prise à l'enregistrement).
 */
export const allRoomsPasses = (s: Pick<SimpleSchedule, "mode" | "repeats">): boolean => s.mode === "all" && s.repeats > 1;

/** Pièces ou zones d'un étage précis : la programmation ne part que sur cette carte. */
export const usesMap = (s: Pick<SimpleSchedule, "mode" | "repeats">): boolean => s.mode !== "all" || allRoomsPasses(s);

/**
 * Déclencheurs et conditions ajoutés dans l'éditeur de Home Assistant à une programmation du
 * Planning (sans repère « dc: ») : affichés en clair et conservés tels quels à l'enregistrement.
 */
export interface ForeignParts {
  triggers: Record<string, any>[];
  conditions: Record<string, any>[];
}

/** Programmation du Planning complétée dans HA : ses bases restent modifiables ici. */
export interface EditableSchedule {
  schedule: SimpleSchedule;
  foreign: ForeignParts;
}

export interface RobotAutomation {
  entityId: string;
  id?: string;
  name: string;
  enabled: boolean;
  lastTriggered?: string;
  config?: Record<string, any>;
  /** Non-administrateur, automatisation personnalisée qui nettoie : vue réduite du serveur
   *  (heures fixes, jours, plages, étage), de quoi prévoir son prochain départ. */
  agenda?: Record<string, any>;
  /** Défini si l'automatisation suit le modèle de l'éditeur simple. */
  simple?: SimpleSchedule;
  /** Sinon, défini si seuls des déclencheurs ou conditions y ont été ajoutés dans HA. */
  editable?: EditableSchedule;
}

export const newSchedule = (): SimpleSchedule => ({
  name: "",
  time: "10:00",
  timeEnabled: true,
  extraTimes: [],
  triggers: [],
  conditions: [],
  days: [0, 1, 2, 3, 4],
  mode: "all",
  rooms: [],
  zones: [],
  repeats: 1,
  suction: null,
  presence: "any",
  presenceEntities: [],
  waitHours: 2,
  notToday: false,
  mapId: null,
  settings: {},
});

/**
 * Changement du mode de présence dans l'éditeur. Une condition modifiée dans HA
 * (presenceEntities null) reste telle quelle tant que le mode est le sien : un autre mode
 * passe à la zone Maison, revenir au mode d'origine la retrouve. Même mode : rien ne change.
 */
export const presencePatch = (current: SimpleSchedule, presence: Presence, original?: SimpleSchedule): Partial<SimpleSchedule> | undefined => {
  if (presence === current.presence) return undefined;
  if (original?.presenceEntities === null && original.presence === presence) return { presence, presenceEntities: null };
  return { presence, presenceEntities: current.presenceEntities ?? [] };
};

// --- Génération -----------------------------------------------------------------

interface Targets {
  vacuum: string;
  suction?: string;
  history?: string;
  /** Entités des réglages de nettoyage du robot, par clé (listes de choix et interrupteurs). */
  selects?: Record<string, string>;
  switches?: Record<string, string>;
}

const pick = (entities: Record<string, string> | undefined, keys: readonly string[]): Record<string, string> =>
  Object.fromEntries(keys.filter((k) => entities?.[k]).map((k) => [k, entities![k]]));

export const targetsOf = (device: DeviceInfo, vacuum: string): Targets => ({
  vacuum,
  suction: device.entities.select?.suction_level,
  history: device.entities.sensor?.cleaning_history,
  selects: pick(device.entities.select, SCHEDULE_SELECTS),
  switches: pick(device.entities.switch, SCHEDULE_SWITCHES),
});

/** Alias de l'action qui applique un réglage du robot. */
const SETTING_ALIAS = "dc:set:";

/**
 * Actions des réglages choisis, dans l'ordre des listes (stable d'un enregistrement à
 * l'autre). Un réglage indisponible au moment du départ (serpillière retirée…) ne doit pas
 * empêcher le nettoyage : continue_on_error.
 */
const settingActions = (settings: Record<string, string | boolean>, t: Targets): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [];
  for (const key of SCHEDULE_SELECTS) {
    const value = settings[key];
    const entity = t.selects?.[key];
    if (typeof value === "string" && entity) {
      out.push({ alias: SETTING_ALIAS + key, action: "select.select_option", target: { entity_id: entity }, data: { option: value }, continue_on_error: true });
    }
  }
  for (const key of SCHEDULE_SWITCHES) {
    const value = settings[key];
    const entity = t.switches?.[key];
    if (typeof value === "boolean" && entity) {
      out.push({ alias: SETTING_ALIAS + key, action: value ? "switch.turn_on" : "switch.turn_off", target: { entity_id: entity }, continue_on_error: true });
    }
  }
  return out;
};

/** Heure valide pour un déclencheur HA (« HH:MM » ou « HH:MM:SS ») : sinon HA refuse l'automatisation. */
export const isValidTime = (time: string) => /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time);

/**
 * « Attendre que la maison soit vide » (zone Maison) : présence inconnue (zone.home « unknown »)
 * = on ne démarre pas, comme la condition « seulement si personne » (numeric_state, fausse si inconnue).
 */
export const WAIT_AWAY_TEMPLATE = ZONE_AWAY_TEMPLATE;

const pad = (n: number) => String(n).padStart(2, "0");

/** Données de l'action de nettoyage gérées par l'éditeur simple (les autres viennent de HA). */
const EDITOR_CLEAN_KEYS = ["segments", "zone", "repeats"];

export const buildConfig = (s: SimpleSchedule, t: Targets, id: string, fallbackName: string): Record<string, unknown> => {
  const presenceEntities = cleanEntities(s.presenceEntities ?? []);
  const weekday = s.days.length && s.days.length < 7 ? [...s.days].sort().map((d) => WEEKDAYS[d]) : undefined;
  const triggers: Record<string, unknown>[] = [];
  if (s.timeEnabled) {
    // « HH:MM:SS » conservé tel quel (heure réglée à la seconde dans HA).
    const at = [s.time, ...s.extraTimes].map((t) => (t.length > 5 ? t : `${t}:00`));
    const trigger: Record<string, unknown> = { trigger: "time", at: at.length === 1 ? at[0] : at };
    if (weekday) trigger.weekday = weekday;
    triggers.push(trigger);
  }
  triggers.push(...buildTriggers(s.triggers, presenceEntities));

  const conditions: Record<string, unknown>[] = [];
  if (s.presence === "skip") {
    conditions.push(
      presenceEntities.length
        ? { alias: "dc:away", condition: "template", value_template: awayTemplate(presenceEntities) }
        : { alias: "dc:away", condition: "numeric_state", entity_id: "zone.home", below: 1 },
    );
  }
  if (s.notToday && t.history) {
    conditions.push({
      alias: "dc:not_today",
      condition: "template",
      value_template: `{{ states('${t.history}') in ['unknown', 'unavailable'] or as_local(as_datetime(states('${t.history}'))).date() != now().date() }}`,
    });
  }

  // Pièces et zones n'existent que sur leur carte : autre étage sélectionné = pas de nettoyage.
  if (usesMap(s) && s.mapId != null) {
    conditions.push({
      alias: "dc:map",
      condition: "template",
      value_template: `{{ state_attr('${t.vacuum}', 'selected_map_id') | int(-1) == ${s.mapId} }}`,
    });
  }

  // Autres déclencheurs que l'heure : les jours deviennent une condition.
  if (s.triggers.length && weekday) conditions.push({ alias: "dc:days", condition: "time", weekday });
  conditions.push(...buildConditions(s.conditions));

  const actions: Record<string, unknown>[] = [];
  if (s.presence === "wait") {
    actions.push({
      alias: "dc:wait_away",
      wait_template: awayTemplate(presenceEntities),
      timeout: `${pad(s.waitHours)}:00:00`,
      continue_on_timeout: false,
    });
  }
  actions.push(...settingActions(s.settings, t));
  if (s.suction && t.suction) {
    actions.push({ alias: "dc:suction", action: "select.select_option", target: { entity_id: t.suction }, data: { option: s.suction } });
  }
  const target = { entity_id: t.vacuum };
  if (s.mode === "rooms" && s.rooms.length) {
    actions.push({ alias: "dc:clean", action: "dreame_control.vacuum_clean_segment", target, data: { segments: s.rooms, repeats: s.repeats } });
  } else if (s.mode === "zone" && s.zones.length) {
    actions.push({ alias: "dc:clean", action: "dreame_control.vacuum_clean_zone", target, data: { zone: s.zones, repeats: s.repeats } });
  } else if (allRoomsPasses(s) && s.rooms.length) {
    actions.push({ alias: "dc:clean_all", action: "dreame_control.vacuum_clean_segment", target, data: { segments: s.rooms, repeats: s.repeats } });
  } else {
    actions.push({ alias: "dc:clean", action: "vacuum.start", target });
  }

  return {
    id,
    alias: s.name.trim() || fallbackName,
    description: LABEL_NAME,
    triggers,
    conditions,
    actions,
    mode: "single",
  };
};

/**
 * Fusionne une programmation régénérée dans l'automatisation existante : seuls
 * les champs de l'éditeur simple changent (heure, jours, pièces, puissance…).
 * Description, mode, identifiants de déclencheur, cibles modifiées dans HA,
 * conditions « dc: » repointées ailleurs… sont conservés.
 */
export const mergeConfig = (
  original: Record<string, any> | undefined,
  built: Record<string, any>,
  /**
   * Présence : true = garder l'ancienne (modifiée dans HA, pas rechoisie : presenceEntities null),
   * false = la régénérer (choix fait dans l'éditeur). Non précisé : seules les nôtres sont régénérées.
   */
  keepPresence?: boolean,
): Record<string, any> => {
  if (!original) return built;
  const byAlias = (list: any[] | undefined) => new Map((list ?? []).filter((x) => x?.alias).map((x) => [x.alias as string, x]));
  const oldTriggers: any[] = objectList(original.triggers ?? original.trigger) ?? [];
  // Heure : le premier déclencheur horaire sans repère (comme à la relecture) ; les autres
  // déclencheurs sans repère ont été ajoutés dans HA et sont gardés tels quels (plus bas).
  const oldTime = oldTriggers.find((t) => !isExtraTriggerId(t?.id) && (t?.trigger ?? t?.platform) === "time");
  const foreign = foreignOf(original, oldTime);
  const triggers = built.triggers.map((b: any) => {
    // Déclencheurs ajoutés : entièrement régénérés (leur « désactivé » est relu avec eux).
    if (b.id) return b;
    // Heure : identifiant, variables… ajoutés dans HA gardés.
    const trigger = { ...(oldTime ?? {}), ...b };
    delete trigger.platform;
    if (!b.weekday) delete trigger.weekday;
    return trigger;
  });

  const oldConditions = byAlias(original.conditions ?? original.condition);
  // La carte suit toujours le dernier enregistrement (pièces choisies sur la carte actuelle).
  // Présence : régénérée (zone Maison ou entités choisies), sauf si elle a été modifiée dans
  // Home Assistant et pas rechoisie ici ; « désactivée » dans HA reste désactivée.
  const conditions = built.conditions.map((c: any) => {
    const old = oldConditions.get(c.alias);
    if (c.alias === "dc:days" || isExtraConditionAlias(c.alias)) return c;
    if (c.alias === "dc:map" || !old) return c;
    const ours = keepPresence === undefined ? entitiesOfCondition(old) !== null : !keepPresence;
    if (c.alias === "dc:away" && ours) return replacePresenceCondition(old, c);
    return old;
  });

  const oldActions = byAlias(original.actions ?? original.action);
  const actions = built.actions.map((a: any) => {
    const o = oldActions.get(a.alias);
    if (!o) return a;
    switch (a.alias) {
      case "dc:wait_away":
        // Gabarit régénéré (zone Maison ou entités choisies), sauf s'il a été modifié dans HA et
        // pas rechoisi ici.
        const replace = keepPresence === undefined ? entitiesOfTemplate(o.wait_template) !== null : !keepPresence;
        return { ...o, timeout: a.timeout, ...(replace ? { wait_template: a.wait_template } : {}) };
      case "dc:suction":
        return { ...o, data: { ...o.data, option: a.data.option } };
      case "dc:clean":
      case "dc:clean_all": {
        // Même action : les clés ajoutées dans HA (suction_level…) sont gardées, seules
        // celles de l'éditeur simple changent. Autre action (pièces → zones) : données neuves.
        const sameAction = (o.action ?? o.service) === a.action;
        const extra = sameAction && o.data ? { ...o.data } : {};
        for (const key of EDITOR_CLEAN_KEYS) delete extra[key];
        const merged = { ...o, action: a.action, data: a.data ? { ...extra, ...a.data } : undefined };
        delete merged.service;
        if (!a.data) delete merged.data;
        return merged;
      }
      default: {
        if (!a.alias.startsWith(SETTING_ALIAS)) return o;
        // Réglage : valeur de l'éditeur ; cible (comme dc:suction) et ajouts faits dans HA gardés.
        const merged = { ...o, action: a.action, data: a.data };
        delete merged.service;
        if (!a.data) delete merged.data;
        return merged;
      }
    }
  });

  const out: Record<string, any> = {
    ...original,
    alias: built.alias,
    triggers: [...triggers, ...foreign.triggers],
    conditions: [...conditions, ...foreign.conditions],
    actions,
  };
  delete out.trigger;
  delete out.condition;
  delete out.action;
  return out;
};

// --- Relecture ------------------------------------------------------------------

/** Relit une automatisation générée par l'éditeur simple ; `undefined` sinon. */
/** Liste d'objets (HA accepte aussi un objet seul) ; undefined si un élément n'est pas un objet. */
const objectList = (value: unknown): Record<string, any>[] | undefined => {
  const list = value == null ? [] : Array.isArray(value) ? value : [value];
  return list.every((v) => !!v && typeof v === "object" && !Array.isArray(v)) ? (list as Record<string, any>[]) : undefined;
};

const isNumberList = (value: unknown, length?: number): value is number[] =>
  Array.isArray(value) && (length === undefined || value.length === length) && value.every((n) => typeof n === "number" && Number.isFinite(n));

/**
 * Ajouts faits dans HA : déclencheurs sans repère « dc: » autres que celui de l'heure, conditions
 * sans repère « dc: ». `time` : le déclencheur de l'heure (déjà repris par l'éditeur).
 */
const foreignOf = (config: Record<string, any>, time?: Record<string, any>): ForeignParts => ({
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
    if (w == null) return [0, 1, 2, 3, 4, 5, 6];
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
  s.days = triggerDays ?? [0, 1, 2, 3, 4, 5, 6];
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

// --- Accès à Home Assistant -----------------------------------------------------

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

const sortAutomations = (list: RobotAutomation[]) =>
  list.sort((a, b) => sortTime(a.simple ?? a.editable?.schedule).localeCompare(sortTime(b.simple ?? b.editable?.schedule)) || a.name.localeCompare(b.name));

/** Heure de tri : la première heure fixe ; sans heure (autres déclencheurs) après les autres. */
const sortTime = (s?: SimpleSchedule) => (s?.timeEnabled ? [s.time, ...s.extraTimes].sort()[0] : "99");

/**
 * Non-administrateur : `automation/config` et l'API du fichier lui sont refusés par HA. Le
 * serveur de Dreame Control lui donne (en lecture seule) la configuration des seules
 * automatisations liées au robot : heure, résumé, prochaine exécution et protection d'étage
 * de « Lancer maintenant » restent justes. Rien n'est modifiable pour lui.
 */
const listRobotAutomationsReadOnly = async (hass: HomeAssistant, device: DeviceInfo): Promise<RobotAutomation[]> => {
  const { automations } = await hass.callWS<{
    automations: Array<{ entity_id: string; id?: string | null; name?: string; config?: Record<string, any> | null; agenda?: Record<string, any> }>;
  }>({ type: `${DOMAIN}/schedules/list`, entry_id: device.entry_id });
  return sortAutomations(
    automations.map((a) => {
      const state = hass.states[a.entity_id];
      const config = a.config ?? undefined;
      return {
        entityId: a.entity_id,
        id: config?.id ?? a.id ?? state?.attributes.id,
        name: state?.attributes.friendly_name ?? a.name ?? config?.alias ?? a.entity_id,
        enabled: state?.state === "on",
        lastTriggered: state?.attributes.last_triggered ?? undefined,
        config,
        agenda: a.agenda,
        simple: config?.id ? parseConfig(config) : undefined,
      };
    }),
  );
};

/** Toutes les automatisations liées au robot (appareils Dreame Control et Dreame Vacuum). */
export const listRobotAutomations = async (hass: HomeAssistant, device: DeviceInfo): Promise<RobotAutomation[]> => {
  if (!isAdmin(hass)) return listRobotAutomationsReadOnly(hass, device);
  // Requêtes lancées en parallèle (une par appareil, puis une par automatisation).
  const related = await Promise.all(
    (device.device_ids ?? []).map((deviceId) =>
      hass.callWS<Record<string, string[]>>({ type: "search/related", item_type: "device", item_id: deviceId }),
    ),
  );
  const ids = [...new Set(related.flatMap((r) => r.automation ?? []))];
  const sources = await Promise.all(ids.map((entityId) => readAutomationSource(hass, entityId)));
  const result: RobotAutomation[] = ids.map((entityId, i) => {
    const state = hass.states[entityId];
    const { config, fromFile } = sources[i];
    return {
      entityId,
      id: config?.id ?? state?.attributes.id,
      name: state?.attributes.friendly_name ?? config?.alias ?? entityId,
      enabled: state?.state === "on",
      lastTriggered: state?.attributes.last_triggered ?? undefined,
      config,
      // Sans id (automatisation YAML), ou absente du fichier de l'éditeur (paquet YAML avec id) :
      // l'éditeur simple créerait un doublon dans automations.yaml. Modifiable dans HA seulement.
      simple: config?.id && fromFile ? parseConfig(config) : undefined,
      // Complétée dans HA (déclencheurs ou conditions ajoutés) : bases modifiables, ajouts gardés.
      editable: config?.id && fromFile ? parseEditable(config) : undefined,
    };
  });
  return sortAutomations(result);
};

/**
 * Toutes les automatisations de Home Assistant (configuration comprise). Pour reprendre la
 * correction d'une bascule : celles qui visent un identifiant disparu ne sont plus liées au
 * robot, `search/related` ne les trouve plus.
 */
export const listAllAutomations = async (hass: HomeAssistant): Promise<Array<{ entityId: string; id?: string; name: string; config?: Record<string, any> }>> => {
  const ids = Object.keys(hass.states).filter((e) => e.startsWith("automation."));
  const sources = await Promise.all(ids.map((entityId) => readAutomationSource(hass, entityId)));
  return ids.map((entityId, i) => {
    const state = hass.states[entityId];
    const config = sources[i].config;
    return { entityId, id: config?.id ?? state?.attributes.id, name: state?.attributes.friendly_name ?? config?.alias ?? entityId, config };
  });
};

/**
 * Configuration d'une automatisation. Juste après un enregistrement, HA recharge ses
 * automatisations en tâche de fond : la config chargée par l'entité (automation/config)
 * peut encore être l'ancienne. Celle du fichier (config/automation/config/<id>) est à jour ;
 * repli sur l'entité pour les automatisations hors de l'éditeur (YAML, paquets).
 */
export const readAutomationConfig = async (hass: HomeAssistant, entityId: string): Promise<Record<string, any> | undefined> =>
  (await readAutomationSource(hass, entityId)).config;

/**
 * Configuration et provenance : `fromFile` si elle vient du fichier de l'éditeur de HA
 * (automations.yaml), seule source que l'éditeur simple peut réécrire sans créer de doublon.
 * Le fichier n'est lu que par un administrateur : pour les autres, l'API répond 401, et HA
 * compte chaque 401 comme une connexion ratée (notifications, voire bannissement de l'IP).
 */
const readAutomationSource = async (
  hass: HomeAssistant,
  entityId: string,
): Promise<{ config?: Record<string, any>; fromFile: boolean }> => {
  const id = hass.states[entityId]?.attributes.id;
  if (isSafeId(id) && isAdmin(hass)) {
    try {
      const config = await hass.callApi<Record<string, any>>("GET", `config/automation/config/${encodeURIComponent(id)}`);
      if (config && typeof config === "object") return { config: { ...config, id: config.id ?? id }, fromFile: true };
    } catch {
      // Absente du fichier de l'éditeur : config chargée par l'entité.
    }
  }
  const config = await hass
    .callWS<{ config: Record<string, any> }>({ type: "automation/config", entity_id: entityId })
    .then((r) => r.config)
    .catch(() => undefined);
  return { config, fromFile: false };
};

/** Étiquette et catégorie « Dreame Control » (créées si besoin). */
const ensureOrganisation = async (hass: HomeAssistant): Promise<{ label: string; category: string }> => {
  const labels = await hass.callWS<Array<{ label_id: string; name: string }>>({ type: "config/label_registry/list" });
  const label =
    labels.find((l) => l.name === LABEL_NAME)?.label_id ??
    (await hass.callWS<{ label_id: string }>({ type: "config/label_registry/create", name: LABEL_NAME, icon: "mdi:robot-vacuum" })).label_id;
  const categories = await hass.callWS<Array<{ category_id: string; name: string }>>({ type: "config/category_registry/list", scope: "automation" });
  const category =
    categories.find((c) => c.name === LABEL_NAME)?.category_id ??
    (await hass.callWS<{ category_id: string }>({ type: "config/category_registry/create", scope: "automation", name: LABEL_NAME, icon: "mdi:robot-vacuum" })).category_id;
  return { label, category };
};

interface RegistryEntry {
  entity_id: string;
  platform: string;
  unique_id: string;
  labels?: string[];
  categories?: Record<string, string | null>;
}

/**
 * Attend l'entrée de registre d'une automatisation qui vient d'être enregistrée.
 * L'entité est repérée dans les états à jour (`current`, l'objet hass reçu à l'appel
 * ne change plus), puis lue seule avec entity_registry/get. Relecture complète du
 * registre seulement en dernier recours.
 */
const waitForEntry = async (hass: HomeAssistant, id: string, current?: () => HomeAssistant | undefined): Promise<RegistryEntry | undefined> => {
  for (let i = 0; i < 20; i++) {
    const states = (current?.() ?? hass).states;
    const entityId = Object.keys(states).find((e) => e.startsWith("automation.") && states[e].attributes.id === id);
    if (entityId) return hass.callWS<RegistryEntry>({ type: "config/entity_registry/get", entity_id: entityId });
    if (i === 10 || i === 19) {
      const entries = await hass.callWS<RegistryEntry[]>({ type: "config/entity_registry/list" });
      const found = entries.find((e) => e.platform === "automation" && e.unique_id === id);
      if (found) return found;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return undefined;
};

/** Rangement impossible : l'entité de l'automatisation n'est pas (encore) apparue. */
export const ORGANISE_ENTITY_NOT_FOUND = "automation entity not found";

/**
 * Range l'automatisation : étiquette « Dreame Control » ajoutée (les autres sont
 * gardées) et catégorie « Dreame Control » si elle n'en a pas déjà une.
 * @returns message d'erreur si le rangement a échoué (l'automatisation, elle, est enregistrée).
 */
const organise = async (hass: HomeAssistant, id: string, current?: () => HomeAssistant | undefined): Promise<string | undefined> => {
  try {
    const { label, category } = await ensureOrganisation(hass);
    const entry = await waitForEntry(hass, id, current);
    if (!entry) return ORGANISE_ENTITY_NOT_FOUND;
    const labels = entry.labels ?? [];
    const update: Record<string, unknown> = {};
    if (!labels.includes(label)) update.labels = [...labels, label];
    if (!entry.categories?.automation) update.categories = { ...entry.categories, automation: category };
    if (Object.keys(update).length) {
      await hass.callWS({ type: "config/entity_registry/update", entity_id: entry.entity_id, ...update });
    }
    return undefined;
  } catch (err) {
    return (err as { message?: string })?.message ?? String(err);
  }
};

/**
 * Enregistre puis range l'automatisation (à chaque enregistrement : rattrape
 * celles qui n'ont pas encore l'étiquette ou la catégorie).
 * @returns message si le rangement a échoué ; l'automatisation est enregistrée quand même
 *   (pas d'exception : un nouvel essai créerait un doublon).
 */
export const saveAutomation = async (
  hass: HomeAssistant,
  config: Record<string, unknown>,
  current?: () => HomeAssistant | undefined,
): Promise<string | undefined> => {
  await hass.callApi("POST", `config/automation/config/${encodeURIComponent(String(config.id))}`, config);
  return organise(hass, String(config.id), current);
};

export const deleteAutomation = (hass: HomeAssistant, id: string) =>
  hass.callApi("DELETE", `config/automation/config/${encodeURIComponent(id)}`);

/** Compteur : deux identifiants créés dans la même milliseconde (import) restent distincts. */
let idSeq = 0;
export const newAutomationId = () => `dreame_control_${Date.now().toString(36)}_${(idSeq++).toString(36)}`;

/** Ouvre l'éditeur d'automatisations de HA. */
export const openInHa = (id?: string) => {
  const path = id ? `/config/automation/edit/${encodeURIComponent(id)}` : "/config/automation/dashboard";
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
};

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
const ALL_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];
const weekdaysOf = (w: unknown): number[] => {
  const days = asList(w).map((d) => WEEKDAYS.indexOf(d)).filter((i) => i >= 0);
  return asList(w).length ? days : ALL_WEEKDAYS;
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

/** Étage comparé dans le modèle de la condition de carte (`… | int(-1) == 3`). */
function mapOfTemplate(template: unknown): number | undefined {
  const match = /==\s*(\d+)/.exec(String(template ?? ""));
  return match ? Number(match[1]) : undefined;
}

/**
 * Prochaine exécution d'une programmation simple, `undefined` si aucune.
 * @param timeZone fuseau de Home Assistant (celui où l'automatisation se déclenche).
 */
export const nextOccurrence = (s: SimpleSchedule, from = new Date(), timeZone?: string): Date | undefined =>
  s.timeEnabled ? nextAt([s.time, ...s.extraTimes], s.days, from, timeZone) : undefined;
