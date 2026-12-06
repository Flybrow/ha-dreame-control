// <dc-backup-card> : export / import de la configuration Dreame Control
// (zones et murs, versions sauvegardées, programmations) dans un fichier.

import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { errorText, listHistory, saveRestrictions, type DeviceInfo, type Restrictions, type Snapshot } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import type { MapModel, Polygon } from "../map/model";
import { listRobotAutomations, saveAutomation } from "./automations";
import { sectionStyles } from "./styles";

const FORMAT = "dreame-control-backup";

interface Backup {
  format: typeof FORMAT;
  version: 1;
  created: string;
  device: string;
  restrictions: Restrictions | null;
  history: Snapshot[];
  automations: Array<Record<string, unknown>>;
}

const isList = (v: unknown): v is unknown[] => Array.isArray(v);
/** Fichier complet et lisible (sinon l'affichage ou la restauration plantent). */
const validBackup = (d: Partial<Backup> | null): d is Backup =>
  !!d &&
  d.format === FORMAT &&
  isList(d.automations) &&
  d.automations.every((a) => !!a && typeof a === "object" && typeof a.id === "string") &&
  isList(d.history ?? []) &&
  (d.restrictions == null || (isList(d.restrictions.walls) && isList(d.restrictions.zones) && isList(d.restrictions.no_mops)));

const bbox = (p: Polygon) => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

@customElement("dc-backup-card")
export class DcBackupCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  @property({ attribute: false }) model?: MapModel;

  @state() private _pending?: Backup;
  @state() private _busy = false;
  @state() private _message?: { text: string; error?: boolean };

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  private async _export(): Promise<void> {
    if (!this.hass || !this.device) return;
    this._busy = true;
    try {
      const m = this.model;
      const automations = (await listRobotAutomations(this.hass, this.device)).filter((a) => a.simple && a.config).map((a) => a.config!);
      const backup: Backup = {
        format: FORMAT,
        version: 1,
        created: new Date().toISOString(),
        device: this.device.name,
        restrictions: m ? { walls: m.walls.map((w) => w.slice(0, 4)), zones: m.noGo.map(bbox), no_mops: m.noMop.map(bbox) } : null,
        history: await listHistory(this.hass, this.device.entry_id),
        automations,
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `dreame-control-${this.device.name.replace(/\W+/g, "-").toLowerCase()}-${backup.created.slice(0, 10)}.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      this._message = { text: this._t("export_done", { count: automations.length }) };
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
    }
  }

  private async _pick(ev: Event): Promise<void> {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text()) as Partial<Backup> | null;
      if (!validBackup(data)) throw new Error(this._t("import_invalid"));
      this._pending = data;
      this._message = undefined;
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    }
  }

  private async _restore(part: "restrictions" | "automations"): Promise<void> {
    const data = this._pending;
    if (!data || !this.hass || !this.device || !confirm(this._t(part === "restrictions" ? "import_zones_confirm" : "import_automations_confirm"))) return;
    this._busy = true;
    try {
      if (part === "restrictions" && data.restrictions) await saveRestrictions(this.hass, this.device.entry_id, data.restrictions);
      if (part === "automations") for (const config of data.automations) await saveAutomation(this.hass, config);
      this._message = { text: this._t("import_done") };
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
    }
  }

  render() {
    const p = this._pending;
    return html`
      <h3 class="block-title">${this._t("backup_title")}</h3>
      <div class="hint">${this._t("backup_hint")}</div>
      <div class="actions">
        <button class="btn" ?disabled=${this._busy} @click=${this._export}>${this._t("export")}</button>
        <label class="btn">${this._t("import")}<input type="file" accept="application/json,.json" hidden @change=${this._pick} /></label>
      </div>
      ${p
        ? html`<div class="item" style="flex-direction:column;align-items:stretch;gap:8px">
            <div class="sub">${this._t("import_summary", { date: new Date(p.created).toLocaleString(), device: p.device })}</div>
            ${p.device !== this.device?.name ? html`<div class="message error">${this._t("import_other_device")}</div>` : nothing}
            <div class="actions">
              ${p.restrictions
                ? html`<button class="btn" ?disabled=${this._busy} @click=${() => this._restore("restrictions")}>
                    ${this._t("import_zones", { count: p.restrictions.zones.length + p.restrictions.no_mops.length + p.restrictions.walls.length })}
                  </button>`
                : nothing}
              ${p.automations.length
                ? html`<button class="btn" ?disabled=${this._busy} @click=${() => this._restore("automations")}>
                    ${this._t("import_automations", { count: p.automations.length })}
                  </button>`
                : nothing}
            </div>
          </div>`
        : nothing}
      ${this._message ? html`<div class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>` : nothing}
    `;
  }

  static styles = sectionStyles;
}
