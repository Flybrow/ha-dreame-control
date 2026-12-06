// <dc-status-header> : en-tête façon appli — robot et batterie, état, nettoyage
// en cours, prochain et dernier nettoyage, alertes d'entretien.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiAlertCircle, mdiCalendarClock, mdiHistoryTab, mdiWrench } from "../icons";
import { listRobotAutomations, nextOccurrence } from "./automations";
import { historyEntries } from "./history-data";
import "./robot-ring";
import type { Section } from "./sections";

/** Seuil d'usure à partir duquel un consommable est signalé (%). */
const WEAR_ALERT = 20;
/** Rafraîchissement de la prochaine programmation (ms). */
const NEXT_REFRESH = 5 * 60 * 1000;

@customElement("dc-status-header")
export class DcStatusHeader extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _next?: { date: Date; name: string };
  private _nextFor?: string;
  private _nextAt = 0;

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  private _lang() {
    return this.hass?.locale?.language ?? this.hass?.language;
  }

  protected willUpdate(): void {
    const id = this.device?.entry_id;
    if (!this.hass || !this.device || (id === this._nextFor && Date.now() - this._nextAt < NEXT_REFRESH)) return;
    this._nextFor = id;
    this._nextAt = Date.now();
    listRobotAutomations(this.hass, this.device)
      .then((items) => {
        const upcoming = items
          .filter((a) => a.enabled && a.simple)
          .map((a) => ({ date: nextOccurrence(a.simple!), name: a.name }))
          .filter((x): x is { date: Date; name: string } => !!x.date)
          .sort((a, b) => a.date.getTime() - b.date.getTime());
        this._next = upcoming[0];
      })
      .catch(() => (this._next = undefined));
  }

  private _open(section: Section): void {
    this.dispatchEvent(new CustomEvent("open-section", { detail: section, bubbles: true, composed: true }));
  }

  private _alerts(): Array<{ text: string; section: Section; error?: boolean }> {
    const hass = this.hass;
    const sensors = this.device?.entities.sensor ?? {};
    const alerts: Array<{ text: string; section: Section; error?: boolean }> = [];
    const error = sensors.error ? hass?.states[sensors.error] : undefined;
    if (error && !["no_error", "unavailable", "unknown"].includes(error.state)) {
      alerts.push({ text: hass?.formatEntityState?.(error) ?? error.state, section: "clean", error: true });
    }
    for (const [key, id] of Object.entries(sensors)) {
      if (!key.endsWith("_left") || key.endsWith("_time_left")) continue;
      const s = hass?.states[id];
      const value = Number(s?.state);
      if (s && !Number.isNaN(value) && value <= WEAR_ALERT) {
        const name = String(s.attributes.friendly_name ?? key).replace(`${this.device?.name} `, "");
        alerts.push({ text: `${name} ${value} %`, section: "maintenance" });
      }
    }
    return alerts;
  }

  render() {
    const id = this.device?.entities.vacuum && Object.values(this.device.entities.vacuum)[0];
    const vac = id ? this.hass?.states[id] : undefined;
    if (!vac) return nothing;
    const a = vac.attributes;
    const battery = Number(a.battery_level ?? a.battery ?? 0);
    const activity = vac.state === "cleaning" ? "cleaning" : vac.state === "error" ? "error" : a.charging || a.status === "charging" ? "charging" : "idle";
    const busy = ["cleaning", "paused", "returning"].includes(vac.state);
    const last = historyEntries(this.hass, this.device)[0];
    const lang = this._lang();
    const alerts = this._alerts();
    return html`
      <div class="hero">
        <dc-robot-ring .battery=${battery} .activity=${activity}></dc-robot-ring>
        <div class="state">
          <div class="big">${this.hass?.formatEntityState?.(vac) ?? vac.state}</div>
          <div class="sub">
            ${battery} %${busy && a.cleaned_area != null ? ` · ${a.cleaned_area} m²` : ""}${busy && a.cleaning_time != null ? ` · ${a.cleaning_time} min` : ""}
          </div>
        </div>
      </div>
      <div class="infos">
        <button class="info" @click=${() => this._open("schedules")}>
          ${icon(mdiCalendarClock, 18)}
          <span class="label">${this._t("next_clean")}</span>
          <span class="value">
            ${this._next
              ? this._next.date.toLocaleString(lang, { weekday: "short", hour: "2-digit", minute: "2-digit" })
              : this._t("none")}
          </span>
        </button>
        <button class="info" @click=${() => this._open("history")}>
          ${icon(mdiHistoryTab, 18)}
          <span class="label">${this._t("last_clean")}</span>
          <span class="value">
            ${last
              ? `${new Date(last.timestamp * 1000).toLocaleDateString(lang, { day: "numeric", month: "short" })} · ${last.area} · ${last.duration}`
              : this._t("none")}
          </span>
        </button>
        ${alerts.length
          ? alerts.map(
              (al) => html`<button class="info alert ${al.error ? "error" : ""}" @click=${() => this._open(al.section)}>
                ${icon(al.error ? mdiAlertCircle : mdiWrench, 18)}
                <span class="value">${al.text}</span>
              </button>`,
            )
          : html`<div class="info ok">${icon(mdiWrench, 18)}<span class="value">${this._t("all_good")}</span></div>`}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: flex;
      align-items: center;
      gap: 16px 24px;
      flex-wrap: wrap;
      padding: 12px 16px;
    }
    .hero {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .big {
      font-size: 24px;
      font-weight: 500;
      line-height: 1.2;
    }
    .sub {
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    .infos {
      flex: 1;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: flex-end;
      min-width: 0;
    }
    .info {
      display: grid;
      grid-template-columns: auto 1fr;
      grid-template-rows: auto auto;
      column-gap: 8px;
      align-items: center;
      padding: 8px 12px;
      border-radius: 12px;
      border: none;
      font: inherit;
      text-align: left;
      color: var(--primary-text-color);
      background: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
      cursor: pointer;
      min-width: 0;
    }
    .info .icon {
      grid-row: span 2;
      color: var(--secondary-text-color);
    }
    .label {
      font-size: 11px;
      color: var(--secondary-text-color);
    }
    .value {
      font-size: 13px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .alert,
    .ok {
      grid-template-rows: auto;
    }
    .alert .icon,
    .ok .icon {
      grid-row: auto;
    }
    .alert {
      background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
    }
    .alert .icon {
      color: var(--warning-color, #ffa600);
    }
    .alert.error {
      background: color-mix(in srgb, var(--error-color, #db4437) 16%, transparent);
    }
    .alert.error .icon {
      color: var(--error-color, #db4437);
    }
    .ok {
      cursor: default;
    }
    .ok .icon {
      color: var(--success-color, #43a047);
    }
    /* Écran étroit : informations en bande défilante sous l'état. */
    @media (max-width: 700px) {
      :host {
        gap: 12px;
      }
      .infos {
        flex-basis: 100%;
        flex-wrap: nowrap;
        overflow-x: auto;
        justify-content: flex-start;
        scrollbar-width: none;
      }
      .info {
        flex-shrink: 0;
      }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-status-header": DcStatusHeader;
  }
}
