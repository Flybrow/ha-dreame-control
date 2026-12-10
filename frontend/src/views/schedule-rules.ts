// Déclencheurs et conditions en plus de l'heure, pour l'éditeur simple du Planning.
//
// Chaque élément généré porte un repère relisible : `id` « dc:… » pour un déclencheur, `alias`
// « dc:… » pour une condition. Le type est dans le repère (« dc:if:numeric:0 ») : la relecture
// sait ce que l'éditeur a écrit, et tout autre contenu rend l'automatisation « avancée ».

import { awayTemplate, entitiesOfTemplate } from "./presence-rules";

/** Déclencheur ajouté par « Plus de déclencheurs ». */
export type ExtraTrigger = (
  /** La maison devient vide (même base que la présence : zone Maison ou entités choisies). */
  | { kind: "away"; minutes: number }
  /** Une entité passe à un état (pendant `minutes`, 0 = tout de suite). */
  | { kind: "state"; entity: string; to: string; minutes: number }
) & Disabled;

/**
 * Désactivé dans Home Assistant (« enabled: false ») : gardé avec l'élément lui-même, pas avec
 * son rang (retirer un élément ne doit pas en désactiver un autre).
 */
interface Disabled {
  off?: boolean;
}

/** Condition ajoutée par « Plus de conditions » (toutes doivent être vraies). */
export type ExtraCondition = (
  | { kind: "state"; entity: string; state: string; not: boolean }
  | { kind: "numeric"; entity: string; above: number | null; below: number | null }
  | { kind: "time"; after: string; before: string }
  /** Capteur « jour ouvré » (intégration Workday) allumé. */
  | { kind: "workday"; entity: string }
  /** Calendrier sans événement en cours. */
  | { kind: "calendar"; entity: string }
) & Disabled;

const disabled = (x: Disabled) => (x.off ? { enabled: false } : {});

/** « enabled » : absent ou booléen ; undefined si autre chose (forme non reconnue). */
const offOf = (raw: Record<string, any>): Disabled | undefined =>
  raw.enabled === undefined || raw.enabled === true ? {} : raw.enabled === false ? { off: true } : undefined;

export const TRIGGER_KINDS = ["time", "away", "state"] as const;
export const CONDITION_KINDS = ["state", "numeric", "time", "workday", "calendar"] as const;

const ENTITY_ID = /^[a-z_]+\.[a-z0-9_]+$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export const isEntityId = (v: unknown): v is string => typeof v === "string" && ENTITY_ID.test(v);

export const newTrigger = (kind: ExtraTrigger["kind"]): ExtraTrigger =>
  kind === "away" ? { kind, minutes: 10 } : { kind, entity: "", to: "", minutes: 0 };

export const newCondition = (kind: ExtraCondition["kind"]): ExtraCondition => {
  switch (kind) {
    case "state":
      return { kind, entity: "", state: "", not: false };
    case "numeric":
      return { kind, entity: "", above: null, below: null };
    case "time":
      return { kind, after: "08:00", before: "20:00" };
    default:
      return { kind, entity: "" };
  }
};

/** Élément complet (enregistrable). */
export const triggerValid = (t: ExtraTrigger): boolean =>
  t.kind === "away" ? Number.isInteger(t.minutes) && t.minutes >= 0 : isEntityId(t.entity) && t.to.trim() !== "" && Number.isInteger(t.minutes) && t.minutes >= 0;

export const conditionValid = (c: ExtraCondition): boolean => {
  switch (c.kind) {
    case "state":
      return isEntityId(c.entity) && c.state.trim() !== "";
    case "numeric":
      return isEntityId(c.entity) && (c.above !== null || c.below !== null) && (c.above === null || c.below === null || c.above < c.below);
    case "time":
      return HHMM.test(c.after) && HHMM.test(c.before) && c.after !== c.before;
    default:
      return isEntityId(c.entity);
  }
};

const forMinutes = (minutes: number) => (minutes > 0 ? { for: { minutes } } : {});

const minutesOf = (value: unknown): number | undefined => {
  if (value == null) return 0;
  if (typeof value === "object" && !Array.isArray(value)) {
    const v = value as Record<string, unknown>;
    if (Object.keys(v).some((k) => !["hours", "minutes", "seconds"].includes(k))) return undefined;
    const total = Number(v.hours ?? 0) * 60 + Number(v.minutes ?? 0) + Number(v.seconds ?? 0) / 60;
    return Number.isInteger(total) && total >= 0 ? total : undefined;
  }
  if (typeof value === "string" && /^\d{1,2}:\d{2}(:\d{2})?$/.test(value)) {
    const [h, m, s = 0] = value.split(":").map(Number);
    const total = h * 60 + m + s / 60;
    return Number.isInteger(total) ? total : undefined;
  }
  return undefined;
};

/** Déclencheurs générés (repère `id`). `presenceEntities` : base de « maison vide ». */
export const buildTriggers = (triggers: readonly ExtraTrigger[], presenceEntities: readonly string[]): Record<string, unknown>[] =>
  triggers.map((t, i) =>
    t.kind === "away"
      ? { id: "dc:away", trigger: "template", value_template: awayTemplate(presenceEntities), ...forMinutes(t.minutes), ...disabled(t) }
      : { id: `dc:state:${i}`, trigger: "state", entity_id: t.entity, to: t.to.trim(), ...forMinutes(t.minutes), ...disabled(t) },
  );

/** Conditions générées (repère `alias` « dc:if:<type>:<rang> »). */
export const buildConditions = (conditions: readonly ExtraCondition[]): Record<string, unknown>[] =>
  conditions.map((c, i) => ({ ...buildCondition(c, `dc:if:${c.kind}:${i}`), ...disabled(c) }));

const buildCondition = (c: ExtraCondition, alias: string): Record<string, unknown> => {
  switch (c.kind) {
    case "state": {
      const test = { condition: "state", entity_id: c.entity, state: c.state.trim() };
      return c.not ? { alias, condition: "not", conditions: [test] } : { alias, ...test };
    }
    case "numeric":
      return {
        alias,
        condition: "numeric_state",
        entity_id: c.entity,
        ...(c.above !== null ? { above: c.above } : {}),
        ...(c.below !== null ? { below: c.below } : {}),
      };
    case "time":
      return { alias, condition: "time", after: `${c.after}:00`, before: `${c.before}:00` };
    case "workday":
      return { alias, condition: "state", entity_id: c.entity, state: "on" };
    case "calendar":
      return { alias, condition: "state", entity_id: c.entity, state: "off" };
  }
};

/**
 * Relit un déclencheur généré ; undefined si ce n'est pas le nôtre ou s'il a été modifié d'une
 * façon que l'éditeur ne sait pas représenter (l'automatisation devient « avancée »).
 * `presence` reçoit les entités de « maison vide » du déclencheur (null : gabarit modifié).
 */
export const parseTrigger = (raw: Record<string, any>): { trigger: ExtraTrigger; presence?: string[] } | undefined => {
  const id = raw.id;
  const kind = raw.trigger ?? raw.platform;
  const minutes = minutesOf(raw.for);
  const off = offOf(raw);
  if (minutes === undefined || !off) return undefined;
  const allowed = (keys: string[]) => Object.keys(raw).every((k) => keys.includes(k));
  if (id === "dc:away" && kind === "template" && allowed(["id", "trigger", "platform", "value_template", "for", "enabled"])) {
    const presence = entitiesOfTemplate(raw.value_template);
    if (presence === null) return undefined;
    return { trigger: { kind: "away", minutes, ...off }, presence };
  }
  if (typeof id === "string" && /^dc:state:\d+$/.test(id) && kind === "state" && allowed(["id", "trigger", "platform", "entity_id", "to", "for", "enabled"])) {
    if (!isEntityId(raw.entity_id) || typeof raw.to !== "string" || !raw.to) return undefined;
    return { trigger: { kind: "state", entity: raw.entity_id, to: raw.to, minutes, ...off } };
  }
  return undefined;
};

/** Relit une condition générée (repère « dc:if:… ») ; undefined sinon. */
export const parseCondition = (raw: Record<string, any>): ExtraCondition | undefined => {
  const off = offOf(raw);
  const parsed = off && parseConditionBody(raw);
  return parsed && { ...parsed, ...off };
};

const parseConditionBody = (raw: Record<string, any>): ExtraCondition | undefined => {
  const match = /^dc:if:([a-z]+):\d+$/.exec(String(raw.alias ?? ""));
  if (!match) return undefined;
  const allowed = (keys: string[]) => Object.keys(raw).every((k) => ["alias", "condition", "enabled", ...keys].includes(k));
  switch (match[1]) {
    case "state": {
      if (raw.condition === "not") {
        const inner = Array.isArray(raw.conditions) && raw.conditions.length === 1 ? raw.conditions[0] : undefined;
        if (!allowed(["conditions"]) || !inner || inner.condition !== "state" || Object.keys(inner).some((k) => !["condition", "entity_id", "state"].includes(k))) return undefined;
        if (!isEntityId(inner.entity_id) || typeof inner.state !== "string") return undefined;
        return { kind: "state", entity: inner.entity_id, state: inner.state, not: true };
      }
      if (raw.condition !== "state" || !allowed(["entity_id", "state"]) || !isEntityId(raw.entity_id) || typeof raw.state !== "string") return undefined;
      return { kind: "state", entity: raw.entity_id, state: raw.state, not: false };
    }
    case "numeric": {
      const num = (v: unknown) => (v === undefined ? null : typeof v === "number" && Number.isFinite(v) ? v : undefined);
      const above = num(raw.above);
      const below = num(raw.below);
      if (raw.condition !== "numeric_state" || !allowed(["entity_id", "above", "below"]) || !isEntityId(raw.entity_id) || above === undefined || below === undefined) return undefined;
      if (above === null && below === null) return undefined;
      return { kind: "numeric", entity: raw.entity_id, above, below };
    }
    case "time": {
      const hhmm = (v: unknown) => (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d:00$/.test(v) ? v.slice(0, 5) : undefined);
      const after = hhmm(raw.after);
      const before = hhmm(raw.before);
      if (raw.condition !== "time" || !allowed(["after", "before"]) || !after || !before) return undefined;
      return { kind: "time", after, before };
    }
    case "workday":
    case "calendar": {
      const expected = match[1] === "workday" ? "on" : "off";
      if (raw.condition !== "state" || !allowed(["entity_id", "state"]) || !isEntityId(raw.entity_id) || raw.state !== expected) return undefined;
      return { kind: match[1], entity: raw.entity_id };
    }
  }
  return undefined;
};

/** Repère d'un déclencheur ou d'une condition générés par ce module. */
export const isExtraTriggerId = (id: unknown) => typeof id === "string" && (id === "dc:away" || /^dc:state:\d+$/.test(id));
export const isExtraConditionAlias = (alias: unknown) => typeof alias === "string" && /^dc:if:[a-z]+:\d+$/.test(alias);
