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
  mergeConfig,
  newAutomationId,
  notifySchedulesChanged,
  parseConfig,
  saveAutomation,
  targetsOf,
  type SimpleSchedule,
  knownFloorsOf,
  scheduleFloor,
} from "./automations";
import { keepSuction, zonesFloor } from "./backup-rules";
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

/** Empreinte d'une programmation : même heure, mêmes jours, même nettoyage = doublon. */
const signature = (s: SimpleSchedule) =>
  JSON.stringify([s.time, [...s.days].sort(), s.mode, [...s.rooms].sort((a, b) => a - b), s.zones, s.mapId]);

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
        // Étage = carte enregistrée (l'identifiant de la carte en direct change).
        map_id: m?.floorId ?? null,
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
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    // Remis à zéro : le même fichier peut être choisi de nouveau.
    input.value = "";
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
    // Les sauvegardes antérieures notaient l'identifiant de la carte en direct : accepté aussi.
    if (p.map_id != null && this.model && p.map_id !== this.model.floorId && p.map_id !== this.model.mapId) return "import_zones_other_map";
    return undefined;
  }

  private async _restoreZones(): Promise<void> {
    const data = this._pending;
    if (!data?.restrictions || !this.hass || !this.device || this._zonesBlocked(data)) return;
    // Ancienne sauvegarde sans carte : rien ne garantit que les zones sont de cet étage.
    if (data.map_id == null && !confirm(this._t("import_zones_no_map"))) return;
    if (!confirm(this._t("import_zones_confirm"))) return;
    this._busy = true;
    try {
      await saveRestrictions(this.hass, this.device.entry_id, data.restrictions, zonesFloor(this.model?.floorId, data.map_id));
      // Versions sauvegardées du fichier : reprises dans l'historique (même robot uniquement).
      const added = data.history?.length ? (await importHistory(this.hass, this.device.entry_id, data.history)).added : 0;
      this._message = { text: added ? this._t("import_done_history", { count: added }) : this._t("import_done") };
    } catch (err) {
      // Zones d'un autre étage refusées par le serveur : ce n'est pas « la carte a changé ».
      const code = (err as { code?: string }).code;
      const text = code === "other_map" ? this._t("error_other_floor") : errorText(err, this.hass);
      this._message = { text: this._t("error_prefix", { error: text }), error: true };
    } finally {
      this._busy = false;
    }
  }

  /**
   * Programmations reconstruites pour le robot actuel (cibles, puissance, historique) :
   * le contenu du fichier n'est jamais envoyé tel quel. Même robot : mêmes identifiants,
   * fusionnés avec l'automatisation existante (ses ajouts dans HA sont gardés ; devenue
   * « avancée », elle n'est pas touchée). Autre robot : nouvelles automatisations, sauf
   * celles déjà présentes à l'identique (pas de doublon en important deux fois).
   */
  private async _restoreAutomations(): Promise<void> {
    const data = this._pending;
    const vacuum = this.device && vacuumEntityOf(this.device);
    if (!data || !this.hass || !this.device || !vacuum || !confirm(this._t("import_automations_confirm"))) return;
    const items = importablesOf(data.automations);
    const sameRobot = !this._otherRobot(data);
    const targets = targetsOf(this.device, vacuum);
    // Puissance d'aspiration inconnue de ce robot : l'action échouerait et le nettoyage ne partirait pas.
    const suctionSelect = targets.suction ? this.hass.states[targets.suction] : undefined;
    const suctions: string[] = suctionSelect?.attributes.options ?? [];
    this._busy = true;
    let done = 0;
    let skipped = 0;
    const warnings: string[] = [];
    try {
      const existing = await listRobotAutomations(this.hass, this.device);
      const present = new Set(existing.filter((a) => a.simple).map((a) => signature(a.simple!)));
      for (const { id, schedule: original } of items) {
        const schedule = {
          ...original,
          suction: keepSuction(original.suction, suctions),
          // Sauvegarde de la v1.0.0 : étage noté avec l'identifiant de la carte en direct (même robot).
          mapId: sameRobot ? scheduleFloor(original.mapId, this.model, knownFloorsOf(this.hass.states[vacuum])) : original.mapId,
        };
        const current = sameRobot ? existing.find((a) => a.id === id) : undefined;
        if ((current && !current.simple) || (!sameRobot && present.has(signature(schedule)))) {
          skipped++;
          continue;
        }
        const built = buildConfig(schedule, targets, sameRobot ? id : newAutomationId(), `${this._t("robot_name")} ${schedule.time}`);
        const config = mergeConfig(current?.config, built);
        const warning = await saveAutomation(this.hass, config, () => this.hass);
        if (warning) warnings.push(warning);
        done++;
      }
      this._message = warnings.length
        ? { text: this._t("category_not_applied", { error: warnings[0] }), error: true }
        : { text: skipped ? this._t("import_done_skipped", { count: skipped }) : this._t("import_done") };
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
        <label
          class="btn"
          tabindex="0"
          role="button"
          @keydown=${(e: KeyboardEvent) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            (e.currentTarget as HTMLElement).querySelector("input")?.click();
          }}
          >${this._t("import")}<input type="file" accept="application/json,.json" hidden @change=${this._pick}
        /></label>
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
