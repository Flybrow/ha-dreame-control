// <dc-migration-card> : remplacer Dreame Vacuum par Dreame Control sans rien casser.
// Aperçu des entités renommées, puis bascule après confirmation.

import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { DEVICES_CHANGED, DOMAIN, errorText, isAdmin, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { listRobotAutomations, notifySchedulesChanged, type RobotAutomation } from "./automations";
import { affectedAutomations, doneRenames, migrationState, retargetAutomation, type Rename } from "./migration-rules";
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
  /** Automatisations du robot (pour reporter les nouveaux identifiants après la bascule). */
  @state() private _automations?: RobotAutomation[];
  /** Liste des automatisations illisible : la bascule ne pourra pas les corriger. */
  @state() private _automationsError?: string;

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
      listRobotAutomations(this.hass, this.device)
        .then((list) => (this._automations = list))
        // Pas de liste vide à la place : la bascule ne doit pas croire qu'il n'y a rien à corriger.
        .catch((err) => (this._automationsError = errorText(err, this.hass)));
    }
  }

  private async _run(): Promise<void> {
    if (!this.hass || !this.device || !this._plan) return;
    const state = this._state();
    if (state === "loading" || state === "busy" || state === "nothing") return;
    if (state === "without_automations" && !confirm(this._t("migration_confirm_without_automations"))) return;
    if (!confirm(this._t("migration_confirm"))) return;
    const hass = this.hass;
    this._busy = true;
    this._message = undefined;
    try {
      const res = await this.hass.callWS<{ renamed: number; failed: unknown[] }>({
        type: `${DOMAIN}/migration/run`,
        entry_id: this.device.entry_id,
      });
      let text = this._t("migration_done", { count: res.renamed, failed: res.failed.length });
      // Automatisations qui visaient les anciens identifiants Dreame Control : HA ne les
      // réécrit pas. Fait ici, dans la bascule demandée par l'utilisateur, renommages réussis seuls.
      const renames = doneRenames(this._plan?.renames ?? [], res.failed as Array<{ entity?: string }>);
      const { editable, manual } = affectedAutomations(this._automations ?? [], renames);
      let updated = 0;
      let failedAutomations = 0;
      let manualCount = manual.length;
      const api = {
        // Relecture juste avant d'écrire : rien de ce qui a été modifié entre-temps n'est perdu.
        get: (id: string) => hass.callApi<Record<string, any>>("GET", `config/automation/config/${encodeURIComponent(id)}`),
        save: (id: string, config: Record<string, any>) =>
          hass.callApi("POST", `config/automation/config/${encodeURIComponent(id)}`, config),
      };
      for (const { automation } of editable) {
        const outcome = await retargetAutomation(automation.id!, renames, api);
        if (outcome === "updated") updated += 1;
        else if (outcome === "manual") manualCount += 1;
        else if (outcome === "failed") failedAutomations += 1;
      }
      if (editable.length || manual.length) {
        text += " " + this._t("migration_automations_done", { count: updated, failed: failedAutomations, manual: manualCount });
        notifySchedulesChanged();
      }
      if (this._automationsError) text += " " + this._t("migration_automations_unreadable", { error: this._automationsError });
      this._message = { text, error: failedAutomations > 0 || manualCount > 0 || !!this._automationsError };
      this._plan = { available: false };
      // Entités renommées : la page recharge la liste des robots.
      this.dispatchEvent(new CustomEvent(DEVICES_CHANGED, { bubbles: true, composed: true }));
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
    }
  }

  private _state() {
    return migrationState({
      busy: this._busy,
      renames: this._plan?.renames?.length ?? 0,
      automationsLoaded: this._automations !== undefined,
      automationsError: !!this._automationsError,
    });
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
        ${this._automationsError
          ? html`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">
              ${this._t("migration_automations_unreadable", { error: this._automationsError })}
            </div>`
          : this._automations === undefined && renames.length
            ? html`<div class="hint" style="margin-top:8px">${this._t("loading")}</div>`
            : this._renderAutomations(renames)}
        <button class="btn" style="align-self:flex-start;margin-top:8px" @click=${() => (this._details = !this._details)}>
          ${this._t(this._details ? "migration_hide" : "migration_show")}
        </button>
        ${this._details
          ? html`<div class="sub" style="max-height:200px;overflow:auto;margin-top:8px;font-family:monospace;font-size:12px">
              ${renames.map((r) => html`<div>${r.from} → <b>${r.to}</b></div>`)}
            </div>`
          : nothing}
        <button class="btn primary" style="margin-top:8px" ?disabled=${["nothing", "busy", "loading"].includes(this._state())} @click=${this._run}>
          ${this._t("migration_run")}
        </button>
      </div>
    `;
  }

  /** Automatisations qui visent les identifiants renommés : mises à jour par la bascule. */
  private _renderAutomations(renames: readonly Rename[]) {
    if (!this._automations) return nothing;
    const { editable, manual } = affectedAutomations(this._automations, renames);
    if (!editable.length && !manual.length) return nothing;
    return html`
      <div class="hint" style="margin-top:8px">${this._t("migration_automations", { count: editable.length })}</div>
      <div class="sub" style="max-height:120px;overflow:auto;font-size:12px">
        ${editable.map(({ automation }) => html`<div>${automation.name}</div>`)}
      </div>
      ${manual.length
        ? html`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">${this._t("migration_automations_manual", { count: manual.length })}</div>
            <div class="sub" style="font-size:12px">${manual.map((a) => html`<div>${a.name}</div>`)}</div>`
        : nothing}
    `;
  }

  static styles = sectionStyles;
}
