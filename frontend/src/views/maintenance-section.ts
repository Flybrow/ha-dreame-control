// <dc-maintenance-section> : consommables (usure, temps restant, remise à zéro)
// et statistiques cumulées. Générique : un consommable = capteur « <x>_left »
// (+ « <x>_time_left », bouton « reset_<x> » s'ils existent).

import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { wearThreshold, WEAR_THRESHOLD_CHANGED } from "../api";
import { entityLabel, isUsable } from "./entity-controls";
import { durationMinutes, formatDateTime, WEAR_THRESHOLD } from "./format";
import { SectionBase } from "./section";
import { sectionStyles } from "./styles";
import "./stats-chart";

/** Vert au-dessus de 3 × le seuil d'usure, orange jusqu'au seuil, rouge en dessous (même seuil que les alertes). */
const levelColor = (pct: number, threshold: number) =>
  pct > threshold * 3 ? "var(--success-color, #43a047)" : pct > threshold ? "var(--warning-color, #ffa600)" : "var(--error-color, #db4437)";

@customElement("dc-maintenance-section")
export class DcMaintenanceSection extends SectionBase {
  /** Seuil réglé dans les notifications (sinon celui par défaut). */
  @state() private _threshold = WEAR_THRESHOLD;
  private _thresholdFor?: string;

  /** Seuil modifié dans les notifications : relu sans attendre un nouvel affichage. */
  private _onThreshold = (ev: Event) => {
    if ((ev as CustomEvent<string>).detail !== this.device?.entry_id) return;
    this._thresholdFor = undefined;
    this.requestUpdate();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener(WEAR_THRESHOLD_CHANGED, this._onThreshold);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener(WEAR_THRESHOLD_CHANGED, this._onThreshold);
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate?.(changed);
    const entry = this.device?.entry_id;
    if (this.hass && entry && entry !== this._thresholdFor) {
      this._thresholdFor = entry;
      wearThreshold(this.hass, entry).then((v) => {
        if (this._thresholdFor === entry) this._threshold = v ?? WEAR_THRESHOLD;
      });
    }
  }
  private _sensor(key: string) {
    const id = this.device?.entities.sensor?.[key];
    const obj = id ? this.hass?.states[id] : undefined;
    // Mesure pas encore connue (« unknown ») : rien plutôt que « NaN » ou « Invalid Date ».
    return isUsable(obj) && obj.state !== "unknown" ? obj : undefined;
  }

  /** Bouton de remise à zéro (ex. capteur « sensor_dirty » → bouton « reset_sensor »). */
  private _resetButton(prefix: string): string | undefined {
    const buttons = this.device?.entities.button ?? {};
    return buttons[`reset_${prefix}`] ?? buttons[`reset_${prefix.replace(/_dirty$/, "")}`];
  }

  private _reset(prefix: string, label: string): void {
    const id = this._resetButton(prefix);
    if (id && confirm(this.t("confirm_reset", { name: label }))) this.hass?.callService("button", "press", { entity_id: id }).catch(() => undefined);
  }

  private _renderConsumables() {
    const sensors = this.device?.entities.sensor ?? {};
    const prefixes = Object.keys(sensors)
      .filter((k) => k.endsWith("_left") && !k.endsWith("_time_left"))
      .map((k) => k.slice(0, -"_left".length));
    const items = prefixes
      .map((prefix) => ({ prefix, pct: this._sensor(`${prefix}_left`), time: this._sensor(`${prefix}_time_left`) }))
      // Seulement l'usure en % (pas les minutes de séchage « drying_left »).
      .filter((c) => c.pct?.attributes.unit_of_measurement === "%" && Number.isFinite(Number(c.pct.state)));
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
              <div class="sub">${value} %${time && durationMinutes(time) !== undefined ? ` · ${this.t("hours_left", { hours: Math.round(durationMinutes(time)! / 60) })}` : ""}</div>
              <div class="bar"><div style="width:${Math.max(0, Math.min(100, value))}%;background:${levelColor(value, this._threshold)}"></div></div>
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
    // Unité d'affichage du capteur respectée (minutes par défaut, heures si l'utilisateur l'a changée).
    const minutes = durationMinutes(time);
    const count = this._sensor("cleaning_count");
    const firstSensor = this._sensor("first_cleaning_date");
    const firstDate = firstSensor ? new Date(firstSensor.state) : undefined;
    const first = firstDate && !Number.isNaN(firstDate.getTime()) ? firstDate : undefined;
    const areaValue = Number(area?.state);
    const countValue = Number(count?.state);
    const stats = [
      // Unité du capteur (m² ou ft² selon le choix de l'utilisateur).
      area && Number.isFinite(areaValue) && { label: this.t("total_area"), value: `${areaValue.toLocaleString(lang)} ${area.attributes.unit_of_measurement ?? "m²"}` },
      minutes !== undefined && { label: this.t("total_time"), value: this.t("hours_short", { count: Math.round(minutes / 60).toLocaleString(lang) }) },
      count && Number.isFinite(countValue) && { label: this.t("total_count"), value: countValue.toLocaleString(lang) },
      first && { label: this.t("first_clean"), value: formatDateTime(this.hass, first, { dateStyle: "medium" }) },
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
