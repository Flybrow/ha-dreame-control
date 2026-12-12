// Programmations : génération de l'automatisation (et fusion dans une existante).

import { type DeviceInfo } from "../api";
import { SCHEDULE_SELECTS, SCHEDULE_SWITCHES } from "./clean-settings";
import { awayTemplate, cleanEntities, entitiesOfCondition, entitiesOfTemplate, replacePresenceCondition, ZONE_AWAY_TEMPLATE } from "./presence-rules";
import { buildConditions, buildTriggers, isExtraConditionAlias, isExtraTriggerId } from "./schedule-rules";
import { WEEKDAYS } from "./days";
import { allRoomsPasses, LABEL_NAME, objectList, SETTING_ALIAS, type SimpleSchedule, usesMap } from "./automation-model";
import { foreignOf } from "./automation-parse";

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
  } else if (s.mode === "named" && s.namedZones.length) {
    actions.push({ alias: "dc:clean", action: "dreame_control.vacuum_clean_named_zone", target, data: { zone: s.namedZones, repeats: s.repeats } });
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
