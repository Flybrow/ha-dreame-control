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
  defaultScheduleName,
  knownFloorsOf,
  listRobotAutomations,
  scheduleRobotName,
  mergeConfig,
  newAutomationId,
  notifySchedulesChanged,
  ORGANISE_ENTITY_NOT_FOUND,
  saveAutomation,
  targetsOf,
  usesMap,
} from "./automations";
import { foreignAutomationIds, importablesOf, isOtherRobot, planImport, zonesBlocked, zonesFloor } from "./backup-rules";
import { formatDateTime } from "./format";
import { sectionStyles } from "./styles";

const FORMAT = "dreame-control-backup";

interface Backup {
  format: typeof FORMAT;
  version: 1;
  created: string;
  device: string;
  /** Robot et carte d'origine (absents des anciennes sauvegardes). */
  robot_id?: string;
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
    // Zones en biais : le fichier ne garde que leur rectangle droit (comme l'enregistrement).
    if (this.model?.angledZones && !confirm(this._t("export_angled_confirm"))) return;
    this._busy = true;
    try {
      const m = this.model;
      const automations = (await listRobotAutomations(this.hass, this.device)).filter((a) => a.simple && a.config).map((a) => a.config!);
      const backup: Backup = {
        format: FORMAT,
        version: 1,
        created: new Date().toISOString(),
        device: this.device.name,
        robot_id: this.device.robot_id,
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

  /** Étages connus du robot (pour reconnaître une valeur de la v1.0.0). */
  private get _floors(): number[] {
    const vacuum = this.device && vacuumEntityOf(this.device);
    return knownFloorsOf(vacuum ? this.hass?.states[vacuum] : undefined);
  }

  /** Sauvegarde d'un autre robot (identifiant différent, ou ancien fichier d'un autre nom). */
  private _otherRobot(p: Backup): boolean {
    return !this.device || isOtherRobot(p, this.device);
  }

  /** Zones (et historique) d'un autre robot ou d'un autre étage : pas d'import. */
  private _zonesBlocked(p: Backup): StringKey | undefined {
    if (!this.device) return "import_zones_other_robot";
    return zonesBlocked(p, this.device, this.model, this._floors);
  }

  private async _restoreZones(): Promise<void> {
    const data = this._pending;
    if (!data?.restrictions || !this.hass || !this.device || this._zonesBlocked(data)) return;
    // Ancienne sauvegarde sans carte : rien ne garantit que les zones sont de cet étage.
    if (data.map_id == null && !confirm(this._t("import_zones_no_map"))) return;
    if (!confirm(this._t("import_zones_confirm"))) return;
    this._busy = true;
    try {
      const res = await saveRestrictions(this.hass, this.device.entry_id, data.restrictions, zonesFloor(data.map_id, this.model, this._floors));
      // Zones envoyées sans accusé de réception du robot : le préciser.
      const unconfirmed = res?.confirmed === false ? ` ${this._t("saved_unconfirmed")}` : "";
      // Versions sauvegardées du fichier : reprises dans l'historique (même robot uniquement).
      let added = 0;
      try {
        added = data.history?.length ? (await importHistory(this.hass, this.device.entry_id, data.history)).added : 0;
      } catch (err) {
        // Zones déjà restaurées : le dire, pas seulement « Erreur ».
        this._message = { text: this._t("import_versions_failed", { error: errorText(err, this.hass) }) + unconfirmed, error: true };
        return;
      }
      const done = added ? this._t("import_done_history", { count: added }) : this._t("import_done");
      this._message = { text: done + unconfirmed };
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
      const steps = planImport(items, {
        otherRobot: this._otherRobot(data),
        existing,
        suctions,
        live: this.model,
        knownFloors: this._floors,
        newId: newAutomationId,
        foreignIds: foreignAutomationIds(this.hass.states, existing),
      });
      for (const step of steps) {
        if (step.action === "skip") {
          skipped++;
          continue;
        }
        const built = buildConfig(step.schedule, targets, step.id, defaultScheduleName(scheduleRobotName(this.device, this._t("robot_name")), step.schedule.time));
        // Import : la présence du fichier n'est pas un choix fait dans l'éditeur ; une condition
        // modifiée dans HA n'est remplacée que si elle est l'une des nôtres (comportement par défaut).
        const config = mergeConfig(step.current?.config, built, step.schedule.presenceEntities === null ? true : undefined);
        const warning = await saveAutomation(this.hass, config, () => this.hass);
        if (warning) warnings.push(warning);
        done++;
      }
      this._message = warnings.length
        ? { text: this._t("category_not_applied", { error: warnings[0] === ORGANISE_ENTITY_NOT_FOUND ? this._t("automation_not_found_yet") : warnings[0] }), error: true }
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
    // Autre robot : seuls les nettoyages complets sont importés (pièces et zones n'y correspondent pas).
    const otherRooms = p && this._otherRobot(p) ? importables.filter((i) => usesMap(i.schedule)).length : 0;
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
            ${this._otherRobot(p) ? html`<div role="status" aria-live="polite" class="message error">${this._t("import_other_device")}</div>` : nothing}
            ${otherRooms ? html`<div class="hint">${this._t("import_other_robot_rooms", { count: otherRooms })}</div>` : nothing}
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
      ${this._message ? html`<div role="status" aria-live="polite" class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>` : nothing}
    `;
  }

  static styles = sectionStyles;
}
