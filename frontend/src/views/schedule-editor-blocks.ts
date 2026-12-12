// Blocs « Quand » (nom, heures, jours, déclencheurs) et « Conditions » (présence, pas deux fois
// par jour, conditions ajoutées) de l'éditeur de programmation du Planning. Fonctions de rendu :
// le brouillon reste à la section (<dc-schedules-section>), modifié par ctx.patch.

import { html, nothing } from "lit";
import { icon, mdiClose } from "../icons";
import { type ForeignParts, type Presence, presencePatch, type SimpleSchedule } from "./automations";
import { describeCondition, describeTrigger, type DescribeContext } from "./automation-describe";
import { serverTimeZoneHint, weekdayNames } from "./format";
import { renderPresenceBasis, type ScheduleEditorCtx } from "./schedule-editor-parts";
import { renderCondition, renderEntityLists, renderTrigger, type ExtrasContext } from "./schedule-extras";
import { describeCtxOf } from "./schedule-summary";
import { conditionValid, triggerValid } from "./schedule-rules";
import { renderChoice, renderDayPicker, renderSwitch } from "./widgets";

/**
 * « Tout le monde part » sur une présence modifiée dans HA (remise par le choix de présence
 * après l'ajout) : l'éditeur ne saurait pas l'écrire, la programmation deviendrait « avancée ».
 */
export const awayOnCustomPresence = (d: SimpleSchedule) => d.presenceEntities === null && d.triggers.some((t) => t.kind === "away");

const extrasCtx = (ctx: ScheduleEditorCtx): ExtrasContext => ({ hass: ctx.hass, t: ctx.t, format: ctx.format, uid: "dc-sched" });

/** Ajouts faits dans HA : une ligne par élément, à modifier dans HA. */
const renderForeign = (ctx: ScheduleEditorCtx, items: Record<string, any>[] | undefined, describe: (raw: Record<string, any>, ctx: DescribeContext) => string) => {
  const describeCtx = describeCtxOf(ctx);
  // Désactivé dans HA : dit tel quel (sans effet), comme dans les autres vues.
  return (items ?? []).map(
    (raw) => html`<div class="hint foreign">${ctx.t("added_in_ha", { list: describe(raw, describeCtx) })}${raw.enabled === false ? ` · ${ctx.t("extra_off")}` : ""}</div>`,
  );
};

/** Nom, heures fixes, jours et déclencheurs. */
export function renderWhenBlock(ctx: ScheduleEditorCtx, d: SimpleSchedule, foreign: ForeignParts | undefined) {
  const { t, patch } = ctx;
  const extras = extrasCtx(ctx);
  const zone = serverTimeZoneHint(ctx.hass);
  return html`
    ${renderEntityLists(extras)}
    <input type="text" placeholder=${t("schedule_name")} aria-label=${t("schedule_name")} .value=${d.name} @input=${(e: Event) => patch({ name: (e.target as HTMLInputElement).value })} />
    <div class="group">${t("triggers_title")}</div>
    ${
      // Couper l'heure fixe n'a de sens qu'avec un autre déclencheur (on n'en ajoute plus ici).
      d.triggers.length || !d.timeEnabled
        ? html`<label class="check">${renderSwitch(d.timeEnabled, () => patch({ timeEnabled: !d.timeEnabled }), t("fixed_time"))} ${t("fixed_time")}</label>`
        : nothing
    }
    ${d.timeEnabled
      ? html`<div class="actions times">
          <input type="time" aria-label=${t("schedule_time")} .value=${d.time} @change=${(e: Event) => patch({ time: (e.target as HTMLInputElement).value })} />
          ${d.extraTimes.map(
            (time, i) => html`<span class="extra-time">
              <input
                type="time"
                aria-label=${t("schedule_time")}
                .value=${time}
                @change=${(e: Event) => patch({ extraTimes: d.extraTimes.map((x, j) => (j === i ? (e.target as HTMLInputElement).value : x)) })}
              />
              <button
                class="icon-button"
                title=${t("delete")}
                aria-label=${t("label_value", { label: t("delete"), value: time })}
                @click=${() => patch({ extraTimes: d.extraTimes.filter((_, j) => j !== i) })}
              >
                ${icon(mdiClose, 16)}
              </button>
            </span>`,
          )}
        </div>`
      : nothing}
    ${zone ? html`<div class="hint">${t("schedule_time_server", { zone })}</div>` : nothing}
    ${renderDayPicker(weekdayNames(ctx.hass), d.days, t("days"), (days) => patch({ days }))}
    ${d.triggers.length && d.days.length < 7 ? html`<div class="hint">${t("days_condition_hint")}</div>` : nothing}
    ${d.triggers.map((tr, i) =>
      renderTrigger(extras, tr, i, triggerValid(tr), (next) =>
        patch({ triggers: next ? d.triggers.map((x, j) => (j === i ? next : x)) : d.triggers.filter((_, j) => j !== i) }),
      ),
    )}
    ${renderForeign(ctx, foreign?.triggers, describeTrigger)}
    ${!d.timeEnabled && !d.triggers.length ? html`<div class="message">${t("no_trigger")}</div>` : nothing}
    ${awayOnCustomPresence(d) ? html`<div class="message">${t("away_custom_presence")}</div>` : nothing}
  `;
}

/**
 * Présence (sur quoi se base « maison vide », délai d'attente), pas deux fois par jour,
 * conditions ajoutées.
 * @param original programmation enregistrée (une condition de présence modifiée dans HA reste dans son mode)
 */
export function renderConditionsBlock(ctx: ScheduleEditorCtx, d: SimpleSchedule, foreign: ForeignParts | undefined, original: SimpleSchedule | undefined) {
  const { t, patch } = ctx;
  const extras = extrasCtx(ctx);
  return html`
    <div class="group">${t("conditions_title")}</div>
    ${renderChoice(
      nothing,
      t("presence"),
      [
        { value: "any" as Presence, label: t("presence_any") },
        { value: "skip" as Presence, label: t("presence_skip") },
        { value: "wait" as Presence, label: t("presence_wait") },
      ],
      d.presence,
      // Condition modifiée dans HA : gardée dans son mode, zone Maison dans un autre.
      (presence) => {
        const next = presencePatch(d, presence, original);
        if (next) patch(next);
      },
    )}
    ${d.presence !== "any" || d.triggers.some((tr) => tr.kind === "away") ? renderPresenceBasis(ctx, d) : nothing}
    ${d.presence === "wait"
      ? html`<label class="check">
          ${t("wait_up_to")}
          <select @change=${(e: Event) => patch({ waitHours: Number((e.target as HTMLSelectElement).value) })}>
            ${[...new Set([1, 2, 3, 4, 6, 8, 12, d.waitHours])].sort((a, b) => a - b).map((h) => html`<option value=${h} ?selected=${d.waitHours === h}>${t("hours_short", { count: h })}</option>`)}
          </select>
        </label>`
      : nothing}
    ${ctx.device?.entities.sensor?.cleaning_history
      ? html`<label class="check">${renderSwitch(d.notToday, () => patch({ notToday: !d.notToday }), t("not_today"))} ${t("not_today")}</label>`
      : nothing}
    ${d.conditions.map((c, i) =>
      renderCondition(extras, c, i, conditionValid(c), (next) =>
        patch({ conditions: next ? d.conditions.map((x, j) => (j === i ? next : x)) : d.conditions.filter((_, j) => j !== i) }),
      ),
    )}
    ${renderForeign(ctx, foreign?.conditions, describeCondition)}
  `;
}
