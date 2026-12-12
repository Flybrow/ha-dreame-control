// Parties autonomes de l'éditeur de programmation du Planning (<dc-schedules-section>) :
// base de « maison vide », réglages du robot appliqués avant le nettoyage, choix des zones
// nommées. Fonctions de rendu : l'état reste à la section, qui fournit le contexte.

import { html, nothing } from "lit";
import type { DeviceInfo } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import type { StringKey } from "../i18n";
import { icon, mdiClose } from "../icons";
import { zoneKey, zonesOf, type LocalFloor } from "../map/local-map";
import type { SimpleSchedule } from "./automations";
import { MAX_ZONES } from "./clean-section";
import { SCHEDULE_SELECTS, SCHEDULE_SWITCHES } from "./clean-settings";
import { entityLabel } from "./entity-controls";
import { presenceCandidates, presentNow } from "./presence-rules";
import { renderChoice } from "./widgets";

/** Ce que la section prête aux rendus de l'éditeur. */
export interface ScheduleEditorCtx {
  hass: HomeAssistant;
  device?: DeviceInfo;
  t(key: StringKey, vars?: Record<string, string | number>): string;
  /** État affiché d'une entité (traduit). */
  format(obj: HassEntity, state?: string): string;
  entity(platform: string, key: string): HassEntity | undefined;
  /** Modifie le brouillon de la programmation. */
  patch(patch: Partial<SimpleSchedule>): void;
}

/** Sur quoi se base « maison vide », ce qui l'empêche maintenant, et le choix des entités. */
export const renderPresenceBasis = (ctx: ScheduleEditorCtx, d: SimpleSchedule) => {
  const hass = ctx.hass;
  const chosen = d.presenceEntities;
  if (chosen === null) {
    return html`<div class="presence">
      <div class="hint">${ctx.t("presence_custom")}</div>
      <button class="btn" @click=${() => ctx.patch({ presenceEntities: [] })}>${ctx.t("presence_reset")}</button>
    </div>`;
  }
  const present = presentNow(hass, chosen);
  const candidates = presenceCandidates(hass).filter((c) => !chosen.includes(c.id));
  const nameOf = (id: string) => String(hass.states[id]?.attributes.friendly_name ?? id);
  return html`<div class="presence">
    <div class="hint">${ctx.t(chosen.length ? "presence_basis_entities" : "presence_basis_zone")}</div>
    <div class="hint now">${present.length ? ctx.t("presence_now_present", { names: present.join(", ") }) : ctx.t("presence_now_empty")}</div>
    ${chosen.length
      ? html`<div class="chips">
          ${chosen.map(
            (id) => html`<span class="chip">
              ${nameOf(id)}
              <button
                class="icon-button"
                title=${ctx.t("delete")}
                aria-label=${ctx.t("label_value", { label: ctx.t("delete"), value: nameOf(id) })}
                @click=${() => ctx.patch({ presenceEntities: chosen.filter((e) => e !== id) })}
              >
                ${icon(mdiClose, 16)}
              </button>
            </span>`,
          )}
        </div>`
      : nothing}
    ${candidates.length
      ? html`<select
          aria-label=${ctx.t("presence_add")}
          @change=${(e: Event) => {
            const select = e.target as HTMLSelectElement;
            if (select.value) ctx.patch({ presenceEntities: [...chosen, select.value] });
            select.value = "";
          }}
        >
          <option value="" selected>${ctx.t(chosen.length ? "presence_add" : "presence_choose")}</option>
          ${candidates.map((c) => html`<option value=${c.id}>${c.name} (${c.id})</option>`)}
        </select>`
      : nothing}
  </div>`;
};

/**
 * Réglages du robot que la programmation applique avant de nettoyer : ceux que ce modèle
 * propose (au moins deux choix). « Ne pas changer » par défaut ; un réglage enregistré
 * reste visible même si son entité est indisponible maintenant (serpillière retirée…).
 */
export const renderScheduleSettings = (ctx: ScheduleEditorCtx, d: SimpleSchedule, open: boolean) => {
  const keep = ctx.t("keep_setting");
  const set = (key: string, value: string | boolean | null) => {
    const settings = { ...d.settings };
    if (value === null) delete settings[key];
    else settings[key] = value;
    ctx.patch({ settings });
  };
  const rows = [
    ...SCHEDULE_SELECTS.map((key) => {
      const sel = ctx.entity("select", key);
      const saved = d.settings[key];
      // Liste de l'entité même indisponible maintenant (CleanGenius actif, serpillière retirée…) :
      // la programmation peut la régler plus tard ; HA garde les choix possibles.
      const options = (Array.isArray(sel?.attributes.options) ? (sel!.attributes.options as unknown[]) : []).filter(
        (o): o is string => typeof o === "string" && o !== "unavailable",
      );
      const choices = typeof saved === "string" && !options.includes(saved) ? [...options, saved] : options;
      if ((!sel && saved === undefined) || (choices.length < 2 && saved === undefined)) return nothing;
      return renderChoice(
        nothing,
        sel ? entityLabel(sel, ctx.device?.name) : key,
        [{ value: null as string | null, label: keep }, ...choices.map((o) => ({ value: o as string | null, label: sel ? ctx.format(sel, o) : o }))],
        typeof saved === "string" ? saved : null,
        (value) => set(key, value),
      );
    }),
    ...SCHEDULE_SWITCHES.map((key) => {
      const sw: HassEntity | undefined = ctx.entity("switch", key);
      const saved = d.settings[key];
      if (!sw && saved === undefined) return nothing;
      return renderChoice(
        nothing,
        sw ? entityLabel(sw, ctx.device?.name) : key,
        [
          { value: null as boolean | null, label: keep },
          { value: true as boolean | null, label: sw ? ctx.format(sw, "on") : "on" },
          { value: false as boolean | null, label: sw ? ctx.format(sw, "off") : "off" },
        ],
        typeof saved === "boolean" ? saved : null,
        (value) => set(key, value),
      );
    }),
  ].filter((r) => r !== nothing);
  if (!rows.length) return nothing;
  // Ouverte d'office si la programmation a des réglages (fixé à l'ouverture : remettre le dernier
  // à « Ne pas changer » ne la referme pas pendant qu'on s'en sert).
  return html`<details class="settings" ?open=${open}>
    <summary>${ctx.t("schedule_settings")}</summary>
    <div class="hint">${ctx.t("schedule_settings_hint")}</div>
    ${rows}
  </details>`;
};

/**
 * Choix des zones nommées de l'étage (5 au plus). Un nom gardé par la programmation mais
 * absent de l'étage (zone renommée ou supprimée) reste affiché, pour pouvoir le retirer :
 * le serveur refuserait sinon le nettoyage.
 */
export const renderNamedZonePicker = (ctx: ScheduleEditorCtx, d: SimpleSchedule, local: LocalFloor) => {
  const floor = zonesOf(local).map((z) => z.name);
  const known = new Set(floor.map(zoneKey));
  const missing = d.namedZones.filter((n) => !known.has(zoneKey(n)));
  const chosen = new Set(d.namedZones.map(zoneKey));
  const toggle = (name: string) =>
    ctx.patch({ namedZones: chosen.has(zoneKey(name)) ? d.namedZones.filter((n) => zoneKey(n) !== zoneKey(name)) : [...d.namedZones, name] });
  const full = d.namedZones.length >= MAX_ZONES;
  return html`<div class="hint">${ctx.t("select_named_zones")}</div>
    <div class="actions" role="group" aria-label=${ctx.t("mode_named_zones")}>
      ${[...floor, ...missing].map((name) => {
        const on = chosen.has(zoneKey(name));
        return html`<button class="btn ${on ? "primary" : "outline"}" aria-pressed=${on ? "true" : "false"} ?disabled=${!on && full} @click=${() => toggle(name)}>${name}</button>`;
      })}
    </div>
    ${missing.map((name) => html`<div class="message">${ctx.t("named_zone_missing", { zone: name })}</div>`)}`;
};
