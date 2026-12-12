// <dc-maps-panel> : cartes du robot et leurs versions de récupération.
// Une version choisie s'affiche sur la carte principale (événement « preview »)
// avant d'être restaurée.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { type DeviceInfo, errorText, fetchRecoveryMap, listMaps, type MapAction, mapAction, type MapsInfo, type RecoveryInfo, type RobotMap, roomNamesFor, vacuumOf } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { MapModel, type RawMap } from "../map/model";
import { listRobotAutomations, schedulesOnFloor } from "./automations";
import { formatDateTime } from "./format";
import { robotTasks } from "./robot-schedules";
import { sectionStyles } from "./styles";
import { type Message, renderMessage } from "./widgets";

/** Libellé du type de version de récupération (« backup » : sauvegarde faite par le robot à la demande). */
const RECOVERY_LABELS: Record<string, StringKey> = {
  original: "recovery_original",
  edited: "recovery_edited",
  backup: "recovery_backup",
};

/** États de l'aspirateur pendant une tâche (restauration et cartographie impossibles). */
const RUNNING_STATES = ["cleaning", "paused", "returning"];

export interface PreviewDetail {
  model: MapModel;
  label: string;
}

@customElement("dc-maps-panel")
export class DcMapsPanel extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _info?: MapsInfo;
  @state() private _preview?: { mapId: number; index: number };
  @state() private _renaming?: number;
  @state() private _name = "";
  /** Action en cours (utiliser, renommer, supprimer, restaurer, cartographier). */
  @state() private _busy = false;
  /** Aperçu en cours de chargement : distinct d'une action, qu'il ne doit pas débloquer en finissant. */
  @state() private _previewing = false;
  @state() private _message?: Message;
  /** Numéro du dernier aperçu demandé : seule sa fin libère les boutons. */
  private _previewSeq = 0;

  connectedCallback(): void {
    super.connectedCallback();
    this._reload();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._emitPreview(undefined);
  }

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  private async _reload(): Promise<void> {
    if (!this.hass || !this.device) return;
    try {
      this._info = await listMaps(this.hass, this.device.entry_id);
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    }
  }

  private _retry(): void {
    this._message = undefined;
    void this._reload();
  }

  private _vacuum() {
    return vacuumOf(this.hass, this.device);
  }

  /** Nom traduit par l'intégration (attribut « maps » de l'aspirateur). */
  private _mapName(map: RobotMap): string {
    const maps = this._vacuum()?.attributes.maps as Array<{ id: number; name: string }> | undefined;
    return maps?.find((m) => m.id === map.map_id)?.name ?? map.custom_name ?? this._t("map_n", { n: map.map_index });
  }

  private _date(ts: number | null): string {
    if (!ts) return "—";
    return formatDateTime(this.hass, ts, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  /** Tâche en cours : d'après l'état à jour de l'aspirateur (la liste n'est lue qu'à l'ouverture). */
  private _running(info: MapsInfo): boolean {
    const vac = this._vacuum();
    return vac && vac.state !== "unavailable" ? RUNNING_STATES.includes(vac.state) : info.running;
  }

  private _emitPreview(detail: PreviewDetail | undefined): void {
    this.dispatchEvent(new CustomEvent("preview", { detail, bubbles: true, composed: true }));
  }

  /** Appelé par l'éditeur quand l'utilisateur ferme l'aperçu. */
  clearPreview(): void {
    this._preview = undefined;
    this._emitPreview(undefined);
  }

  private async _togglePreview(map: RobotMap, rec: RecoveryInfo): Promise<void> {
    if (this._preview?.mapId === map.map_id && this._preview.index === rec.index) {
      this.clearPreview();
      return;
    }
    this._preview = { mapId: map.map_id, index: rec.index };
    const seq = ++this._previewSeq;
    this._previewing = true;
    this._message = undefined;
    try {
      const ev = await fetchRecoveryMap(this.hass!, this.device!.entry_id, map.map_id, rec.index, rec.name);
      // Réponse d'un aperçu déjà remplacé par un autre : ignorée.
      if (this._preview?.mapId !== map.map_id || this._preview.index !== rec.index) return;
      this._emitPreview({
        // Noms du serveur d'abord ; ceux de l'aspirateur seulement pour la carte sélectionnée
        // (les numéros de pièce se répètent d'un étage à l'autre).
        model: new MapModel(ev.map, roomNamesFor(ev.map, ev.names, this._vacuum())),
        label: `${this._mapName(map)} · ${this._date(rec.ts)}`,
      });
    } catch (err) {
      // Requête périmée (autre aperçu choisi entre-temps) : le nouvel aperçu reste.
      if (this._preview?.mapId !== map.map_id || this._preview.index !== rec.index) return;
      this._preview = undefined;
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
      // Liste des versions changée sur le robot : on la relit (numéros et noms à jour).
      if ((err as { code?: string }).code === "recovery_changed") await this._reload();
    } finally {
      // Aperçu périmé : le suivant charge encore, « Restaurer » reste grisé jusqu'à sa fin.
      if (seq === this._previewSeq) this._previewing = false;
    }
  }

  private async _wifi(): Promise<void> {
    if (this._preview?.index === -1) {
      this.clearPreview();
      return;
    }
    this._preview = { mapId: -1, index: -1 };
    const seq = ++this._previewSeq;
    this._previewing = true;
    try {
      const ev = await this.hass!.callWS<{ map: RawMap; names: Record<string, string> }>({ type: "dreame_control/map/wifi", entry_id: this.device!.entry_id });
      if (this._preview?.index !== -1) return;
      this._emitPreview({ model: new MapModel(ev.map, ev.names, false, true), label: this._t("wifi_map") });
    } catch (err) {
      // Requête périmée (une version de récupération choisie entre-temps) : son aperçu reste.
      if (this._preview?.index !== -1) return;
      this._preview = undefined;
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      if (seq === this._previewSeq) this._previewing = false;
    }
  }

  /**
   * Suppression d'une carte : les programmations de pièces ou zones de cet étage (de Home
   * Assistant ou du robot) ne partiront plus jamais ; la confirmation le dit.
   */
  private async _deleteMap(map: RobotMap, name: string): Promise<void> {
    // Bouton bloqué pendant la lecture : deux clics rapides ne demandent pas deux fois.
    if (this._blocked) return;
    this._busy = true;
    let count = 0;
    try {
      count = schedulesOnFloor(await listRobotAutomations(this.hass!, this.device!), map.map_id).length;
    } catch {
      // Liste illisible : seules celles du robot sont comptées.
    } finally {
      this._busy = false;
    }
    count += (robotTasks(this._vacuum()) ?? []).filter((t) => t.rooms.length > 0 && t.mapId === map.map_id).length;
    await this._do(
      { op: "delete", map_id: map.map_id },
      count ? this._t("delete_map_confirm_schedules", { name, count }) : this._t("delete_map_confirm", { name }),
    );
  }

  /** Cartographie complète : le robot nettoie toute la maison pour créer une nouvelle carte. */
  private async _fullMapping(): Promise<void> {
    const button = this.device?.entities.button?.start_mapping;
    if (!button || !this.hass || !confirm(this._t("full_mapping_confirm"))) return;
    this._busy = true;
    this._message = undefined;
    try {
      await this.hass.callService("button", "press", { entity_id: button });
      this._message = { text: this._t("full_mapping_started") };
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
    }
  }

  private async _do(action: MapAction, confirmText?: string, success?: string): Promise<void> {
    if (confirmText && !confirm(confirmText)) return;
    this._busy = true;
    this._message = undefined;
    try {
      let result: { confirmed?: boolean } | null = null;
      try {
        result = await mapAction(this.hass!, this.device!.entry_id, action);
      } catch (err) {
        // Sauvegarde préalable impossible (restauration uniquement : suppression et
        // cartographie rapide n'en font pas, leurs versions disparaissant avec la carte) :
        // l'utilisateur décide de continuer sans, ou non.
        const code = (err as { code?: string }).code;
        if (action.op !== "restore" || code !== "backup_failed") throw err;
        if (!confirm(this._t("restore_without_backup_confirm", { error: errorText(err) }))) return;
        await mapAction(this.hass!, this.device!.entry_id, { ...action, skip_backup: true });
      }
      this._message = { text: result?.confirmed === false ? this._t("saved_unconfirmed") : (success ?? this._t("room_sent")) };
      this._renaming = undefined;
      this.clearPreview();
      await this._reload();
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
      if ((err as { code?: string }).code === "recovery_changed") {
        this.clearPreview();
        await this._reload();
      }
    } finally {
      this._busy = false;
    }
  }

  /** Actions bloquées : une autre action en cours, ou un aperçu qui charge (« Restaurer »…). */
  private get _blocked(): boolean {
    return this._busy || this._previewing;
  }

  private _renderMap(map: RobotMap, info: MapsInfo) {
    const name = this._mapName(map);
    const running = this._running(info);
    return html`
      <div class="item">
        <div class="grow">
          ${this._renaming === map.map_id
            ? html`<input
                type="text"
                aria-label=${this._t("rename")}
                style="width:100%;box-sizing:border-box"
                .value=${this._name}
                @input=${(e: Event) => (this._name = (e.target as HTMLInputElement).value)}
              />`
            : html`<div class="title">${name}</div>`}
          ${map.selected ? html`<div class="sub">${this._t("map_active")}</div>` : nothing}
        </div>
        ${this._renaming === map.map_id
          ? html`<button class="btn primary" ?disabled=${this._blocked || !this._name.trim()} @click=${() => this._do({ op: "rename", map_id: map.map_id, name: this._name.trim() })}>${this._t("apply")}</button>
              <button class="btn" @click=${() => (this._renaming = undefined)}>${this._t("cancel")}</button>`
          : html`
              ${info.multi_map && !map.selected
                ? html`<button class="btn" ?disabled=${this._blocked} @click=${() => this._do({ op: "select", map_id: map.map_id })}>${this._t("use_map")}</button>`
                : nothing}
              <button class="btn" @click=${() => ((this._renaming = map.map_id), (this._name = name))}>${this._t("rename")}</button>
              ${info.maps.length > 1
                ? html`<button class="btn danger" ?disabled=${this._blocked} @click=${() => this._deleteMap(map, name)}>${this._t("delete")}</button>`
                : nothing}
            `}
      </div>
      ${info.can_recover && map.recovery.length
        ? html`<div class="row-label">${this._t("recovery_title", { name })}</div>
            <div class="list">
              ${map.recovery.map((rec) => {
                const active = this._preview?.mapId === map.map_id && this._preview.index === rec.index;
                // Ligne : un bouton d'aperçu et, à côté (jamais dedans), le bouton Restaurer.
                return html`<div class="item ${active ? "active" : ""}">
                  <button class="grow row-button" aria-pressed=${active ? "true" : "false"} @click=${() => this._togglePreview(map, rec)}>
                    <div class="title">${this._date(rec.ts)}</div>
                    <div class="sub">${this._t(RECOVERY_LABELS[rec.type] ?? "recovery_auto")}</div>
                  </button>
                  ${active
                    ? html`<button
                        class="btn primary"
                        ?disabled=${this._blocked || running}
                        @click=${(e: Event) => {
                          e.stopPropagation();
                          this._do(
                            { op: "restore", map_id: map.map_id, index: rec.index, ...(rec.name ? { name: rec.name } : {}) },
                            this._t("restore_map_confirm"),
                            this._t("map_restored"),
                          );
                        }}
                      >
                        ${this._t("restore")}
                      </button>`
                    : html`<span class="hint">${this._t("preview")}</span>`}
                </div>`;
              })}
            </div>`
        : nothing}
    `;
  }

  render() {
    const info = this._info;
    // Liste illisible (robot injoignable…) : l'erreur et de quoi réessayer, pas « … » sans fin.
    if (!info)
      return this._message?.error
        ? html`${renderMessage(this._message)}
            <button class="btn" @click=${() => this._retry()}>${this._t("reload")}</button>`
        : html`<div class="hint center">…</div>`;
    const running = this._running(info);
    return html`
      <div class="list">${info.maps.map((m) => this._renderMap(m, info))}</div>
      ${running ? html`<div class="hint">${this._t("maps_running")}</div>` : nothing}
      ${this.device?.capabilities?.wifi_map
        ? html`<button class="btn ${this._preview?.index === -1 ? "primary" : ""}" ?disabled=${this._blocked} @click=${this._wifi}>${this._t("wifi_map")}</button>
            ${this._preview?.index === -1 ? html`<div class="hint">${this._t("wifi_legend")}</div>` : nothing}`
        : nothing}
      <button
        class="btn outline"
        ?disabled=${this._blocked || running}
        @click=${() => this._do({ op: "fast_mapping" }, this._t("fast_mapping_confirm"), this._t("fast_mapping_started"))}
      >
        ${this._t("fast_mapping")}
      </button>
      ${this.device?.entities.button?.start_mapping
        ? html`<button class="btn outline" ?disabled=${this._blocked || running} @click=${this._fullMapping}>${this._t("full_mapping")}</button>`
        : nothing}
      ${renderMessage(this._message)}
    `;
  }

  static styles = [
    sectionStyles,
    css`
      .row-button {
        background: none;
        border: none;
        padding: 0;
        margin: 0;
        text-align: start;
        color: inherit;
        font: inherit;
        cursor: pointer;
        border-radius: 8px;
      }
      .row-button:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }
    `,
  ];
}
