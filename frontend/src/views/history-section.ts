// <dc-history-section> : derniers nettoyages ; un nettoyage choisi s'affiche
// sur la carte principale (avec son trajet) jusqu'au retour au direct.

import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { errorText, fetchHistoryMap, roomNamesFor } from "../api";
import type { StringKey } from "../i18n";
import { MapModel } from "../map/model";
import { formatDateTime } from "./format";
import { historyEntries, translatedStatus, type HistoryEntry } from "./history-data";
import { DEFAULT_MAP_STATE, SectionBase, type MapState } from "./section";
import { sectionStyles } from "./styles";
import { onActivateKey } from "./widgets";

type Entry = HistoryEntry;

const STATUS_KEYS: Record<string, StringKey> = {
  cleaning: "hist_cleaning",
  room_cleaning: "hist_room_cleaning",
  zone_cleaning: "hist_zone_cleaning",
  spot_cleaning: "hist_spot_cleaning",
  fast_mapping: "hist_fast_mapping",
  cruising: "hist_cruising",
  cruising_path: "hist_cruising",
  cruising_point: "hist_cruising",
  shortcut: "hist_shortcut",
  summon_clean: "hist_summon_clean",
};

@customElement("dc-history-section")
export class DcHistorySection extends SectionBase {
  /** Nettoyage affiché, repéré par sa date (sa position change à chaque nouveau nettoyage). */
  @state() private _selected?: number;
  @state() private _override?: MapState["override"];
  @state() private _error?: string;
  @state() private _loading = false;

  mapState(): MapState {
    return this._override ? { ...DEFAULT_MAP_STATE, override: this._override } : DEFAULT_MAP_STATE;
  }

  onOverrideClose(): void {
    this._selected = undefined;
    this._override = undefined;
  }

  private get _entries(): Entry[] {
    return historyEntries(this.hass, this.device);
  }

  private _status(raw: string): string {
    const key = STATUS_KEYS[raw.toLowerCase().replace(/\s+/g, "_")];
    // Statut inconnu de l'interface : libellé traduit, valeur du robot entre parenthèses.
    return key ? this.t(key) : raw ? (translatedStatus(this.hass, this.device, raw) ?? this.t("hist_other", { status: raw })) : "";
  }

  private _date(ts: number): string {
    return formatDateTime(this.hass, ts, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  private async _open(entry: Entry): Promise<void> {
    if (!this.hass || !this.device) return;
    if (this._selected === entry.timestamp) {
      this.onOverrideClose();
      return;
    }
    this._selected = entry.timestamp;
    this._loading = true;
    this._error = undefined;
    try {
      const ev = await fetchHistoryMap(this.hass, this.device.entry_id, entry.index, entry.timestamp);
      if (this._selected !== entry.timestamp) return;
      // Noms du serveur d'abord ; ceux de l'aspirateur (carte sélectionnée) en repli.
      this._override = { model: new MapModel(ev.map, roomNamesFor(ev.map, ev.names, this.vacuum)), label: `${this._status(entry.status)} · ${this._date(entry.timestamp)}` };
    } catch (err) {
      // Requête périmée (autre nettoyage choisi entre-temps) : la nouvelle sélection reste.
      if (this._selected !== entry.timestamp) return;
      this._error = this.t("error_prefix", { error: errorText(err, this.hass) });
      this._selected = undefined;
    } finally {
      if (this._selected === entry.timestamp || this._selected === undefined) this._loading = false;
    }
  }

  render() {
    const entries = this._entries;
    if (!entries.length) return html`<div class="hint center">${this.t("history_none")}</div>`;
    return html`<div class="block">
      <div class="hint">${this.t("history_tap")}</div>
      ${this._error ? html`<div role="status" aria-live="polite" class="message error">${this._error}</div>` : nothing}
      <div class="list">
        ${entries.map(
          (e) => html`<div
            class="item clickable ${this._selected === e.timestamp ? "active" : ""}"
            role="button"
            tabindex="0"
            aria-pressed=${this._selected === e.timestamp ? "true" : "false"}
            @click=${() => this._open(e)}
            @keydown=${onActivateKey(() => this._open(e))}
          >
            <div class="grow">
              <div class="title">${this._date(e.timestamp)}</div>
              <div class="sub">${this._status(e.status)} · ${e.duration} · ${e.area}</div>
            </div>
            ${this._selected === e.timestamp && this._loading
              ? html`<span class="hint">…</span>`
              : e.completed === undefined
                ? nothing
                : html`<span class="badge ${e.completed ? "" : "warn"}">${e.completed ? this.t("completed") : this.t("interrupted")}</span>`}
          </div>`,
        )}
      </div>
    </div>`;
  }

  static styles = sectionStyles;
}
