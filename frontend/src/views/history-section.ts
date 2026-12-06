// <dc-history-section> : derniers nettoyages ; un nettoyage choisi s'affiche
// sur la carte principale (avec son trajet) jusqu'au retour au direct.

import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { errorText, fetchHistoryMap, roomNamesOf } from "../api";
import type { StringKey } from "../i18n";
import { MapModel } from "../map/model";
import { DEFAULT_MAP_STATE, SectionBase, type MapState } from "./section";
import { sectionStyles } from "./styles";

interface Entry {
  index: number;
  timestamp: number;
  duration: string;
  area: string;
  status: string;
  completed: boolean;
}

const STATUS_KEYS: Record<string, StringKey> = {
  cleaning: "hist_cleaning",
  room_cleaning: "hist_room_cleaning",
  zone_cleaning: "hist_zone_cleaning",
  spot_cleaning: "hist_spot_cleaning",
  fast_mapping: "hist_fast_mapping",
  cruising: "hist_cruising",
};

@customElement("dc-history-section")
export class DcHistorySection extends SectionBase {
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
    const id = this.device?.entities.sensor?.cleaning_history;
    const attrs = (id && this.hass?.states[id]?.attributes) || {};
    return Object.values(attrs)
      .filter((v): v is Record<string, unknown> => !!v && typeof v === "object" && "timestamp" in (v as object))
      .map((v, i) => ({
        index: i + 1,
        timestamp: Number(v.timestamp),
        duration: String(v.cleaning_time ?? ""),
        area: String(v.cleaned_area ?? ""),
        status: String(v.status ?? ""),
        completed: !!v.completed,
      }));
  }

  private _status(raw: string): string {
    const key = STATUS_KEYS[raw.toLowerCase().replace(/\s+/g, "_")];
    return key ? this.t(key) : raw;
  }

  private _date(ts: number): string {
    const lang = this.hass?.locale?.language ?? this.hass?.language;
    return new Date(ts * 1000).toLocaleString(lang, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  private async _open(entry: Entry): Promise<void> {
    if (!this.hass || !this.device) return;
    if (this._selected === entry.index) {
      this.onOverrideClose();
      return;
    }
    this._selected = entry.index;
    this._loading = true;
    this._error = undefined;
    try {
      const ev = await fetchHistoryMap(this.hass, this.device.entry_id, entry.index);
      if (this._selected !== entry.index) return;
      this._override = { model: new MapModel(ev.map, { ...ev.names, ...roomNamesOf(this.vacuum) }), label: `${this._status(entry.status)} · ${this._date(entry.timestamp)}` };
    } catch (err) {
      this._error = this.t("error_prefix", { error: errorText(err) });
      this._selected = undefined;
    } finally {
      this._loading = false;
    }
  }

  render() {
    const entries = this._entries;
    if (!entries.length) return html`<div class="hint center">${this.t("history_none")}</div>`;
    return html`
      <div class="hint">${this.t("history_tap")}</div>
      ${this._error ? html`<div class="message error">${this._error}</div>` : nothing}
      <div class="list">
        ${entries.map(
          (e) => html`<div class="item clickable ${this._selected === e.index ? "active" : ""}" @click=${() => this._open(e)}>
            <div class="grow">
              <div class="title">${this._date(e.timestamp)}</div>
              <div class="sub">${this._status(e.status)} · ${e.duration} · ${e.area}</div>
            </div>
            ${this._selected === e.index && this._loading
              ? html`<span class="hint">…</span>`
              : html`<span class="badge ${e.completed ? "" : "warn"}">${e.completed ? this.t("completed") : this.t("interrupted")}</span>`}
          </div>`,
        )}
      </div>
    `;
  }

  static styles = sectionStyles;
}
