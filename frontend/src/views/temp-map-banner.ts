// <dc-temp-map-banner> : après une cartographie, le robot attend une décision
// sur la nouvelle carte (temporaire) : la garder ou revenir à l'ancienne.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { decideTemporaryMap, errorText, isAdmin, vacuumEntityOf, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiMapMarkerPath } from "../icons";

@customElement("dc-temp-map-banner")
export class DcTempMapBanner extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _busy = false;
  @state() private _error?: string;

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  /** Par le serveur : robot joignable, une décision à la fois, réponse du robot vérifiée. */
  private async _decide(op: "keep" | "discard", confirmKey: StringKey) {
    if (!this.device || !this.hass || !confirm(this._t(confirmKey))) return;
    this._busy = true;
    this._error = undefined;
    try {
      await decideTemporaryMap(this.hass, this.device.entry_id, op);
    } catch (err) {
      this._error = this._t("error_prefix", { error: errorText(err, this.hass) });
    } finally {
      this._busy = false;
    }
  }

  render() {
    const id = this.device && vacuumEntityOf(this.device);
    const vac = id ? this.hass?.states[id] : undefined;
    if (!vac?.attributes.has_temporary_map) return nothing;
    return html`
      <div class="banner">
        <div class="head">${icon(mdiMapMarkerPath, 20)} <b>${this._t("temp_map_title")}</b></div>
        <p>${this._t("temp_map_text")}</p>
        ${this._error ? html`<p class="error">${this._error}</p>` : nothing}
        ${!isAdmin(this.hass)
          ? // Remplacer la carte est définitif : décision réservée aux administrateurs, comme
            // toute modification de carte.
            html`<p class="hint">${this._t("temp_map_admin_only")}</p>`
          : html`<div class="actions">
          <button class="btn primary" ?disabled=${this._busy} @click=${() => this._decide("keep", "temp_map_keep_confirm")}>
            ${this._t("temp_map_keep")}
          </button>
          <button class="btn" ?disabled=${this._busy} @click=${() => this._decide("discard", "temp_map_discard_confirm")}>
            ${this._t("temp_map_discard")}
          </button>
        </div>`}
      </div>
    `;
  }

  static styles = css`
    .banner {
      padding: 10px 12px;
      border-radius: 14px;
      background: var(--card-background-color, #fff);
      border-left: 4px solid var(--primary-color);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      font-size: 14px;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--primary-color);
    }
    .head b {
      color: var(--primary-text-color);
    }
    p {
      margin: 6px 0 10px;
    }
    .error {
      color: var(--error-color, #db4437);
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
    .btn[disabled] {
      opacity: 0.5;
    }
  `;
}
