// <dc-error-banner> : erreur ou avertissement en cours, avec l'explication
// traduite par l'intégration, l'illustration de la solution et les actions utiles.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { callVacuum, DOMAIN, vacuumEntityOf, type DeviceInfo } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiAlertCircle, mdiChevronDown, mdiChevronUp } from "../icons";
import { canResume } from "./vacuum-actions";

interface ErrorInfo {
  code: number;
  name: string;
  image: string | null;
}

@customElement("dc-error-banner")
export class DcErrorBanner extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _open = false;
  @state() private _info?: ErrorInfo;
  private _loadedCode?: number;

  private _t(key: StringKey) {
    return localize(this.hass, key);
  }

  private _entity(platform: string, key: string): HassEntity | undefined {
    const id = this.device?.entities[platform]?.[key];
    return id ? this.hass?.states[id] : undefined;
  }

  /** Erreur active : capteur « error » hors « no_error ». */
  private get _error(): HassEntity | undefined {
    const sensor = this._entity("sensor", "error");
    if (!sensor || ["no_error", "unavailable", "unknown"].includes(sensor.state)) return undefined;
    return sensor;
  }

  protected willUpdate(): void {
    const error = this._error;
    const code = Number(error?.attributes.value ?? 0);
    if (!error) {
      this._loadedCode = undefined;
      this._info = undefined;
      this._open = false;
      return;
    }
    if (code !== this._loadedCode && this.hass && this.device) {
      this._loadedCode = code;
      const entry = this.device.entry_id;
      // Réponse ignorée si l'erreur ou le robot ont changé entre-temps.
      const current = () => this._loadedCode === code && this.device?.entry_id === entry;
      this.hass
        .callWS<ErrorInfo>({ type: `${DOMAIN}/error`, entry_id: entry })
        .then((info) => current() && (this._info = info))
        .catch(() => current() && (this._info = undefined));
    }
  }

  render() {
    const error = this._error;
    const hass = this.hass;
    if (!error || !hass) return nothing;
    const problem = this._entity("binary_sensor", "problem");
    const warning = problem?.attributes.type === "warning";
    const title = hass.formatEntityState?.(error) ?? error.state;
    // La description commence souvent par le titre : on ne garde que la suite.
    let description: string | undefined = error.attributes.description;
    if (description?.startsWith(title)) description = description.slice(title.length).replace(/^[\s.:]+/, "");
    const vacuum = this.device && vacuumEntityOf(this.device);
    // « Reprendre » seulement pour une tâche interrompue : sinon « start » lancerait un nettoyage complet.
    const resumable = !!vacuum && canResume(hass.states[vacuum]);
    const call = (service: string) => vacuum && callVacuum(hass, service, vacuum).catch(() => undefined);
    const clear = this._entity("button", "clear_warning");
    return html`
      <div class="banner ${warning ? "warning" : "error"}">
        <button class="head" aria-expanded=${this._open ? "true" : "false"} @click=${() => (this._open = !this._open)}>
          ${icon(mdiAlertCircle, 20)}
          <span class="title">${title}</span>
          <span class="more">${this._t("how_to_fix")} ${icon(this._open ? mdiChevronUp : mdiChevronDown, 18)}</span>
        </button>
        ${this._open
          ? html`<div class="body">
              ${description ? html`<p>${description}</p>` : nothing}
              ${this._info?.image ? html`<img src="data:image/png;base64,${this._info.image}" alt="" />` : nothing}
              <div class="actions">
                ${resumable ? html`<button class="btn primary" @click=${() => call("start")}>${this._t("resume")}</button>` : nothing}
                ${vacuum && hass.states[vacuum]?.state !== "docked"
                  ? html`<button class="btn" @click=${() => call("return_to_base")}>${this._t("dock")}</button>`
                  : nothing}
                ${clear && clear.state !== "unavailable"
                  ? html`<button class="btn" @click=${() => hass.callService("button", "press", { entity_id: clear.entity_id }).catch(() => undefined)}>
                      ${this._t("clear_warning")}
                    </button>`
                  : nothing}
              </div>
            </div>`
          : nothing}
      </div>
    `;
  }

  static styles = css`
    .banner {
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      background: var(--card-background-color, #fff);
      border-left: 4px solid var(--error-color, #db4437);
    }
    .banner.warning {
      border-left-color: var(--warning-color, #ffa600);
    }
    .head {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      border: none;
      background: rgba(219, 68, 55, 0.14);
      background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
      color: var(--primary-text-color);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .warning .head {
      background: rgba(255, 166, 0, 0.14);
      background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent);
    }
    .head > .icon {
      color: var(--error-color, #db4437);
      flex-shrink: 0;
    }
    .warning .head > .icon {
      color: var(--warning-color, #ffa600);
    }
    .title {
      flex: 1;
      font-weight: 500;
    }
    .more {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-size: 13px;
      color: var(--secondary-text-color);
      white-space: nowrap;
    }
    .body {
      padding: 4px 12px 12px;
      font-size: 14px;
      max-height: 55vh;
      overflow-y: auto;
    }
    .body img {
      display: block;
      width: 100%;
      max-width: 320px;
      margin: 0 auto 8px;
      border-radius: 10px;
      background: #fff;
    }
    .actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .btn {
      min-height: 36px;
      padding: 0 14px;
      border-radius: 18px;
      border: none;
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      background: rgba(127, 127, 127, 0.09);
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
      color: var(--primary-text-color);
    }
    .btn.primary {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
  `;
}
