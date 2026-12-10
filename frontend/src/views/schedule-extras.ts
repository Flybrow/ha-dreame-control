// Éditeur des déclencheurs et conditions ajoutés à une programmation du Planning
// (« Plus de déclencheurs », « Plus de conditions ») : une ligne par élément.

import { html, nothing, type TemplateResult } from "lit";
import type { HassEntity, HomeAssistant } from "../ha-types";
import type { StringKey } from "../i18n";
import { icon, mdiClose } from "../icons";
import { CONDITION_KINDS, newCondition, newTrigger, TRIGGER_KINDS, type ExtraCondition, type ExtraTrigger } from "./schedule-rules";

export interface ExtrasContext {
  hass: HomeAssistant;
  t(key: StringKey, vars?: Record<string, string | number>): string;
  format(obj: HassEntity, state?: string): string;
  /** Préfixe des listes de suggestions (identifiants uniques dans la racine fantôme). */
  uid: string;
}

const nameOf = (hass: HomeAssistant, id: string) => String(hass.states[id]?.attributes.friendly_name ?? id);

/** Entités proposées, triées par nom ; `filter` restreint (numériques, calendriers…). */
const entityOptions = (hass: HomeAssistant, filter: (e: HassEntity) => boolean) =>
  Object.values(hass.states)
    .filter(filter)
    .map((e) => ({ id: e.entity_id, name: nameOf(hass, e.entity_id) }))
    .sort((a, b) => a.name.localeCompare(b.name));

const isNumeric = (e: HassEntity) => e.attributes.unit_of_measurement != null || (e.state !== "" && Number.isFinite(Number(e.state)));
const isCalendar = (e: HassEntity) => e.entity_id.startsWith("calendar.");
/** Capteur de l'intégration Workday (attribut « workdays »). */
const isWorkday = (e: HassEntity) => e.entity_id.startsWith("binary_sensor.") && Array.isArray(e.attributes.workdays);

/** Exemple affiché dans le champ, selon les entités proposées. */
const PLACEHOLDER: Record<string, string> = { all: "light.…", numeric: "sensor.…", calendar: "calendar.…", workday: "binary_sensor.…" };

const LISTS: Record<string, (e: HassEntity) => boolean> = {
  all: () => true,
  numeric: isNumeric,
  calendar: isCalendar,
  workday: isWorkday,
};

/** Listes de suggestions d'entités (une fois par éditeur). */
export const renderEntityLists = (ctx: ExtrasContext) =>
  Object.entries(LISTS).map(
    ([key, filter]) => html`<datalist id="${ctx.uid}-${key}">${entityOptions(ctx.hass, filter).map((e) => html`<option value=${e.id}>${e.name}</option>`)}</datalist>`,
  );

/** États proposés pour une entité : options d'une liste, états usuels de son domaine, état actuel. */
const stateSuggestions = (hass: HomeAssistant, entityId: string): string[] => {
  const obj = hass.states[entityId];
  const domain = entityId.split(".")[0];
  const options = Array.isArray(obj?.attributes.options) ? (obj!.attributes.options as unknown[]).filter((o): o is string => typeof o === "string") : [];
  const usual: Record<string, string[]> = {
    binary_sensor: ["on", "off"],
    switch: ["on", "off"],
    light: ["on", "off"],
    input_boolean: ["on", "off"],
    fan: ["on", "off"],
    person: ["home", "not_home"],
    device_tracker: ["home", "not_home"],
    alarm_control_panel: ["disarmed", "armed_home", "armed_away", "armed_night", "armed_vacation", "triggered"],
    cover: ["open", "closed"],
    lock: ["locked", "unlocked"],
    media_player: ["playing", "paused", "idle", "off"],
    vacuum: ["docked", "cleaning", "returning", "idle", "paused", "error"],
    calendar: ["on", "off"],
  };
  return [...new Set([...options, ...(usual[domain] ?? []), ...(obj ? [obj.state] : [])])].filter((s) => s && s !== "unavailable" && s !== "unknown");
};

const stateList = (ctx: ExtrasContext, id: string, entity: string) =>
  html`<datalist id=${id}>
    ${stateSuggestions(ctx.hass, entity).map((s) => html`<option value=${s}>${ctx.hass.states[entity] ? ctx.format(ctx.hass.states[entity], s) : s}</option>`)}
  </datalist>`;

const field = (label: string, control: TemplateResult) => html`<label class="field"><span>${label}</span>${control}</label>`;

const entityInput = (ctx: ExtrasContext, list: string, value: string, onChange: (v: string) => void) =>
  html`<input
    type="text"
    list="${ctx.uid}-${list}"
    autocomplete="off"
    spellcheck="false"
    placeholder=${PLACEHOLDER[list] ?? "light.…"}
    .value=${value}
    @change=${(e: Event) => onChange((e.target as HTMLInputElement).value.trim())}
  />`;

const numberInput = (value: number | null, onChange: (v: number | null) => void, min?: number) =>
  html`<input
    type="number"
    step="any"
    min=${min ?? nothing}
    .value=${value === null ? "" : String(value)}
    @change=${(e: Event) => {
      const raw = (e.target as HTMLInputElement).value.trim();
      onChange(raw === "" || !Number.isFinite(Number(raw)) ? null : Number(raw));
    }}
  />`;

const minutesInput = (value: number, onChange: (v: number) => void) =>
  numberInput(value, (v) => onChange(v === null ? 0 : Math.max(0, Math.round(v))), 0);

const timeInput = (value: string, onChange: (v: string) => void) =>
  html`<input type="time" .value=${value} @change=${(e: Event) => onChange((e.target as HTMLInputElement).value)} />`;

/** Cadre d'un élément : type, contenu, bouton Retirer ; « désactivé dans HA » et « à compléter » dits en clair. */
const frame = (ctx: ExtrasContext, title: string, index: number, valid: boolean, off: boolean | undefined, body: TemplateResult, onRemove: () => void) =>
  html`<div class="extra ${valid ? "" : "invalid"}" role="group" aria-label=${title}>
    <div class="extra-head">
      <span>${title}</span>
      <button class="icon-button" title=${ctx.t("delete")} aria-label=${ctx.t("label_value", { label: ctx.t("delete"), value: `${title} ${index + 1}` })} @click=${onRemove}>
        ${icon(mdiClose, 18)}
      </button>
    </div>
    ${off ? html`<div class="hint">${ctx.t("extra_off")}</div>` : nothing}
    <div class="extra-body">${body}</div>
    ${valid ? nothing : html`<div class="hint warn">${ctx.t("extra_incomplete")}</div>`}
  </div>`;

export const renderTrigger = (ctx: ExtrasContext, trig: ExtraTrigger, index: number, valid: boolean, onChange: (t: ExtraTrigger | null) => void) => {
  const title = ctx.t(`trigger_kind_${trig.kind}` as StringKey);
  if (trig.kind === "away") {
    return frame(
      ctx,
      title,
      index,
      valid,
      trig.off,
      html`${field(ctx.t("field_after_minutes"), minutesInput(trig.minutes, (minutes) => onChange({ ...trig, minutes })))}
        <div class="hint">${ctx.t("trigger_away_hint")}</div>`,
      () => onChange(null),
    );
  }
  const states = `${ctx.uid}-tstate-${index}`;
  return frame(
    ctx,
    title,
    index,
    valid,
    trig.off,
    html`${field(ctx.t("field_entity"), entityInput(ctx, "all", trig.entity, (entity) => onChange({ ...trig, entity })))}
      ${field(
        ctx.t("field_to"),
        html`<input type="text" list=${states} autocomplete="off" .value=${trig.to} @change=${(e: Event) => onChange({ ...trig, to: (e.target as HTMLInputElement).value.trim() })} />`,
      )}
      ${stateList(ctx, states, trig.entity)}
      ${field(ctx.t("field_for_minutes"), minutesInput(trig.minutes, (minutes) => onChange({ ...trig, minutes })))}`,
    () => onChange(null),
  );
};

export const renderCondition = (ctx: ExtrasContext, cond: ExtraCondition, index: number, valid: boolean, onChange: (c: ExtraCondition | null) => void) => {
  const title = ctx.t(`cond_kind_${cond.kind}` as StringKey);
  const remove = () => onChange(null);
  switch (cond.kind) {
    case "state": {
      const states = `${ctx.uid}-cstate-${index}`;
      return frame(
        ctx,
        title,
        index,
        valid,
        cond.off,
        html`${field(ctx.t("field_entity"), entityInput(ctx, "all", cond.entity, (entity) => onChange({ ...cond, entity })))}
          <div class="inline">
            <select
              aria-label=${ctx.t("field_operator")}
              .value=${cond.not ? "ne" : "eq"}
              @change=${(e: Event) => onChange({ ...cond, not: (e.target as HTMLSelectElement).value === "ne" })}
            >
              <option value="eq">=</option>
              <option value="ne">≠</option>
            </select>
            ${field(
              ctx.t("field_state"),
              html`<input type="text" list=${states} autocomplete="off" .value=${cond.state} @change=${(e: Event) => onChange({ ...cond, state: (e.target as HTMLInputElement).value.trim() })} />`,
            )}
          </div>
          ${stateList(ctx, states, cond.entity)}`,
        remove,
      );
    }
    case "numeric":
      return frame(
        ctx,
        title,
        index,
        valid,
        cond.off,
        html`${field(ctx.t("field_entity"), entityInput(ctx, "numeric", cond.entity, (entity) => onChange({ ...cond, entity })))}
          <div class="inline">
            ${field(ctx.t("field_above"), numberInput(cond.above, (above) => onChange({ ...cond, above })))}
            ${field(ctx.t("field_below"), numberInput(cond.below, (below) => onChange({ ...cond, below })))}
          </div>`,
        remove,
      );
    case "time":
      return frame(
        ctx,
        title,
        index,
        valid,
        cond.off,
        html`<div class="inline">
          ${field(ctx.t("field_after"), timeInput(cond.after, (after) => onChange({ ...cond, after })))}
          ${field(ctx.t("field_before"), timeInput(cond.before, (before) => onChange({ ...cond, before })))}
        </div>`,
        remove,
      );
    case "workday":
    case "calendar": {
      const list = cond.kind;
      const none = !entityOptions(ctx.hass, LISTS[list]).length;
      return frame(
        ctx,
        title,
        index,
        valid,
        cond.off,
        html`${field(ctx.t("field_entity"), entityInput(ctx, list, cond.entity, (entity) => onChange({ ...cond, entity })))}
          ${none ? html`<div class="hint">${ctx.t(list === "workday" ? "no_workday_sensor" : "no_calendar")}</div>` : nothing}`,
        remove,
      );
    }
  }
};

/**
 * Menu « Plus de … » : un bouton qui déplie les types, un clic en ajoute un. Pas une liste
 * déroulante : au clavier, ses flèches ajouteraient un élément à chaque appui.
 */
const addMenu = <K extends string>(label: string, kinds: readonly K[], labelOf: (k: K) => string, onAdd: (k: K) => void) =>
  html`<details class="add-menu">
    <summary>+ ${label}</summary>
    <div class="add-items" role="group" aria-label=${label}>
      ${kinds.map(
        (k) =>
          html`<button
            class="btn outline"
            data-kind=${k}
            @click=${(e: Event) => {
              const details = (e.currentTarget as HTMLElement).closest("details");
              details?.removeAttribute("open");
              onAdd(k);
              // Le bouton disparaît en refermant le menu : le focus revient sur le menu.
              details?.querySelector("summary")?.focus();
            }}
          >
            ${labelOf(k)}
          </button>`,
      )}
    </div>
  </details>`;

/**
 * « Plus de déclencheurs » : une autre heure, ou un déclencheur ajouté. Un seul « tout le monde
 * part », et pas quand la présence a été modifiée dans HA (`awayAllowed` faux) : il suit la même
 * règle, que l'éditeur ne saurait alors pas écrire.
 */
export const renderAddTrigger = (ctx: ExtrasContext, triggers: readonly ExtraTrigger[], awayAllowed: boolean, onAdd: (kind: (typeof TRIGGER_KINDS)[number]) => void) =>
  addMenu(
    ctx.t("more_triggers"),
    TRIGGER_KINDS.filter((k) => k !== "away" || (awayAllowed && !triggers.some((t) => t.kind === "away"))),
    (k) => ctx.t(`trigger_kind_${k}` as StringKey),
    onAdd,
  );

export const renderAddCondition = (ctx: ExtrasContext, onAdd: (kind: ExtraCondition["kind"]) => void) =>
  addMenu(ctx.t("more_conditions"), CONDITION_KINDS, (k) => ctx.t(`cond_kind_${k}` as StringKey), onAdd);

export { newCondition, newTrigger };
