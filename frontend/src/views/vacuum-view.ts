// <dc-vacuum-view> : carte en direct + état + sections (Nettoyage, Carte, Programmes).
// Utilisé par le panneau latéral et par la carte Lovelace.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { subscribeMap, vacuumEntityOf, type DeviceInfo, type MapEvent } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiBattery, mdiBroom, mdiCalendarClock, mdiCrosshairsGps, mdiFloorPlan, mdiMapMarkerPath, mdiTimerOutline } from "../icons";
import type { DcMapView, MapTapDetail } from "../map/map-view";
import "../map/map-view";
import { MapModel } from "../map/model";
import { readPalette, type Palette } from "../map/palette";
import type { Shape } from "../map/shapes";
import "./clean-section";
import "./editor-section";
import "./schedules-section";
import { DEFAULT_MAP_STATE, type SectionBase } from "./section";

type Section = "clean" | "edit" | "schedules";

const SECTIONS: Array<{ id: Section; label: StringKey; icon: string }> = [
  { id: "clean", label: "section_clean", icon: mdiBroom },
  { id: "edit", label: "section_edit", icon: mdiMapMarkerPath },
  { id: "schedules", label: "section_schedules", icon: mdiCalendarClock },
];

@customElement("dc-vacuum-view")
export class DcVacuumView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _model?: MapModel;
  @state() private _error = false;
  @state() private _palette?: Palette;
  @state() private _section: Section = "clean";
  @state() private _mapView?: DcMapView;

  @query("dc-map-view") private _map?: DcMapView;
  @query(".section") private _sectionEl?: SectionBase;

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

  protected updated(): void {
    // Les sections ont besoin de la carte (centre de la vue pour les nouvelles formes).
    if (this._map !== this._mapView) this._mapView = this._map;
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

  private get _vacuum(): HassEntity | undefined {
    const id = this.device && vacuumEntityOf(this.device);
    return id ? this.hass?.states[id] : undefined;
  }

  /** Noms des pièces traduits par l'intégration (attribut « rooms » de l'aspirateur). */
  private _roomNames(): Record<string, string> {
    const rooms = this._vacuum?.attributes.rooms as Record<string, Array<{ id: number; name: string }>> | undefined;
    const names: Record<string, string> = {};
    for (const list of Object.values(rooms ?? {})) for (const r of list) names[String(r.id)] = r.name;
    return names;
  }

  // --- Rendu --------------------------------------------------------------

  private _renderStatus(vac: HassEntity) {
    const a = vac.attributes;
    const battery = a.battery_level ?? a.battery;
    const state = this.hass?.formatEntityState?.(vac) ?? vac.state;
    return html`
      <div class="status">
        <span class="chip state">${state}</span>
        ${battery != null ? html`<span class="chip">${icon(mdiBattery, 16)} ${battery} %</span>` : nothing}
        ${a.cleaned_area ? html`<span class="chip">${icon(mdiFloorPlan, 16)} ${a.cleaned_area} m²</span>` : nothing}
        ${a.cleaning_time ? html`<span class="chip">${icon(mdiTimerOutline, 16)} ${a.cleaning_time} min</span>` : nothing}
      </div>
    `;
  }

  private _renderSection() {
    const common = { hass: this.hass, device: this.device, model: this._model, mapView: this._mapView };
    switch (this._section) {
      case "edit":
        return html`<dc-editor-section class="section" .hass=${common.hass} .device=${common.device} .model=${common.model} .mapView=${common.mapView}></dc-editor-section>`;
      case "schedules":
        return html`<dc-schedules-section class="section" .hass=${common.hass} .device=${common.device} .model=${common.model} .mapView=${common.mapView}></dc-schedules-section>`;
      default:
        return html`<dc-clean-section class="section" .hass=${common.hass} .device=${common.device} .model=${common.model} .mapView=${common.mapView}></dc-clean-section>`;
    }
  }

  render() {
    if (!this.device) return html`<div class="message">${this._t("no_device")}</div>`;
    const vac = this._vacuum;
    const model = this._model;
    const mapState = this._sectionEl?.mapState() ?? DEFAULT_MAP_STATE;
    return html`
      <div class="layout" @map-state-changed=${() => this.requestUpdate()}>
        <div class="map-area">
          ${model && !model.empty
            ? html`<dc-map-view
                .model=${model}
                .palette=${this._palette}
                .selected=${mapState.selected}
                .shapes=${mapState.shapes}
                .hideRestrictions=${mapState.hideRestrictions}
                @map-tap=${(e: CustomEvent<MapTapDetail>) => this._sectionEl?.onMapTap(e.detail)}
                @shape-change=${(e: CustomEvent<Shape>) => this._sectionEl?.onShapeChange(e.detail)}
                @shape-delete=${(e: CustomEvent<Shape>) => this._sectionEl?.onShapeDelete(e.detail)}
              ></dc-map-view>`
            : html`<div class="message">${this._error ? this._t("map_error") : model ? this._t("empty_map") : this._t("loading_map")}</div>`}
          ${vac ? this._renderStatus(vac) : nothing}
          <button class="fab" title=${this._t("reset_view")} @click=${() => this._map?.resetView()}>${icon(mdiCrosshairsGps)}</button>
        </div>
        <div class="controls">
          <nav class="tabs">
            ${SECTIONS.map(
              (s) => html`<button class=${this._section === s.id ? "on" : ""} @click=${() => (this._section = s.id)}>
                ${icon(s.icon, 18)}<span>${this._t(s.label)}</span>
              </button>`,
            )}
          </nav>
          ${vac ? this._renderSection() : nothing}
        </div>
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
      padding: 8px 16px 16px;
      border-top: 1px solid var(--divider-color);
      max-height: 55%;
      overflow-y: auto;
      box-sizing: border-box;
    }
    .tabs {
      display: flex;
      gap: 4px;
      border-bottom: 1px solid var(--divider-color);
      margin: 0 -16px;
      padding: 0 8px;
    }
    .tabs button {
      flex: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px 6px;
      border: none;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--secondary-text-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      white-space: nowrap;
    }
    .tabs button.on {
      color: var(--primary-color);
      border-bottom-color: var(--primary-color);
      font-weight: 500;
    }
    /* Écran large (PC, tablette paysage) : commandes en colonne à droite. */
    @container (min-width: 820px) {
      .layout {
        flex-direction: row;
      }
      .controls {
        width: 360px;
        max-height: none;
        flex-shrink: 0;
        border-top: none;
        border-left: 1px solid var(--divider-color);
      }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-vacuum-view": DcVacuumView;
  }
}
