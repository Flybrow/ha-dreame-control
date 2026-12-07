// <dc-migration-card> : remplacer Dreame Vacuum par Dreame Control sans rien casser.
// Aperçu des entités renommées, puis bascule après confirmation.

import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { DEVICES_CHANGED, DOMAIN, errorText, isAdmin, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { sectionStyles } from "./styles";

interface Plan {
  available: boolean;
  /** Bascule interrompue (Home Assistant arrêté au milieu) : à terminer. */
  resume?: boolean;
  source_title?: string;
  renames?: Array<{ key: string; from: string; to: string }>;
  unmatched?: string[];
}

@customElement("dc-migration-card")
export class DcMigrationCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _plan?: Plan;
  @state() private _details = false;
  @state() private _busy = false;
  @state() private _message?: { text: string; error?: boolean };

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Bascule réservée aux administrateurs (le serveur refuse les autres).
    if (this.hass && this.device && isAdmin(this.hass)) {
      this.hass
        .callWS<Plan>({ type: `${DOMAIN}/migration/plan`, entry_id: this.device.entry_id })
        .then((plan) => (this._plan = plan))
        .catch(() => (this._plan = { available: false }));
    }
  }

  private async _run(): Promise<void> {
    if (!this.hass || !this.device || !confirm(this._t("migration_confirm"))) return;
    this._busy = true;
    this._message = undefined;
    try {
      const res = await this.hass.callWS<{ renamed: number; failed: unknown[] }>({
        type: `${DOMAIN}/migration/run`,
        entry_id: this.device.entry_id,
      });
      this._message = { text: this._t("migration_done", { count: res.renamed, failed: res.failed.length }) };
      this._plan = { available: false };
      // Entités renommées : la page recharge la liste des robots.
      this.dispatchEvent(new CustomEvent(DEVICES_CHANGED, { bubbles: true, composed: true }));
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
    }
  }

  protected updated(): void {
    // Rien à proposer (pas de Dreame Vacuum) : la carte disparaît.
    this.toggleAttribute("hidden", !(this._plan?.available || this._message));
  }

  render() {
    const plan = this._plan;
    if (this._message) return html`<div role="status" aria-live="polite" class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>`;
    if (!plan?.available) return nothing;
    const renames = plan.renames ?? [];
    // Entités de Dreame Vacuum sans équivalent : elles disparaîtront avec lui.
    const unmatched = plan.unmatched ?? [];
    return html`
      <h3 class="block-title">${this._t("migration_title")}</h3>
      <div class="item" style="flex-direction:column;align-items:stretch">
        <div class="hint">
          ${plan.resume
            ? this._t("migration_resume", { count: renames.length })
            : this._t("migration_text", { source: plan.source_title ?? "Dreame Vacuum", count: renames.length })}
        </div>
        ${unmatched.length
          ? html`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">${this._t("migration_unmatched", { count: unmatched.length })}</div>
              <div class="sub" style="max-height:120px;overflow:auto;font-family:monospace;font-size:12px">
                ${unmatched.map((key) => html`<div>${key}</div>`)}
              </div>`
          : nothing}
        <button class="btn" style="align-self:flex-start;margin-top:8px" @click=${() => (this._details = !this._details)}>
          ${this._t(this._details ? "migration_hide" : "migration_show")}
        </button>
        ${this._details
          ? html`<div class="sub" style="max-height:200px;overflow:auto;margin-top:8px;font-family:monospace;font-size:12px">
              ${renames.map((r) => html`<div>${r.from} → <b>${r.to}</b></div>`)}
            </div>`
          : nothing}
        <button class="btn primary" style="margin-top:8px" ?disabled=${this._busy || !renames.length} @click=${this._run}>
          ${this._t("migration_run")}
        </button>
      </div>
    `;
  }

  static styles = sectionStyles;
}
