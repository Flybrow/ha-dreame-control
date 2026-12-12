// <dc-stats-chart> : activité par semaine ou par mois (statistiques longue durée de HA).

import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { errorText, isAdmin, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { legacyStatIds } from "./stats-rules";
import { langOf } from "./format";

type Metric = "total_cleaned_area" | "total_cleaning_time" | "cleaning_count";
type Period = "week" | "month";

interface Point {
  start: number;
  change: number;
}

const METRICS: Array<{ key: Metric; label: StringKey; unit: string; scale: number }> = [
  { key: "total_cleaned_area", label: "total_area", unit: "m²", scale: 1 },
  { key: "total_cleaning_time", label: "total_time", unit: "h", scale: 1 / 60 },
  { key: "cleaning_count", label: "total_count", unit: "", scale: 1 },
];

@customElement("dc-stats-chart")
export class DcStatsChart extends LitElement {
  /**
   * Unité affichée : celle du capteur pour les surfaces (m² ou ft² selon l'utilisateur,
   * statistiques enregistrées dans cette unité) ; heures traduites pour les durées
   * (statistiques demandées en minutes).
   */
  private _unit(metric: (typeof METRICS)[number]): string {
    if (metric.key === "total_cleaned_area") {
      const id = this.device?.entities.sensor?.total_cleaned_area;
      return (id && this.hass?.states[id]?.attributes.unit_of_measurement) || metric.unit;
    }
    if (metric.key === "total_cleaning_time") return this._t("unit_hours");
    return metric.unit;
  }

  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _metric: Metric = "total_cleaned_area";
  @state() private _period: Period = "week";
  @state() private _points?: Point[];
  /** Lecture des statistiques refusée (enregistreur indisponible…) : dit, pas un graphique vide. */
  @state() private _failed?: string;
  private _key = "";
  /** Identifiants Dreame Vacuum (historique plus long) tant que la bascule n'est pas faite. */
  @state() private _legacy?: Record<string, string>;
  private _legacyLoading = false;

  private _statId(): string | undefined {
    const own = this.device?.entities.sensor?.[this._metric];
    return this._legacy?.[this._metric] ?? own;
  }

  private _loadLegacy(): void {
    if (this._legacyLoading || !this.hass || !this.device) return;
    this._legacyLoading = true;
    // Plan de bascule réservé aux administrateurs : inutile de le demander pour les autres.
    if (!isAdmin(this.hass)) {
      this._legacy = {};
      return;
    }
    this.hass
      .callWS<{ available: boolean; renames?: Array<{ key: string; to: string }> }>({ type: "dreame_control/migration/plan", entry_id: this.device.entry_id })
      .then((plan) => (this._legacy = legacyStatIds(plan.renames)))
      .catch(() => (this._legacy = {}));
  }

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  protected willUpdate(): void {
    if (this._legacy === undefined) {
      this._loadLegacy();
      // Non-administrateur : rien à attendre (posé tout de suite), on continue. Sinon : la
      // réponse du plan relancera le rendu.
      if (this._legacy === undefined) return;
    }
    const id = this._statId();
    const key = `${id}:${this._period}`;
    if (!this.hass || !id || key === this._key) return;
    this._key = key;
    this._points = undefined;
    this._failed = undefined;
    const start = new Date();
    if (this._period === "week") start.setDate(start.getDate() - 7 * 12);
    else start.setMonth(start.getMonth() - 12);
    this.hass
      .callWS<Record<string, Array<{ start: number | string; change?: number }>>>({
        type: "recorder/statistics_during_period",
        start_time: start.toISOString(),
        statistic_ids: [id],
        period: this._period,
        types: ["change"],
        // Durées converties en minutes, quelle que soit l'unité d'affichage du capteur.
        units: { duration: "min" },
      })
      .then((res) => {
        // Réponse d'un ancien choix (métrique ou période changée entre-temps) : ignorée.
        if (this._key !== key) return;
        const data = (res[id] ?? []).map((p) => ({ start: new Date(p.start).getTime(), change: Math.max(0, p.change ?? 0) }));
        this._points = this._buckets(data);
      })
      .catch((err) => {
        if (this._key !== key) return;
        this._points = [];
        this._failed = errorText(err, this.hass);
      });
  }

  /** 12 périodes consécutives jusqu'à aujourd'hui, vides s'il n'y a pas de données. */
  private _buckets(data: Point[]): Point[] {
    const starts: number[] = [];
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    if (this._period === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    else d.setDate(1);
    for (let i = 0; i < 12; i++) {
      starts.unshift(d.getTime());
      if (this._period === "week") d.setDate(d.getDate() - 7);
      else d.setMonth(d.getMonth() - 1);
    }
    const next = (i: number) => starts[i + 1] ?? Infinity;
    return starts.map((start, i) => ({
      start,
      change: data.filter((p) => p.start >= start - 12 * 3600e3 && p.start < next(i) - 12 * 3600e3).reduce((a, p) => a + p.change, 0),
    }));
  }

  private _label(ts: number): string {
    const lang = langOf(this.hass);
    return new Date(ts).toLocaleDateString(lang, this._period === "week" ? { day: "numeric", month: "short" } : { month: "short" });
  }

  private _chart(points: Point[]) {
    const metric = METRICS.find((m) => m.key === this._metric)!;
    const unit = this._unit(metric);
    const values = points.map((p) => p.change * metric.scale);
    const max = Math.max(1, ...values);
    const total = values.reduce((a, b) => a + b, 0);
    const w = 320;
    const h = 120;
    const bw = w / Math.max(points.length, 1);
    const fmt = (v: number) => (metric.key === "total_cleaning_time" ? v.toFixed(1) : String(Math.round(v)));
    return html`
      <div class="total">${fmt(total)} ${unit} · ${this._t(this._period === "week" ? "last_12_weeks" : "last_12_months")}</div>
      <svg viewBox="0 0 ${w} ${h + 18}" class="chart" role="img" aria-label="${this._t(metric.label)} · ${fmt(total)} ${unit}">
        ${values.map((v, i) => {
          const bh = (v / max) * h;
          return svg`<g>
            <rect x=${i * bw + 3} y=${h - bh} width=${bw - 6} height=${Math.max(bh, 1)} rx="3" class="bar"><title>${this._t("label_value", { label: this._label(points[i].start), value: `${fmt(v)} ${unit}` })}</title></rect>
            ${i % 2 === 0 || points.length <= 6 ? svg`<text x=${i * bw + bw / 2} y=${h + 13} class="axis">${this._label(points[i].start)}</text>` : nothing}
          </g>`;
        })}
      </svg>
    `;
  }

  render() {
    const points = this._points;
    return html`
      <div class="row-label group">${this._t("activity")}</div>
      <div class="controls">
        <div class="segmented">
          ${METRICS.map(
            (m) =>
              html`<button class=${this._metric === m.key ? "on" : ""} aria-pressed=${this._metric === m.key ? "true" : "false"} @click=${() => (this._metric = m.key)}>
                ${this._t(m.label)}
              </button>`,
          )}
        </div>
        <div class="segmented">
          <button class=${this._period === "week" ? "on" : ""} aria-pressed=${this._period === "week" ? "true" : "false"} @click=${() => (this._period = "week")}>
            ${this._t("per_week")}
          </button>
          <button class=${this._period === "month" ? "on" : ""} aria-pressed=${this._period === "month" ? "true" : "false"} @click=${() => (this._period = "month")}>
            ${this._t("per_month")}
          </button>
        </div>
      </div>
      ${this._failed
        ? html`<div class="hint" role="alert">${this._t("error_prefix", { error: this._failed })}</div>`
        : points === undefined
        ? html`<div class="hint">…</div>`
        : points.some((p) => p.change > 0)
          ? this._chart(points)
          : html`<div class="hint">${this._t("no_stats")}</div>`}
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .group {
      font-size: 16px;
      font-weight: 500;
    }
    .controls {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .segmented {
      display: flex;
      flex-wrap: wrap;
      gap: 2px;
      padding: 2px;
      border-radius: 10px;
      background: rgba(127, 127, 127, 0.07);
      background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    }
    .segmented button {
      flex: 1 0 auto;
      padding: 6px 8px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
    }
    .segmented button.on {
      background: rgba(3, 169, 244, 0.24);
      background: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color, #fff));
      font-weight: 500;
    }
    .total {
      font-size: 14px;
      font-weight: 500;
    }
    .chart {
      width: 100%;
      height: auto;
      max-height: 220px;
    }
    .bar {
      fill: var(--primary-color);
    }
    .axis {
      font-size: 8px;
      text-anchor: middle;
      fill: var(--secondary-text-color);
    }
    .hint {
      font-size: 13px;
      color: var(--secondary-text-color);
    }
  `;
}
