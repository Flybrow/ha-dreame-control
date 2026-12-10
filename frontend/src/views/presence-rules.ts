// Présence des programmations : sur quoi se base « maison vide ».
//
// Par défaut, la zone Maison de Home Assistant (zone.home) : son état est le nombre de
// personnes (entités person.*) à la maison. L'utilisateur peut choisir à la place des
// entités : personnes, traceurs, capteurs de présence / d'occupation / de mouvement.
// La maison est vide quand aucune n'indique une présence ; une entité inconnue ou
// indisponible compte comme une présence (dans le doute, pas de nettoyage).

import type { HassEntity, HomeAssistant } from "../ha-types";

/**
 * États qui empêchent de nettoyer : présent (home / on) ou inconnu. Recopiés dans le gabarit
 * reconnu par le serveur (control/schedules_api.py, ENTITIES_AWAY) : changer les deux ensemble.
 */
const PRESENT_STATES = ["home", "on", "unknown", "unavailable"];

/** Domaines proposés et classes de capteur binaire retenues. */
const DOMAINS = ["person", "device_tracker", "binary_sensor"];
const SENSOR_CLASSES = new Set(["presence", "occupancy", "motion"]);

const ENTITY_ID = /^[a-z_]+\.[a-z0-9_]+$/;

/** Gabarit « maison vide » de la zone Maison (présence inconnue = pas vide). */
export const ZONE_AWAY_TEMPLATE = "{{ states('zone.home') | int(-1) == 0 }}";
/** Gabarit des versions 1.0 à 1.2 (présence inconnue = maison vide) : remplacé au réenregistrement. */
export const OLD_ZONE_AWAY_TEMPLATE = "{{ states('zone.home') | int(0) == 0 }}";

const statesList = PRESENT_STATES.map((s) => `'${s}'`).join(", ");
const ENTITIES_TEMPLATE = new RegExp(
  `^\\{\\{ \\[([^\\]]*)\\] \\| map\\('states'\\) \\| select\\('in', \\[${statesList}\\]\\) \\| list \\| count == 0 \\}\\}$`,
);

/** Entités valides, sans doublon, dans l'ordre donné. */
export const cleanEntities = (entities: readonly string[]): string[] => [...new Set(entities.filter((e) => ENTITY_ID.test(e)))];

/** Gabarit vrai quand la maison est vide, d'après les entités (zone Maison si aucune). */
export const awayTemplate = (entities: readonly string[]): string => {
  const list = cleanEntities(entities);
  if (!list.length) return ZONE_AWAY_TEMPLATE;
  return `{{ [${list.map((e) => `'${e}'`).join(", ")}] | map('states') | select('in', [${statesList}]) | list | count == 0 }}`;
};

/**
 * Entités d'un gabarit « maison vide » écrit par Dreame Control : [] pour la zone Maison,
 * la liste pour des entités choisies, null pour un gabarit modifié dans Home Assistant.
 */
export const entitiesOfTemplate = (template: unknown): string[] | null => {
  if (template === ZONE_AWAY_TEMPLATE || template === OLD_ZONE_AWAY_TEMPLATE) return [];
  const match = typeof template === "string" ? ENTITIES_TEMPLATE.exec(template) : null;
  if (!match) return null;
  const list = match[1].split(",").map((s) => s.trim().replace(/^'(.*)'$/, "$1"));
  return list.length && list.every((e) => ENTITY_ID.test(e)) ? list : null;
};

/** Clés d'une condition de présence qui n'en changent pas le sens (gardées au réenregistrement). */
const NEUTRAL_KEYS = new Set(["alias", "enabled"]);
const onlyKeys = (condition: Record<string, any>, keys: string[]) =>
  Object.keys(condition).every((k) => NEUTRAL_KEYS.has(k) || keys.includes(k));

/**
 * Entités d'une condition « seulement si personne n'est là » (mêmes conventions) ; toute
 * clé de plus qui en change le sens (attribut, seuil haut…) la rend « modifiée dans HA ».
 */
export const entitiesOfCondition = (condition: Record<string, any>): string[] | null => {
  if (condition.condition === "numeric_state" && onlyKeys(condition, ["condition", "entity_id", "below"])) {
    return condition.entity_id === "zone.home" && condition.below === 1 ? [] : null;
  }
  if (condition.condition === "template" && onlyKeys(condition, ["condition", "value_template"])) {
    const list = entitiesOfTemplate(condition.value_template);
    return list && list.length ? list : null;
  }
  return null;
};

/** Condition de présence régénérée, en gardant ce qui n'en change pas le sens (désactivée dans HA…). */
export const replacePresenceCondition = (old: Record<string, any>, built: Record<string, any>): Record<string, any> => {
  return old.enabled === undefined ? built : { ...built, enabled: old.enabled };
};

/** L'entité indique-t-elle une présence (ou un état inconnu) ? */
export const isPresent = (obj: HassEntity | undefined): boolean => !obj || PRESENT_STATES.includes(obj.state);

const nameOf = (obj: HassEntity) => String(obj.attributes.friendly_name ?? obj.entity_id);

export interface Candidate {
  id: string;
  name: string;
}

/** Entités proposées : personnes, traceurs, capteurs de présence, d'occupation ou de mouvement. */
export const presenceCandidates = (hass: HomeAssistant): Candidate[] =>
  Object.values(hass.states)
    .filter((s) => {
      const domain = s.entity_id.split(".")[0];
      if (!DOMAINS.includes(domain)) return false;
      return domain !== "binary_sensor" || SENSOR_CLASSES.has(String(s.attributes.device_class));
    })
    .map((s) => ({ id: s.entity_id, name: nameOf(s) }))
    .sort((a, b) => DOMAINS.indexOf(a.id.split(".")[0]) - DOMAINS.indexOf(b.id.split(".")[0]) || a.name.localeCompare(b.name));

/**
 * Ce qui empêche de nettoyer maintenant : noms des personnes à la maison (zone Maison)
 * ou des entités choisies qui indiquent une présence.
 */
export const presentNow = (hass: HomeAssistant, entities: readonly string[]): string[] => {
  if (!entities.length) {
    return Object.values(hass.states)
      .filter((s) => s.entity_id.startsWith("person.") && s.state === "home")
      .map(nameOf);
  }
  return entities.filter((id) => isPresent(hass.states[id])).map((id) => (hass.states[id] ? nameOf(hass.states[id]) : id));
};
