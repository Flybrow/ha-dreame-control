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
  mdiPlus,
  mdiRepeat,
  mdiStop,
  mdiTimerOutline,
} from "../icons";
import type { DcMapView, MapTapDetail } from "../map/map-view";
import "../map/map-view";
import { MapModel } from "../map/model";
import { readPalette, type Palette } from "../map/palette";
import { normalized, rectAround, type Shape } from "../map/shapes";

type Mode = "all" | "rooms" | "zone";

/** Nombre maximal de zones d'un nettoyage, comme dans l'appli. */
const MAX_ZONES = 5;
const DEFAULT_ZONE_SIZE = 1500;

@customElement("dc-vacuum-view")
export class DcVacuumView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _model?: MapModel;
  @state() private _error = false;
  @state() private _mode: Mode = "all";
  @state() private _selected: Set<number> = new Set();
  @state() private _zones: Shape[] = [];
  @state() private _repeats = 1;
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
    if (mode !== "rooms") this._selected = new Set();
    if (mode !== "zone") this._zones = [];
    if (mode === "zone" && !this._zones.length) this._addZone();
  }

  private _addZone(): void {
    if (!this._map || this._zones.length >= MAX_ZONES) return;
    const [x, y] = this._map.centerMm();
    // Décalage léger pour ne pas empiler les zones exactement.
    const shift = this._zones.length * 300;
    this._zones = [...this._zones, rectAround(x + shift, y - shift, DEFAULT_ZONE_SIZE, "zone")];
  }

  private _onShapeChange(ev: CustomEvent<Shape>): void {
    this._zones = this._zones.map((z) => (z.id === ev.detail.id ? ev.detail : z));
  }

  private _onShapeDelete(ev: CustomEvent<Shape>): void {
    this._zones = this._zones.filter((z) => z.id !== ev.detail.id);
  }

  private async _start(): Promise<void> {
    const vac = this._vacuum;
    if (!vac || !this.hass) return;
    if (vac.state === "paused" || this._mode === "all") {
      await callVacuum(this.hass, "start", vac.entity_id);
    } else if (this._mode === "zone" && this._zones.length) {
      await callDreame(this.hass, "vacuum_clean_zone", vac.entity_id, {
        zone: this._zones.map(normalized),
        repeats: this._repeats,
      });
    } else if (this._mode === "rooms" && this._selected.size) {
      // Ordre de nettoyage = ordre de sélection.
      await callDreame(this.hass, "vacuum_clean_segment", vac.entity_id, {
        segments: [...this._selected],
        repeats: this._repeats,
      });
    }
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

  private _renderZoneTools() {
    return html`
      <div class="zone-tools">
        <span class="hint">${this._t("zone_hint")}</span>
        <button class="chip-button" ?disabled=${this._zones.length >= MAX_ZONES} @click=${this._addZone}>
          ${icon(mdiPlus, 18)} ${this._t("add_zone")}
        </button>
      </div>
    `;
  }

  private _renderRepeats() {
    return html`
      <div class="row">
        <span class="row-label">${icon(mdiRepeat, 18)} ${this._t("passes")}</span>
        <div class="segmented">
          ${[1, 2, 3].map(
            (n) => html`<button class=${this._repeats === n ? "on" : ""} @click=${() => (this._repeats = n)}>${n}×</button>`,
          )}
        </div>
      </div>
    `;
  }

  private _renderControls(vac: HassEntity) {
    const cleaning = vac.state === "cleaning";
    const paused = vac.state === "paused";
    const count = this._mode === "zone" ? this._zones.length : this._selected.size;
    const ready = paused || this._mode === "all" || count > 0;
    const startLabel = paused
      ? this._t("resume")
      : this._mode === "rooms" && count
        ? this._t("clean_rooms", { count })
        : this._mode === "zone" && count
          ? this._t("clean_zones", { count })
          : this._t("start");
    return html`
      <div class="controls">
        <div class="segmented modes">
          <button class=${this._mode === "all" ? "on" : ""} @click=${() => this._setMode("all")}>${this._t("mode_all")}</button>
          <button class=${this._mode === "rooms" ? "on" : ""} @click=${() => this._setMode("rooms")}>${this._t("mode_rooms")}</button>
          <button class=${this._mode === "zone" ? "on" : ""} @click=${() => this._setMode("zone")}>${this._t("mode_zone")}</button>
        </div>
        ${this._mode === "rooms" && !count ? html`<div class="hint">${this._t("select_rooms")}</div>` : nothing}
        ${this._mode === "zone" ? this._renderZoneTools() : nothing}
        ${this._mode !== "all" ? this._renderRepeats() : nothing}
        <div class="actions">
          ${cleaning
            ? html`<button class="main" @click=${() => this._call("pause")}>${icon(mdiPause)} ${this._t("pause")}</button>`
            : html`<button class="main" ?disabled=${!ready} @click=${this._start}>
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
      <div class="layout">
      <div class="map-area">
        ${model && !model.empty
          ? html`<dc-map-view
              .model=${model}
              .palette=${this._palette}
              .selected=${this._selected}
              .shapes=${this._zones}
              @map-tap=${this._onTap}
              @shape-change=${this._onShapeChange}
              @shape-delete=${this._onShapeDelete}
            ></dc-map-view>`
          : html`<div class="message">${this._error ? this._t("map_error") : model ? this._t("empty_map") : this._t("loading_map")}</div>`}
        ${vac ? this._renderStatus(vac) : nothing}
        <button class="fab" title=${this._t("reset_view")} @click=${() => this._map?.resetView()}>${icon(mdiCrosshairsGps)}</button>
      </div>
      ${vac ? this._renderControls(vac) : nothing}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
      color: var(--primary-text-color);
      container-type: inline-size;
    }
    .layout {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    /* Écran large (PC, tablette paysage) : commandes en colonne à droite. */
    @container (min-width: 820px) {
      .layout {
        flex-direction: row;
      }
      .controls {
        width: 340px;
        flex-shrink: 0;
        border-top: none;
        border-left: 1px solid var(--divider-color);
        overflow-y: auto;
        justify-content: flex-start;
      }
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
    .zone-tools {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .zone-tools .hint {
      text-align: left;
    }
    .chip-button {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
      padding: 6px 12px;
      border-radius: 16px;
      border: 1px solid var(--primary-color);
      background: transparent;
      color: var(--primary-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }
    .chip-button[disabled] {
      opacity: 0.4;
      cursor: default;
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
