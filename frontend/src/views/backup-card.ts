// <dc-backup-card> : export / import de la configuration Dreame Control
// (zones et murs, versions sauvegardées, programmations) dans un fichier.

import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { errorText, importHistory, listHistory, saveRestrictions, vacuumEntityOf, type DeviceInfo, type Restrictions, type Snapshot } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import type { MapModel, Polygon } from "../map/model";
import {
  buildConfig,
  isSafeId,
  listRobotAutomations,
  newAutomationId,
  notifySchedulesChanged,
  parseConfig,
  saveAutomation,
  targetsOf,
  type SimpleSchedule,
} from "./automations";
import { formatDateTime } from "./format";
import { sectionStyles } from "./styles";

const FORMAT = "dreame-control-backup";

interface Backup {
  format: typeof FORMAT;
  version: 1;
  created: string;
  device: string;
  /** Robot et carte d'origine (absents des anciennes sauvegardes). */
  entry_id?: string;
  map_id?: number | null;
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
  isList(d.history ?? []) &&
  (d.restrictions == null || (isList(d.restrictions.walls) && isList(d.restrictions.zones) && isList(d.restrictions.no_mops)));

/** Programmation importable : identifiant sûr et modèle de l'éditeur simple reconnu. */
interface Importable {
  id: string;
  schedule: SimpleSchedule;
}

/** Programmations du fichier qu'on sait relire ; les autres sont ignorées (et comptées). */
const importablesOf = (automations: unknown[]): Importable[] =>
  automations.flatMap((a) => {
    if (!a || typeof a !== "object") return [];
    const config = a as Record<string, unknown>;
    const schedule = isSafeId(config.id) ? parseConfig(config) : undefined;
    return schedule ? [{ id: config.id as string, schedule }] : [];
  });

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
        entry_id: this.device.entry_id,
        map_id: m?.mapId ?? null,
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

  /** Sauvegarde d'un autre robot (identifiant connu et différent). */
  private _otherRobot(p: Backup): boolean {
    return p.entry_id ? p.entry_id !== this.device?.entry_id : p.device !== this.device?.name;
  }

  /** Zones dessinées sur une autre carte, ou sur un autre robot : pas d'import. */
  private _zonesBlocked(p: Backup): StringKey | undefined {
    if (p.entry_id && p.entry_id !== this.device?.entry_id) return "import_zones_other_robot";
    if (p.map_id != null && this.model && this.model.mapId !== p.map_id) return "import_zones_other_map";
    return undefined;
  }

  private async _restoreZones(): Promise<void> {
    const data = this._pending;
    if (!data?.restrictions || !this.hass || !this.device || this._zonesBlocked(data) || !confirm(this._t("import_zones_confirm"))) return;
    this._busy = true;
    try {
      await saveRestrictions(this.hass, this.device.entry_id, data.restrictions, data.map_id ?? undefined);
      // Versions sauvegardées du fichier : reprises dans l'historique (même robot uniquement).
      const added = data.history?.length ? (await importHistory(this.hass, this.device.entry_id, data.history)).added : 0;
      this._message = { text: added ? this._t("import_done_history", { count: added }) : this._t("import_done") };
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
    }
  }

  /**
   * Programmations reconstruites pour le robot actuel (cibles, puissance, historique) :
   * le contenu du fichier n'est jamais envoyé tel quel. Même robot : mêmes identifiants
   * (mise à jour) ; autre robot : nouvelles automatisations.
   */
  private async _restoreAutomations(): Promise<void> {
    const data = this._pending;
    const vacuum = this.device && vacuumEntityOf(this.device);
    if (!data || !this.hass || !this.device || !vacuum || !confirm(this._t("import_automations_confirm"))) return;
    const items = importablesOf(data.automations);
    const sameRobot = !this._otherRobot(data);
    const targets = targetsOf(this.device, vacuum);
    this._busy = true;
    let done = 0;
    const warnings: string[] = [];
    try {
      for (const { id, schedule } of items) {
        const config = buildConfig(schedule, targets, sameRobot ? id : newAutomationId(), `${this._t("robot_name")} ${schedule.time}`);
        const warning = await saveAutomation(this.hass, config, () => this.hass);
        if (warning) warnings.push(warning);
        done++;
      }
      this._message = warnings.length
        ? { text: this._t("category_not_applied", { error: warnings[0] }), error: true }
        : { text: this._t("import_done") };
    } catch (err) {
      // Import interrompu : on dit ce qui a déjà été créé.
      this._message = { text: this._t("import_partial", { done, total: items.length, error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
      if (done) notifySchedulesChanged();
    }
  }

  render() {
    const p = this._pending;
    const importables = p ? importablesOf(p.automations) : [];
    const skipped = p ? p.automations.length - importables.length : 0;
    const blocked = p ? this._zonesBlocked(p) : undefined;
    return html`
      <h3 class="block-title">${this._t("backup_title")}</h3>
      <div class="hint">${this._t("backup_hint")}</div>
      <div class="actions">
        <button class="btn" ?disabled=${this._busy} @click=${this._export}>${this._t("export")}</button>
        <label class="btn">${this._t("import")}<input type="file" accept="application/json,.json" hidden @change=${this._pick} /></label>
      </div>
      ${p
        ? html`<div class="item" style="flex-direction:column;align-items:stretch;gap:8px">
            <div class="sub">${this._t("import_summary", { date: formatDateTime(this.hass, new Date(p.created), { dateStyle: "medium", timeStyle: "short" }), device: p.device })}</div>
            ${this._otherRobot(p) ? html`<div class="message error">${this._t("import_other_device")}</div>` : nothing}
            ${importables.length
              ? html`<div class="list">
                  ${importables.map(
                    ({ schedule }) => html`<div class="item"><div class="grow title">${schedule.time} · ${schedule.name || this._t("robot_name")}</div></div>`,
                  )}
                </div>`
              : nothing}
            ${skipped ? html`<div class="hint">${this._t("import_skipped", { count: skipped })}</div>` : nothing}
            ${p.restrictions && blocked ? html`<div class="hint">${this._t(blocked)}</div>` : nothing}
            <div class="actions">
              ${p.restrictions
                ? html`<button class="btn" ?disabled=${this._busy || !!blocked} @click=${this._restoreZones}>
                    ${this._t("import_zones", { count: p.restrictions.zones.length + p.restrictions.no_mops.length + p.restrictions.walls.length })}
                  </button>`
                : nothing}
              ${importables.length
                ? html`<button class="btn" ?disabled=${this._busy} @click=${this._restoreAutomations}>
                    ${this._t("import_automations", { count: importables.length })}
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
