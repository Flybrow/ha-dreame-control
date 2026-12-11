// <dc-status-card> : état du robot (anneau, batterie, surface, durée, progression).

import { LitElement, css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import type { CleaningProgress } from "./progress";
import "./robot-ring";
import { cardStyles, vacuumOf } from "./overview-shared";

// --- État ----------------------------------------------------------------------

@customElement("dc-status-card")
export class DcStatusCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  @property({ attribute: false }) progress?: CleaningProgress;

  /** Nettoyage en cours : barre d'avancement, surface restante, pièces (✓ terminées, ● en cours). */
  private _renderProgress(p: CleaningProgress) {
    const t = (k: StringKey, vars?: Record<string, string | number>) => localize(this.hass, k, vars);
    const pct = p.ratio !== undefined ? Math.round(p.ratio * 100) : undefined;
    const remaining = Math.max(0, Math.round(p.total - p.cleaned));
    return html`<div class="progress">
      <div class="progress-head">
        <span>${t("progress_title")}</span>
        <span class="sub">
          ${pct !== undefined ? html`<b>${pct} %</b> · ${t("progress_remaining", { area: remaining })}` : html`${p.cleaned} m²`}
        </span>
      </div>
      ${pct !== undefined ? html`<div class="bar"><div style="width:${pct}%"></div></div>` : nothing}
      ${p.rooms.length
        ? html`<div class="rooms">
            ${p.rooms.map(
              (r) => html`<span class="room ${r.state}">
                ${r.state === "done" ? "✓ " : r.state === "current" ? html`<i class="dot"></i>` : nothing}${r.name}
              </span>`,
            )}
          </div>`
        : nothing}
    </div>`;
  }

  render() {
    const vac = vacuumOf(this.hass, this.device);
    if (!vac) return nothing;
    const a = vac.attributes;
    const battery = Number(a.battery_level ?? a.battery ?? 0);
    const activity = vac.state === "cleaning" ? "cleaning" : vac.state === "error" ? "error" : a.charging || a.status === "charging" ? "charging" : "idle";
    const t = (k: StringKey) => localize(this.hass, k);
    return html`
      <div class="hero">
        <dc-robot-ring .battery=${battery} .activity=${activity}></dc-robot-ring>
        <div class="grow">
          <div class="name">${this.device?.name}</div>
          <div class="big">${this.hass?.formatEntityState?.(vac) ?? vac.state}</div>
        </div>
      </div>
      <div class="stats">
        <div><span class="num">${battery}</span><span class="unit">%</span><div class="label">${t("battery")}</div></div>
        <div><span class="num">${a.cleaned_area ?? 0}</span><span class="unit">m²</span><div class="label">${t("area")}</div></div>
        <div><span class="num">${a.cleaning_time ?? 0}</span><span class="unit">min</span><div class="label">${t("duration")}</div></div>
      </div>
      ${this.progress ? this._renderProgress(this.progress) : nothing}
    `;
  }

  static styles = [
    cardStyles,
    css`
      .hero {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .name {
        font-size: 13px;
        color: var(--secondary-text-color);
      }
      .big {
        font-size: 22px;
        font-weight: 500;
        line-height: 1.25;
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid var(--divider-color);
        text-align: center;
      }
      .stats > div + div {
        border-left: 1px solid var(--divider-color);
      }
      .num {
        font-size: 22px;
        font-weight: 500;
      }
      .unit {
        margin-left: 2px;
        font-size: 13px;
        color: var(--secondary-text-color);
      }
      .progress {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid var(--divider-color);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .progress-head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
      }
      .progress-head .sub {
        font-weight: 400;
        color: var(--secondary-text-color);
      }
      .bar {
        height: 6px;
        border-radius: 3px;
        background: rgba(3, 169, 244, 0.18);
        background: color-mix(in srgb, var(--primary-color) 18%, transparent);
        overflow: hidden;
      }
      .bar > div {
        height: 100%;
        border-radius: 3px;
        background: var(--primary-color);
        transition: width 0.6s ease;
      }
      .rooms {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .room {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 10px;
        border-radius: 12px;
        font-size: 12px;
        border: 1px solid var(--divider-color);
        color: var(--secondary-text-color);
      }
      .room.done {
        color: var(--success-color, #43a047);
        border-color: rgba(67, 160, 71, 0.4);
        border-color: color-mix(in srgb, var(--success-color, #43a047) 40%, transparent);
      }
      .room.current {
        color: var(--primary-color);
        border-color: var(--primary-color);
        font-weight: 500;
      }
      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-status-card": DcStatusCard;
  }
}
