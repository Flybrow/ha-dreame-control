// Cartes de la colonne « Contrôle » de la console :
// <dc-status-card> état du robot, <dc-agenda-card> prochain / dernier nettoyage,
// <dc-care-card> alertes d'entretien.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { vacuumEntityOf, wearThreshold, WEAR_THRESHOLD_CHANGED, type DeviceInfo } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiAlertCircle, mdiCalendarClock, mdiCheckCircle, mdiChevronRight, mdiHistoryTab, mdiWrench } from "../icons";
import { listRobotAutomations, mapOfConfig, nextFromConfig, nextOccurrence, SCHEDULES_CHANGED, usesMap } from "./automations";
import { formatDateTime, WEAR_THRESHOLD } from "./format";
import { historyEntries } from "./history-data";
import type { CleaningProgress } from "./progress";
import "./robot-ring";
import { nextRobotRun, robotTasks } from "./robot-schedules";
import { stationAlerts } from "./station-rules";
import type { Section } from "./sections";

/** Rafraîchissement de la prochaine programmation (ms). */
const NEXT_REFRESH = 5 * 60 * 1000;

const cardStyles = css`
  :host {
    display: block;
    padding: 16px;
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--ha-card-background, var(--card-background-color, #fff));
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    box-shadow: var(--ha-card-box-shadow, none);
    color: var(--primary-text-color);
  }
  h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
    font-size: 16px;
    font-weight: 500;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 10px 4px;
    border: none;
    border-top: 1px solid var(--divider-color);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .row:first-of-type {
    border-top: none;
  }
  .row .icon {
    color: var(--secondary-text-color);
    flex-shrink: 0;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .label {
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .value {
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const vacuumOf = (hass?: HomeAssistant, device?: DeviceInfo): HassEntity | undefined => {
  const id = device && vacuumEntityOf(device);
  return id ? hass?.states[id] : undefined;
};

/** Fuseau reconnu par le navigateur, sinon undefined (valeur du robot inattendue). */
const knownZone = (zone: unknown): string | undefined => {
  if (typeof zone !== "string" || !zone) return undefined;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return zone;
  } catch {
    return undefined;
  }
};

const openSection = (el: HTMLElement, section: Section) =>
  el.dispatchEvent(new CustomEvent("open-section", { detail: section, bubbles: true, composed: true }));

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

// --- Agenda --------------------------------------------------------------------

@customElement("dc-agenda-card")
export class DcAgendaCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  /** Prochaine programmation Home Assistant (lue par le serveur). */
  @state() private _next?: { date: Date; name: string };
  /** Prochaine programmation du robot, recalculée quand son attribut change ou chaque minute. */
  private _robotNext?: { date: Date; name: string };
  private _robotFor?: HassEntity;
  private _robotAt = 0;
  private _nextFor?: string;
  private _nextAt = 0;
  private _nextSeq = 0;

  /** Programmation enregistrée ou supprimée : relue tout de suite (pas d'attente du cache). */
  private _invalidate = () => {
    this._nextAt = 0;
    this.requestUpdate();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener(SCHEDULES_CHANGED, this._invalidate);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener(SCHEDULES_CHANGED, this._invalidate);
  }

  protected willUpdate(): void {
    this._updateRobotNext();
    const id = this.device?.entry_id;
    if (!this.hass || !this.device || (id === this._nextFor && Date.now() - this._nextAt < NEXT_REFRESH)) return;
    this._nextFor = id;
    this._nextAt = Date.now();
    const seq = ++this._nextSeq;
    listRobotAutomations(this.hass, this.device)
      .then((items) => {
        // Autre robot, ou relecture plus récente déjà partie : réponse ignorée.
        if (this.device?.entry_id !== id || seq !== this._nextSeq) return;
        // Pièces ou zones d'un autre étage : la programmation ne partira pas (condition de carte).
        const floor = vacuumOf(this.hass, this.device)?.attributes.selected_map_id;
        const onFloor = (s: NonNullable<(typeof items)[number]["simple"]>) =>
          !usesMap(s) || s.mapId == null || floor == null || s.mapId === Number(floor);
        const zone = this.hass?.config?.time_zone;
        // Simple : son modèle ; personnalisée (modifiée dans HA) : ses déclencheurs à heure fixe.
        const next = (a: (typeof items)[number]): Date | undefined => {
          if (a.simple) return onFloor(a.simple) ? nextOccurrence(a.simple, new Date(), zone) : undefined;
          // Non-administrateur : vue réduite envoyée par le serveur.
          const config = a.config ?? a.agenda;
          if (!config) return undefined;
          const map = mapOfConfig(config);
          return map == null || floor == null || map === Number(floor) ? nextFromConfig(config, new Date(), zone) : undefined;
        };
        this._next = items
          .filter((a) => a.enabled)
          .map((a) => ({ date: next(a), name: a.name }))
          .filter((x): x is { date: Date; name: string } => !!x.date)
          .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
      })
      .catch(() => {
        if (seq === this._nextSeq) this._next = undefined;
      });
  }

  /** Programmations enregistrées dans le robot : elles partent aussi sans Home Assistant. */
  private _updateRobotNext(): void {
    const vacuum = vacuumOf(this.hass, this.device);
    if (vacuum === this._robotFor && Date.now() - this._robotAt < 60_000 && (!this._robotNext || this._robotNext.date.getTime() > Date.now())) return;
    this._robotFor = vacuum;
    this._robotAt = Date.now();
    const floor = Number(vacuum?.attributes.selected_map_id) || undefined;
    // Fuseau du robot (il compte l'heure) ; non reconnu, celui de Home Assistant.
    const timeZone = knownZone(vacuum?.attributes.timezone) ?? this.hass?.config?.time_zone;
    const name = localize(this.hass, "edit_robot_schedule");
    this._robotNext = (robotTasks(vacuum) ?? [])
      .map((task) => ({ date: nextRobotRun(task, floor, new Date(), timeZone), name }))
      .filter((x): x is { date: Date; name: string } => !!x.date)
      .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
  }

  render() {
    const t = (k: StringKey) => localize(this.hass, k);
    const last = historyEntries(this.hass, this.device)[0];
    const next = [this._next, this._robotNext].filter((x) => !!x).sort((a, b) => a!.date.getTime() - b!.date.getTime())[0];
    return html`
      <h3>${t("agenda")}</h3>
      <button class="row" @click=${() => openSection(this, "schedules")}>
        ${icon(mdiCalendarClock)}
        <div class="grow">
          <div class="label">${t("next_clean")}</div>
          <div class="value">
            ${next
              ? `${formatDateTime(this.hass, next.date, { weekday: "long", hour: "2-digit", minute: "2-digit" })} · ${next.name}`
              : t("none")}
          </div>
        </div>
        ${icon(mdiChevronRight)}
      </button>
      <button class="row" @click=${() => openSection(this, "history")}>
        ${icon(mdiHistoryTab)}
        <div class="grow">
          <div class="label">${t("last_clean")}</div>
          <div class="value">
            ${last
              ? `${formatDateTime(this.hass, last.timestamp, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${last.area} · ${last.duration}`
              : t("none")}
          </div>
        </div>
        ${icon(mdiChevronRight)}
      </button>
    `;
  }

  static styles = cardStyles;
}

// --- Entretien -----------------------------------------------------------------

@customElement("dc-care-card")
export class DcCareCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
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

  protected willUpdate(): void {
    const entry = this.device?.entry_id;
    if (this.hass && entry && entry !== this._thresholdFor) {
      this._thresholdFor = entry;
      wearThreshold(this.hass, entry).then((v) => {
        if (this._thresholdFor === entry) this._threshold = v ?? WEAR_THRESHOLD;
      });
    }
  }

  private _alerts(): Array<{ text: string; error: boolean; section?: Section }> {
    const sensors = this.device?.entities.sensor ?? {};
    const alerts: Array<{ text: string; error: boolean; section?: Section }> = [];
    const error = sensors.error ? this.hass?.states[sensors.error] : undefined;
    if (error && !["no_error", "unavailable", "unknown"].includes(error.state)) {
      alerts.push({ text: this.hass?.formatEntityState?.(error) ?? error.state, error: true });
    }
    // Station : réservoir vide ou plein, sac à vérifier, détergent bas (modèles équipés).
    const refill = this.device?.entities.switch?.auto_water_refilling;
    const autoRefill = !!refill && this.hass?.states[refill]?.state === "on";
    for (const id of stationAlerts(sensors, (entityId) => this.hass?.states[entityId]?.state, autoRefill)) {
      const s = this.hass!.states[id];
      const name = String(s.attributes.friendly_name ?? id).replace(`${this.device?.name} `, "");
      alerts.push({ text: `${name} · ${this.hass?.formatEntityState?.(s) ?? s.state}`, error: false, section: "settings" });
    }
    for (const [key, id] of Object.entries(sensors)) {
      if (!key.endsWith("_left") || key.endsWith("_time_left")) continue;
      const s = this.hass?.states[id];
      const value = Number(s?.state);
      if (s?.attributes.unit_of_measurement === "%" && !Number.isNaN(value) && value <= this._threshold) {
        alerts.push({ text: `${String(s.attributes.friendly_name ?? key).replace(`${this.device?.name} `, "")} · ${value} %`, error: false });
      }
    }
    return alerts;
  }

  render() {
    const t = (k: StringKey) => localize(this.hass, k);
    const alerts = this._alerts();
    return html`
      <h3>${t("section_maintenance")}</h3>
      ${alerts.length
        ? alerts.map(
            (a) => html`<button class="row" @click=${() => openSection(this, a.section ?? (a.error ? "clean" : "maintenance"))}>
              <span class=${a.error ? "err" : "warn"}>${icon(a.error ? mdiAlertCircle : mdiWrench)}</span>
              <div class="grow value">${a.text}</div>
              ${icon(mdiChevronRight)}
            </button>`,
          )
        : html`<button class="row" @click=${() => openSection(this, "maintenance")}>
            <span class="ok">${icon(mdiCheckCircle)}</span>
            <div class="grow value">${t("all_good")}</div>
            ${icon(mdiChevronRight)}
          </button>`}
    `;
  }

  static styles = [
    cardStyles,
    css`
      .ok .icon {
        color: var(--success-color, #43a047);
      }
      .warn .icon {
        color: var(--warning-color, #ffa600);
      }
      .err .icon {
        color: var(--error-color, #db4437);
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-status-card": DcStatusCard;
    "dc-agenda-card": DcAgendaCard;
    "dc-care-card": DcCareCard;
  }
}
