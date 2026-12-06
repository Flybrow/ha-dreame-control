// <dc-maintenance-section> : consommables (usure, temps restant, remise à zéro)
// et statistiques cumulées. Générique : un consommable = capteur « <x>_left »
// (+ « <x>_time_left », bouton « reset_<x> » s'ils existent).

import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { entityLabel, isUsable } from "./entity-controls";
import { SectionBase } from "./section";
import { sectionStyles } from "./styles";
import "./stats-chart";

const levelColor = (pct: number) =>
  pct > 30 ? "var(--success-color, #43a047)" : pct > 10 ? "var(--warning-color, #ffa600)" : "var(--error-color, #db4437)";

@customElement("dc-maintenance-section")
export class DcMaintenanceSection extends SectionBase {
  private _sensor(key: string) {
    const id = this.device?.entities.sensor?.[key];
    const obj = id ? this.hass?.states[id] : undefined;
    return isUsable(obj) ? obj : undefined;
  }

  /** Bouton de remise à zéro (ex. capteur « sensor_dirty » → bouton « reset_sensor »). */
  private _resetButton(prefix: string): string | undefined {
    const buttons = this.device?.entities.button ?? {};
    return buttons[`reset_${prefix}`] ?? buttons[`reset_${prefix.replace(/_dirty$/, "")}`];
  }

  private _reset(prefix: string, label: string): void {
    const id = this._resetButton(prefix);
    if (id && confirm(this.t("confirm_reset", { name: label }))) this.hass?.callService("button", "press", { entity_id: id });
  }

  private _renderConsumables() {
    const sensors = this.device?.entities.sensor ?? {};
    const prefixes = Object.keys(sensors)
      .filter((k) => k.endsWith("_left") && !k.endsWith("_time_left"))
      .map((k) => k.slice(0, -"_left".length));
    const items = prefixes
      .map((prefix) => ({ prefix, pct: this._sensor(`${prefix}_left`), time: this._sensor(`${prefix}_time_left`) }))
      // Seulement l'usure en % (pas les minutes de séchage « drying_left »).
      .filter((c) => c.pct?.attributes.unit_of_measurement === "%");
    if (!items.length) return nothing;
    return html`
      <div class="block">
      <h3 class="block-title">${this.t("consumables")}</h3>
      <div class="list">
        ${items.map(({ prefix, pct, time }) => {
          const value = Number(pct!.state);
          const label = entityLabel(pct!, this.device?.name);
          const canReset = !!this._resetButton(prefix);
          return html`<div class="item">
            <div class="grow">
              <div class="title">${label}</div>
              <div class="sub">${value} %${time ? ` · ${this.t("hours_left", { hours: time.state })}` : ""}</div>
              <div class="bar"><div style="width:${Math.max(0, Math.min(100, value))}%;background:${levelColor(value)}"></div></div>
            </div>
            ${canReset ? html`<button class="btn" @click=${() => this._reset(prefix, label)}>${this.t("reset")}</button>` : nothing}
          </div>`;
        })}
      </div>
      </div>
    `;
  }

  private _renderStats() {
    const lang = this.hass?.locale?.language ?? this.hass?.language;
    const area = this._sensor("total_cleaned_area");
    const time = this._sensor("total_cleaning_time");
    const count = this._sensor("cleaning_count");
    const first = this._sensor("first_cleaning_date");
    const stats = [
      area && { label: this.t("total_area"), value: `${Number(area.state).toLocaleString(lang)} m²` },
      time && { label: this.t("total_time"), value: `${Math.round(Number(time.state) / 60).toLocaleString(lang)} h` },
      count && { label: this.t("total_count"), value: Number(count.state).toLocaleString(lang) },
      first && { label: this.t("first_clean"), value: new Date(first.state).toLocaleDateString(lang) },
    ].filter(Boolean) as Array<{ label: string; value: string }>;
    if (!stats.length) return nothing;
    return html`
      <div class="block">
      <h3 class="block-title">${this.t("statistics")}</h3>
      <div class="stats">
        ${stats.map((s) => html`<div class="stat"><div class="sub hint">${s.label}</div><div class="value">${s.value}</div></div>`)}
      </div>
      </div>
    `;
  }

  render() {
    return html`${this._renderConsumables()}${this._renderStats()}
      <div class="block"><dc-stats-chart .hass=${this.hass} .device=${this.device}></dc-stats-chart></div>`;
  }

  static styles = sectionStyles;
}
