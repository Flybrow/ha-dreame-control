// Résumé lisible des déclencheurs et conditions d'une automatisation Home Assistant
// (« à 10:00 », « quand Alarme passe à Armée », « si Batterie > 50 »…), en lecture seule.
// Sert au Planning : éléments ajoutés à une programmation, et automatisations personnalisées.

import type { StringKey } from "../i18n";
import { entitiesOfTemplate } from "./presence-rules";

export interface DescribeContext {
  t(key: StringKey, vars?: Record<string, string | number>): string;
  /** Nom affiché d'une entité (nom convivial, sinon identifiant). */
  name(entityId: string): string;
  /** État traduit d'une entité (« on » → « Activé »). */
  state(entityId: string, value: string): string;
  /** Noms courts des jours, lundi d'abord. */
  dayNames: readonly string[];
}

const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

const list = (value: unknown): any[] => (value == null ? [] : Array.isArray(value) ? value : [value]);

const hhmm = (v: unknown) => (typeof v === "string" && /^\d{2}:\d{2}(:\d{2})?$/.test(v) ? v.slice(0, 5) : String(v));

/** Durée HA (« 00:10:00 », secondes, { minutes… }) en minutes ; undefined si illisible. */
const durationMinutes = (v: unknown): number | undefined => {
  if (v == null) return undefined;
  if (typeof v === "number") return Math.round(v / 60);
  if (typeof v === "string") {
    // « -01:30:00 » : le signe porte sur toute la durée.
    const sign = v.trim().startsWith("-") ? -1 : 1;
    const parts = v.trim().replace(/^[-+]/, "").split(":").map(Number);
    if (parts.some((n) => !Number.isFinite(n))) return undefined;
    const [h = 0, m = 0, s = 0] = parts;
    return sign * Math.round(h * 60 + m + s / 60);
  }
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    return Math.round(Number(o.days ?? 0) * 1440 + Number(o.hours ?? 0) * 60 + Number(o.minutes ?? 0) + Number(o.seconds ?? 0) / 60);
  }
  return undefined;
};

const entities = (ctx: DescribeContext, v: unknown) => list(v).map((e) => ctx.name(String(e))).join(", ");

const stateOf = (ctx: DescribeContext, entity: unknown, value: unknown) =>
  list(value)
    .map((s) => ctx.state(String(list(entity)[0] ?? ""), String(s)))
    .join(" / ");

const withFor = (ctx: DescribeContext, text: string, raw: Record<string, any>) => {
  const minutes = durationMinutes(raw.for);
  return minutes ? ctx.t("desc_for", { text, duration: ctx.t("minutes_short", { count: minutes }) }) : text;
};

const days = (ctx: DescribeContext, v: unknown) =>
  list(v)
    .map((d) => ctx.dayNames[WEEKDAYS.indexOf(String(d))] ?? String(d))
    .join(", ");

/**
 * Déclencheur ou condition « par domaine » des versions récentes de HA
 * (« cover.shutter_is_open » avec une cible) : type et entités visées.
 */
const targeted = (ctx: DescribeContext, type: string, raw: Record<string, any>) => {
  const target = list(raw.target?.entity_id);
  return target.length ? `${type} (${entities(ctx, target)})` : type;
};

const sunEvent = (ctx: DescribeContext, event: unknown) => ctx.t(event === "sunset" ? "desc_sunset" : "desc_sunrise");

export function describeTrigger(raw: Record<string, any>, ctx: DescribeContext): string {
  const kind = raw?.trigger ?? raw?.platform;
  switch (kind) {
    case "time": {
      const text = ctx.t("desc_at", { times: list(raw.at).map(hhmm).join(", ") });
      return raw.weekday ? `${text} (${days(ctx, raw.weekday)})` : text;
    }
    case "state":
      return withFor(
        ctx,
        raw.to != null
          ? ctx.t("desc_trigger_state", { entity: entities(ctx, raw.entity_id), state: stateOf(ctx, raw.entity_id, raw.to) })
          : ctx.t("desc_trigger_changes", { entity: entities(ctx, raw.entity_id) }),
        raw,
      );
    case "numeric_state": {
      const entity = entities(ctx, raw.entity_id);
      const text =
        raw.above != null && raw.below != null
          ? ctx.t("desc_trigger_between", { entity, above: raw.above, below: raw.below })
          : raw.above != null
            ? ctx.t("desc_trigger_above", { entity, value: raw.above })
            : ctx.t("desc_trigger_below", { entity, value: raw.below });
      return withFor(ctx, text, raw);
    }
    case "template":
      return withFor(ctx, entitiesOfTemplate(raw.value_template) !== null ? ctx.t("desc_trigger_away") : ctx.t("desc_trigger_template"), raw);
    case "sun": {
      const minutes = durationMinutes(raw.offset);
      const text = ctx.t("desc_trigger_sun", { event: sunEvent(ctx, raw.event) });
      return minutes ? `${text} (${minutes < 0 ? "-" : "+"}${ctx.t("minutes_short", { count: Math.abs(minutes) })})` : text;
    }
    case "zone":
      return ctx.t(raw.event === "leave" ? "desc_trigger_zone_leave" : "desc_trigger_zone_enter", { entity: entities(ctx, raw.entity_id), zone: ctx.name(String(raw.zone)) });
    case "homeassistant":
      return ctx.t(raw.event === "shutdown" ? "desc_trigger_ha_stop" : "desc_trigger_ha_start");
    default:
      return ctx.t("desc_trigger_other", { type: targeted(ctx, String(kind ?? "?"), raw ?? {}) });
  }
}

export function describeCondition(raw: Record<string, any> | string, ctx: DescribeContext): string {
  // Notation courte de HA (« conditions: "{{ … }}" ») : un modèle.
  if (typeof raw === "string") return ctx.t("desc_cond_template");
  const alias = String(raw?.alias ?? "");
  // Conditions de l'éditeur simple dont le sens n'est pas lisible dans leur forme brute.
  if (/^dc:if:workday:/.test(alias)) return ctx.t("desc_cond_workday", { entity: ctx.name(String(raw.entity_id)) });
  if (/^dc:if:calendar:/.test(alias)) return ctx.t("desc_cond_calendar", { entity: ctx.name(String(raw.entity_id)) });
  if (alias === "dc:not_today") return ctx.t("cond_not_today");
  if (alias === "dc:map") return ctx.t("desc_cond_map");
  switch (raw?.condition) {
    case "state": {
      const entity = entities(ctx, raw.entity_id);
      return withFor(ctx, ctx.t("desc_cond_state", { entity, state: stateOf(ctx, raw.entity_id, raw.state) }), raw);
    }
    case "numeric_state": {
      const entity = entities(ctx, raw.entity_id);
      return raw.above != null && raw.below != null
        ? ctx.t("desc_cond_between", { entity, above: raw.above, below: raw.below })
        : raw.above != null
          ? ctx.t("desc_cond_above", { entity, value: raw.above })
          : ctx.t("desc_cond_below", { entity, value: raw.below });
    }
    case "time": {
      const parts: string[] = [];
      if (raw.after != null || raw.before != null) {
        parts.push(
          raw.after != null && raw.before != null
            ? ctx.t("desc_cond_time_between", { after: hhmm(raw.after), before: hhmm(raw.before) })
            : raw.after != null
              ? ctx.t("desc_cond_time_after", { time: hhmm(raw.after) })
              : ctx.t("desc_cond_time_before", { time: hhmm(raw.before) }),
        );
      }
      if (raw.weekday != null) parts.push(days(ctx, raw.weekday));
      return parts.join(", ") || ctx.t("desc_cond_other", { type: "time" });
    }
    case "sun": {
      const parts: string[] = [];
      if (raw.after) parts.push(ctx.t("desc_cond_sun_after", { event: sunEvent(ctx, raw.after) }));
      if (raw.before) parts.push(ctx.t("desc_cond_sun_before", { event: sunEvent(ctx, raw.before) }));
      return parts.join(", ") || ctx.t("desc_cond_other", { type: "sun" });
    }
    case "zone":
      return ctx.t("desc_cond_zone", { entity: entities(ctx, raw.entity_id), zone: ctx.name(String(raw.zone)) });
    case "template":
      return entitiesOfTemplate(raw.value_template) !== null ? ctx.t("cond_away") : ctx.t("desc_cond_template");
    case "not": {
      // « ≠ » de l'éditeur (une seule condition d'état) : « si X n'est pas Y ».
      const inner = list(raw.conditions);
      if (inner.length === 1 && inner[0]?.condition === "state" && inner[0].entity_id != null) {
        return ctx.t("desc_cond_state_not", { entity: entities(ctx, inner[0].entity_id), state: stateOf(ctx, inner[0].entity_id, inner[0].state) });
      }
      return ctx.t("desc_cond_not", { text: inner.map((c) => describeCondition(c, ctx)).join(` ${ctx.t("desc_or")} `) });
    }
    case "or":
      return `(${list(raw.conditions).map((c) => describeCondition(c, ctx)).join(` ${ctx.t("desc_or")} `)})`;
    case "and":
      return `(${list(raw.conditions).map((c) => describeCondition(c, ctx)).join(` ${ctx.t("desc_and")} `)})`;
    default:
      return ctx.t("desc_cond_other", { type: targeted(ctx, String(raw?.condition ?? "?"), raw ?? {}) });
  }
}

/** Résumé d'une automatisation : « Déclencheurs : … · Conditions : … » (éléments désactivés exclus). */
export function describeAutomation(config: Record<string, any> | undefined, ctx: DescribeContext): string {
  if (!config) return "";
  const active = (x: any) => x && x.enabled !== false;
  const triggers = list(config.triggers ?? config.trigger).filter(active);
  const conditions = list(config.conditions ?? config.condition).filter(active);
  const parts: string[] = [];
  if (triggers.length) parts.push(ctx.t("desc_triggers", { list: triggers.map((t) => describeTrigger(t, ctx)).join(` ${ctx.t("desc_or")} `) }));
  if (conditions.length) parts.push(ctx.t("desc_conditions", { list: conditions.map((c) => describeCondition(c, ctx)).join(` ${ctx.t("desc_and")} `) }));
  return parts.join(" · ");
}
