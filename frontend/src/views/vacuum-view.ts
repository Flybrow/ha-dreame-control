// <dc-vacuum-view> : carte en direct + état + commandes d'un appareil.
// Utilisé par le panneau latéral et par la carte Lovelace.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { callDreame, callVacuum, entityOf, subscribeMap, vacuumEntityOf, type DeviceInfo, type MapEvent } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import {
  icon,
  mdiBattery,
  mdiCrosshairsGps,
  mdiFan,
  mdiFloorPlan,
  mdiHomeImportOutline,
  mdiPause,
  mdiPlay,
  mdiStop,
  mdiTimerOutline,
} from "../icons";
import type { DcMapView, MapTapDetail } from "../map/map-view";
import "../map/map-view";
import { MapModel } from "../map/model";
import { readPalette, type Palette } from "../map/palette";

type Mode = "all" | "rooms";

@customElement("dc-vacuum-view")
export class DcVacuumView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _model?: MapModel;
  @state() private _error = false;
  @state() private _mode: Mode = "all";
  @state() private _selected: Set<number> = new Set();
  @state() private _palette?: Palette;

  @query("dc-map-view") private _map?: DcMapView;

  private _unsub?: Promise<() => Promise<void>>;
  private _subscribedTo?: string;
  private _themeKey = "";

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._subscribe();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._unsubscribe();
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("device") || (changed.has("hass") && !this._subscribedTo)) this._subscribe();
    if (changed.has("hass") && this.hass) {
      const key = `${this.hass.themes?.darkMode}:${(this.hass.themes as { theme?: string } | undefined)?.theme}`;
      if (key !== this._themeKey) {
        this._themeKey = key;
        this._palette = readPalette(this, !!this.hass.themes?.darkMode);
      }
    }
  }

  private _subscribe(): void {
    if (!this.hass || !this.device || !this.isConnected) return;
    if (this._subscribedTo === this.device.entry_id) return;
    this._unsubscribe();
    this._subscribedTo = this.device.entry_id;
    this._model = undefined;
    this._error = false;
    this._unsub = subscribeMap(this.hass, this.device.entry_id, 0, (ev: MapEvent) => {
      this._model = new MapModel(ev.map, { ...ev.names, ...this._roomNames() });
    });
    this._unsub.catch(() => {
      this._error = true;
      this._subscribedTo = undefined;
    });
  }

  private _unsubscribe(): void {
    const unsub = this._unsub;
    this._unsub = undefined;
    this._subscribedTo = undefined;
    unsub?.then((fn) => fn()).catch(() => undefined);
  }

  // --- Entités ------------------------------------------------------------

  private get _vacuum(): HassEntity | undefined {
    const id = this.device && vacuumEntityOf(this.device);
    return id ? this.hass?.states[id] : undefined;
  }

  private _entity(platform: string, key: string): HassEntity | undefined {
    const id = this.device && entityOf(this.device, platform, key);
    return id ? this.hass?.states[id] : undefined;
  }

  /** Noms des pièces traduits par l'intégration (attribut « rooms » de l'aspirateur). */
  private _roomNames(): Record<string, string> {
    const rooms = this._vacuum?.attributes.rooms as Record<string, Array<{ id: number; name: string }>> | undefined;
    const names: Record<string, string> = {};
    for (const list of Object.values(rooms ?? {})) for (const r of list) names[String(r.id)] = r.name;
    return names;
  }

  private _format(obj: HassEntity, state?: string): string {
    return this.hass?.formatEntityState?.(obj, state) ?? state ?? obj.state;
  }

  // --- Actions ------------------------------------------------------------

  private _onTap(ev: CustomEvent<MapTapDetail>): void {
    if (this._mode !== "rooms" || !ev.detail.room) return;
    const next = new Set(this._selected);
    next.has(ev.detail.room) ? next.delete(ev.detail.room) : next.add(ev.detail.room);
    this._selected = next;
  }

  private _setMode(mode: Mode): void {
    this._mode = mode;
    if (mode === "all") this._selected = new Set();
  }

  private async _start(): Promise<void> {
    const vac = this._vacuum;
    if (!vac || !this.hass) return;
    if (vac.state === "paused" || this._mode === "all" || !this._selected.size) {
      await callVacuum(this.hass, "start", vac.entity_id);
      return;
    }
    // Ordre de nettoyage = ordre de sélection.
    await callDreame(this.hass, "vacuum_clean_segment", vac.entity_id, { segments: [...this._selected] });
  }

  private _call(service: string): void {
    const vac = this._vacuum;
    if (vac && this.hass) callVacuum(this.hass, service, vac.entity_id);
  }

  private _setSuction(option: string): void {
    const sel = this._entity("select", "suction_level");
    if (sel && this.hass) this.hass.callService("select", "select_option", { entity_id: sel.entity_id, option });
  }

  // --- Rendu --------------------------------------------------------------

  private _renderStatus(vac: HassEntity) {
    const a = vac.attributes;
    const battery = a.battery_level ?? a.battery;
    return html`
      <div class="status">
        <span class="chip state">${this._format(vac)}</span>
        ${battery != null ? html`<span class="chip">${icon(mdiBattery, 16)} ${battery} %</span>` : nothing}
        ${a.cleaned_area ? html`<span class="chip">${icon(mdiFloorPlan, 16)} ${a.cleaned_area} m²</span>` : nothing}
        ${a.cleaning_time ? html`<span class="chip">${icon(mdiTimerOutline, 16)} ${a.cleaning_time} min</span>` : nothing}
      </div>
    `;
  }

  private _renderSuction() {
    const sel = this._entity("select", "suction_level");
    const options: string[] = sel?.attributes.options ?? [];
    if (!sel || !options.length) return nothing;
    return html`
      <div class="row">
        <span class="row-label">${icon(mdiFan, 18)} ${this._t("suction")}</span>
        <div class="segmented">
          ${options.map(
            (o) => html`<button class=${sel.state === o ? "on" : ""} @click=${() => this._setSuction(o)}>${this._format(sel, o)}</button>`,
          )}
        </div>
      </div>
    `;
  }

  private _renderControls(vac: HassEntity) {
    const cleaning = vac.state === "cleaning";
    const paused = vac.state === "paused";
    const count = this._selected.size;
    const startLabel = paused
      ? this._t("resume")
      : this._mode === "rooms" && count
        ? this._t("clean_rooms", { count })
        : this._t("start");
    return html`
      <div class="controls">
        <div class="segmented modes">
          <button class=${this._mode === "all" ? "on" : ""} @click=${() => this._setMode("all")}>${this._t("mode_all")}</button>
          <button class=${this._mode === "rooms" ? "on" : ""} @click=${() => this._setMode("rooms")}>${this._t("mode_rooms")}</button>
        </div>
        ${this._mode === "rooms" && !count ? html`<div class="hint">${this._t("select_rooms")}</div>` : nothing}
        <div class="actions">
          ${cleaning
            ? html`<button class="main" @click=${() => this._call("pause")}>${icon(mdiPause)} ${this._t("pause")}</button>`
            : html`<button class="main" ?disabled=${this._mode === "rooms" && !count && !paused} @click=${this._start}>
                ${icon(mdiPlay)} ${startLabel}
              </button>`}
          <button class="secondary" title=${this._t("stop")} @click=${() => this._call("stop")}>${icon(mdiStop)}</button>
          <button class="secondary" title=${this._t("dock")} @click=${() => this._call("return_to_base")}>${icon(mdiHomeImportOutline)}</button>
        </div>
        ${this._renderSuction()}
      </div>
    `;
  }

  render() {
    if (!this.device) return html`<div class="message">${this._t("no_device")}</div>`;
    const vac = this._vacuum;
    const model = this._model;
    return html`
      <div class="map-area">
        ${model && !model.empty
          ? html`<dc-map-view .model=${model} .palette=${this._palette} .selected=${this._selected} @map-tap=${this._onTap}></dc-map-view>`
          : html`<div class="message">${this._error ? this._t("map_error") : model ? this._t("empty_map") : this._t("loading_map")}</div>`}
        ${vac ? this._renderStatus(vac) : nothing}
        <button class="fab" title=${this._t("reset_view")} @click=${() => this._map?.resetView()}>${icon(mdiCrosshairsGps)}</button>
      </div>
      ${vac ? this._renderControls(vac) : nothing}
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
      color: var(--primary-text-color);
    }
    .map-area {
      position: relative;
      flex: 1;
      min-height: 240px;
    }
    dc-map-view {
      position: absolute;
      inset: 0;
    }
    .message {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
      padding: 16px;
      text-align: center;
    }
    .status {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 56px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      pointer-events: none;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 16px;
      font-size: 13px;
      background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }
    .chip.state {
      font-weight: 500;
    }
    .fab {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--primary-text-color);
      background: var(--card-background-color, #fff);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
      cursor: pointer;
    }
    .controls {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px 16px 16px;
      border-top: 1px solid var(--divider-color);
    }
    .hint {
      font-size: 13px;
      color: var(--secondary-text-color);
      text-align: center;
    }
    .segmented {
      display: flex;
      gap: 2px;
      padding: 2px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
      overflow-x: auto;
    }
    .segmented button {
      flex: 1;
      min-width: 0;
      padding: 8px 10px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 14px;
      white-space: nowrap;
      cursor: pointer;
    }
    .segmented button.on {
      background: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color, #fff));
      color: var(--primary-text-color);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
      font-weight: 500;
    }
    .actions {
      display: flex;
      gap: 8px;
    }
    .actions button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 44px;
      border-radius: 22px;
      border: none;
      font: inherit;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
    }
    .actions .main {
      flex: 1;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .actions .main[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    .actions .secondary {
      width: 44px;
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
      color: var(--primary-text-color);
    }
    .row {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .row-label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-vacuum-view": DcVacuumView;
  }
}
