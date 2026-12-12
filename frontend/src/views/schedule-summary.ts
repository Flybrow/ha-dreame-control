// Résumé lisible d'une programmation du Planning (« lun., mar. · Salon, Cuisine · 2 passages »),
// des ajouts faits dans HA et des automatisations personnalisées.

import type { HassEntity, HomeAssistant } from "../ha-types";
import type { StringKey } from "../i18n";
import type { MapModel } from "../map/model";
import { allRoomsPasses, scheduleFloor, usesMap, type ForeignParts, type RobotAutomation, type SimpleSchedule } from "./automations";
import { describeAutomation, describeCondition, describeTrigger, type DescribeContext } from "./automation-describe";
import { weekdayNames } from "./format";
import { buildConditions, buildTriggers } from "./schedule-rules";

export interface SummaryCtx {
  hass?: HomeAssistant;
  t(key: StringKey, vars?: Record<string, string | number>): string;
  /** État affiché d'une entité (traduit). */
  format(obj: HassEntity, state?: string): string;
  model?: MapModel;
  /** Étages connus du robot. */
  floors: number[];
}

/** Pièces de l'étage affiché, dans leur ordre de nettoyage (masquées exclues). */
export const allRoomsOf = (model: MapModel | undefined): number[] =>
  [...(model?.rooms ?? [])].filter((r) => !r.hidden).sort((a, b) => a.order - b.order || a.id - b.id).map((r) => r.id);

/** Contexte du résumé lisible des déclencheurs et conditions. */
export const describeCtxOf = (ctx: Pick<SummaryCtx, "hass" | "t" | "format">): DescribeContext => {
  const hass = ctx.hass;
  return {
    t: ctx.t,
    name: (id) => String(hass?.states[id]?.attributes.friendly_name ?? id),
    state: (id, value) => (hass?.states[id] ? ctx.format(hass.states[id], value) : value),
    dayNames: weekdayNames(hass),
  };
};

/** Déclencheurs et conditions ajoutés, en clair (« ou quand … », « si … »). */
const extrasSummary = (ctx: SummaryCtx, s: SimpleSchedule): string[] => {
  const describe = describeCtxOf(ctx);
  return [
    ...(s.timeEnabled && s.extraTimes.length ? [ctx.t("desc_at", { times: s.extraTimes.join(", ") })] : []),
    // Désactivés dans HA : sans effet, pas résumés (comme pour les automatisations personnalisées).
    ...buildTriggers(s.triggers, s.presenceEntities ?? []).filter((t) => t.enabled !== false).map((t) => describeTrigger(t, describe)),
    ...buildConditions(s.conditions).filter((c) => c.enabled !== false).map((c) => describeCondition(c, describe)),
  ];
};

export function scheduleSummary(ctx: SummaryCtx, s: SimpleSchedule): string {
  const { t, model } = ctx;
  const names = weekdayNames(ctx.hass);
  const days = s.days.length === 7 ? t("every_day") : s.days.map((d) => names[d]).join(", ");
  // Pièces ou zones d'un autre étage : la programmation ne part que sur cette carte-là.
  const floor = scheduleFloor(s.mapId, model, ctx.floors);
  const otherFloor = usesMap(s) && floor != null && !!model && floor !== model.floorId;
  const otherMap = otherFloor ? t("schedule_other_map") : "";
  const what =
    s.mode === "rooms"
      ? // Autre étage : les numéros de pièce y désignent d'autres pièces, pas de noms trompeurs.
        s.rooms.map((id) => (otherFloor ? undefined : model?.rooms.find((r) => r.id === id)?.name) ?? `#${id}`).join(", ")
      : s.mode === "zone"
        ? t("zones_count", { count: s.zones.length })
        : s.mode === "named"
          ? s.namedZones.join(", ")
          : t("mode_all");
  const settings = Object.keys(s.settings).length + (s.suction ? 1 : 0);
  // Complet en plusieurs passages : pièces prises à l'enregistrement ; carte modifiée depuis
  // (pièce divisée, fusionnée, ajoutée) = à réenregistrer.
  const current = !otherFloor && allRoomsPasses(s) && model ? allRoomsOf(model) : undefined;
  const outdated = !!current && (current.length !== s.rooms.length || current.some((id) => !s.rooms.includes(id)));
  const extra = [
    outdated ? t("schedule_rooms_outdated") : "",
    s.repeats > 1 ? t("passes_count", { count: s.repeats }) : "",
    settings ? t("settings_count", { count: settings }) : "",
    s.presence === "skip" ? t("cond_away") : s.presence === "wait" ? t("cond_wait") : "",
    s.notToday ? t("cond_not_today") : "",
    otherMap,
    ...extrasSummary(ctx, s),
  ]
    .filter(Boolean)
    .join(" · ");
  return [days, what, extra].filter(Boolean).join(" · ");
}

/** Ajouts faits dans HA, en clair (« Ajouté dans HA : Conditions : … »). */
export function foreignSummary(ctx: SummaryCtx, foreign: ForeignParts | undefined): string {
  const described = foreign ? describeAutomation({ triggers: foreign.triggers, conditions: foreign.conditions }, describeCtxOf(ctx)) : "";
  return described ? ctx.t("added_in_ha", { list: described }) : "";
}

/** Automatisation personnalisée : ses déclencheurs et conditions en clair (lecture seule). */
export function advancedSummary(ctx: SummaryCtx, item: RobotAutomation): string {
  const described = describeAutomation(item.config, describeCtxOf(ctx));
  return described ? `${ctx.t("custom_short")} · ${described}` : ctx.t("advanced_automation");
}
