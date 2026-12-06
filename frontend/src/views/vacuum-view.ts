// <dc-vacuum-view> : carte en direct + état + sections (Nettoyage, Carte, Programmes).
// Utilisé par le panneau latéral et par la carte Lovelace.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { callVacuum, roomNamesOf, subscribeMap, vacuumEntityOf, type DeviceInfo, type MapEvent } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import {
  icon,
  mdiBattery,
  mdiBroom,
  mdiCalendarClock,
  mdiClose,
  mdiCog,
  mdiCrosshairsGps,
  mdiFloorPlan,
  mdiHistoryTab,
  mdiHomeImportOutline,
  mdiMapMarkerPath,
  mdiLock,
  mdiLockOpenVariant,
  mdiPause,
  mdiPlay,
  mdiStop,
  mdiTimerOutline,
  mdiWrench,
} from "../icons";
import type { DcMapView, MapTapDetail } from "../map/map-view";
import "../map/map-view";
import { MapModel, type Obstacle } from "../map/model";
import { obstacleName } from "./obstacles";
import "./error-banner";
import "./temp-map-banner";
import { readPalette, type Palette } from "../map/palette";
import type { Shape } from "../map/shapes";
import "./clean-section";
import "./editor-section";
import "./history-section";
import "./maintenance-section";
import "./schedules-section";
import "./settings-section";
import { DEFAULT_MAP_STATE, type SectionBase } from "./section";

export type Section = "clean" | "edit" | "schedules" | "settings" | "maintenance" | "history";
export type Variant = "full" | "map" | "compact";

export const SECTIONS: Array<{ id: Section; label: StringKey; icon: string; tag: string }> = [
  { id: "clean", label: "section_clean", icon: mdiBroom, tag: "dc-clean-section" },
  { id: "edit", label: "section_edit", icon: mdiMapMarkerPath, tag: "dc-editor-section" },
  { id: "schedules", label: "section_schedules", icon: mdiCalendarClock, tag: "dc-schedules-section" },
  { id: "settings", label: "section_settings", icon: mdiCog, tag: "dc-settings-section" },
  { id: "maintenance", label: "section_maintenance", icon: mdiWrench, tag: "dc-maintenance-section" },
  { id: "history", label: "section_history", icon: mdiHistoryTab, tag: "dc-history-section" },
];

@customElement("dc-vacuum-view")
export class DcVacuumView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  /** Onglets proposés (défaut : tous). */
  @property({ attribute: false }) tabs?: Section[];
  /** full = tout ; map = carte seule ; compact = carte + boutons principaux. */
  @property() variant: Variant = "full";
  /** Hauteur automatique (carte Lovelace sans hauteur) : tout s'affiche, la page défile. */
  @property({ type: Boolean, reflect: true, attribute: "auto-height" }) autoHeight = false;
  /** Dans une page qui défile : un doigt fait défiler, deux doigts déplacent la carte. */
  @property({ type: Boolean }) cooperative = false;

  @state() private _locked = false;

  @state() private _model?: MapModel;
  @state() private _error = false;
  @state() private _palette?: Palette;
  @state() private _section: Section = "clean";
  @state() private _mapView?: DcMapView;
  @state() private _obstacle?: Obstacle;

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

  private get _lockKey(): string {
    return `dreame_control.lock.${this.device?.entry_id}`;
  }

  private _toggleLock(): void {
    this._locked = !this._locked;
    localStorage.setItem(this._lockKey, this._locked ? "1" : "0");
  }

  private _subscribe(): void {
    if (!this.hass || !this.device || !this.isConnected) return;
    if (this._subscribedTo === this.device.entry_id) return;
    this._unsubscribe();
    this._subscribedTo = this.device.entry_id;
    this._locked = localStorage.getItem(this._lockKey) === "1";
    this._model = undefined;
    this._error = false;
    this._unsub = subscribeMap(this.hass, this.device.entry_id, 0, (ev: MapEvent) => {
      this._model = new MapModel(ev.map, { ...ev.names, ...roomNamesOf(this._vacuum) }, this._vacuum?.state === "docked");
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

  // --- Rendu --------------------------------------------------------------

  /** Photo d'un obstacle (servie par la caméra de carte de l'intégration). */
  private _renderObstacle(o: Obstacle) {
    const cams = this.device?.entities.camera ?? {};
    const camera = cams.map_map ?? Object.entries(cams).find(([k]) => !k.includes("data"))?.[1];
    const token = camera ? this.hass?.states[camera]?.attributes.access_token : undefined;
    const src = camera && token && o.hasPicture ? `/api/dreame_control/camera_map_obstacle_proxy/${camera}?token=${token}&index=${o.key}` : undefined;
    return html`<div class="popup">
      <div class="popup-head">
        <b>${obstacleName(this.hass, o.type)}</b>
        <button class="banner-close" @click=${() => (this._obstacle = undefined)}>${icon(mdiClose, 16)}</button>
      </div>
      ${src ? html`<img src=${src} alt="" />` : html`<div class="chip">${this._t("no_photo")}</div>`}
    </div>`;
  }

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

  /** Section affichée : même instance tant que l'onglet ne change pas. */
  private _sectionCache?: { tag: string; el: SectionBase };

  /** Ordre de nettoyage activé sur le robot : numéros sur les étiquettes. */
  private get _showOrder(): boolean {
    const id = this.device?.entities.switch?.cleaning_sequence;
    return !!id && this.hass?.states[id]?.state === "on";
  }

  private get _sections() {
    const allowed = this.tabs?.length ? SECTIONS.filter((s) => this.tabs!.includes(s.id)) : SECTIONS;
    return allowed.length ? allowed : SECTIONS;
  }

  /** Barre compacte : démarrer / pause, arrêt, base. */
  private _renderCompact(vac: HassEntity) {
    const hass = this.hass!;
    const cleaning = vac.state === "cleaning";
    return html`<div class="compact">
      <button class="cbtn main" @click=${() => callVacuum(hass, cleaning ? "pause" : "start", vac.entity_id)}>
        ${icon(cleaning ? mdiPause : mdiPlay)} ${this._t(cleaning ? "pause" : vac.state === "paused" ? "resume" : "start")}
      </button>
      <button class="cbtn" title=${this._t("stop")} @click=${() => callVacuum(hass, "stop", vac.entity_id)}>${icon(mdiStop)}</button>
      <button class="cbtn" title=${this._t("dock")} @click=${() => callVacuum(hass, "return_to_base", vac.entity_id)}>${icon(mdiHomeImportOutline)}</button>
    </div>`;
  }

  private _renderSection() {
    const sections = this._sections;
    if (!sections.some((s) => s.id === this._section)) this._section = sections[0].id;
    const { tag } = sections.find((s) => s.id === this._section)!;
    if (this._sectionCache?.tag !== tag) {
      const fresh = document.createElement(tag) as SectionBase;
      fresh.classList.add("section");
      this._sectionCache = { tag, el: fresh };
    }
    const el = this._sectionCache.el;
    el.hass = this.hass;
    el.device = this.device;
    el.model = this._model;
    el.mapView = this._mapView;
    return el;
  }

  render() {
    if (!this.device) return html`<div class="message">${this._t("no_device")}</div>`;
    const vac = this._vacuum;
    const mapState = this._sectionEl?.mapState() ?? DEFAULT_MAP_STATE;
    const model = mapState.override?.model ?? this._model;
    return html`
      <div class="layout" @map-state-changed=${() => this.requestUpdate()}>
        <div class="map-area" style=${this.autoHeight && model && !model.empty ? `aspect-ratio:${model.bounds.w} / ${model.bounds.h + 12}` : ""}>
          ${model && !model.empty
            ? html`<dc-map-view
                .model=${model}
                .palette=${this._palette}
                .selected=${mapState.selected}
                .shapes=${mapState.shapes}
                .hideRestrictions=${mapState.hideRestrictions}
                .showOrder=${this._showOrder}
                .cooperative=${this.cooperative}
                .locked=${this._locked}
                .hintTouch=${this._t("hint_two_fingers")}
                .hintWheel=${this._t("hint_ctrl_wheel")}
                @map-tap=${(e: CustomEvent<MapTapDetail>) => this._sectionEl?.onMapTap(e.detail)}
                @shape-change=${(e: CustomEvent<Shape>) => this._sectionEl?.onShapeChange(e.detail)}
                @shape-delete=${(e: CustomEvent<Shape>) => this._sectionEl?.onShapeDelete(e.detail)}
                @obstacle-tap=${(e: CustomEvent<Obstacle>) => (this._obstacle = e.detail)}
              ></dc-map-view>`
            : html`<div class="message">${this._error ? this._t("map_error") : model ? this._t("empty_map") : this._t("loading_map")}</div>`}
          ${mapState.override
            ? html`<div class="banner">
                <span>${mapState.override.label}</span>
                <button class="banner-close" @click=${() => this._sectionEl?.onOverrideClose()}>${icon(mdiClose, 18)} ${this._t("back_to_live")}</button>
              </div>`
            : vac
              ? html`<div class="top">
                  ${this._renderStatus(vac)}
                  <dc-error-banner .hass=${this.hass} .device=${this.device}></dc-error-banner>
                  <dc-temp-map-banner .hass=${this.hass} .device=${this.device}></dc-temp-map-banner>
                </div>`
              : nothing}
          ${this._obstacle ? this._renderObstacle(this._obstacle) : nothing}
          <button class="fab" title=${this._t("locate_robot")} @click=${() => this._map?.locate()}>${icon(mdiCrosshairsGps)}</button>
          <button class="fab lock ${this._locked ? "on" : ""}" title=${this._t(this._locked ? "unlock_map" : "lock_map")} @click=${this._toggleLock}>
            ${icon(this._locked ? mdiLock : mdiLockOpenVariant)}
          </button>
        </div>
        ${this.variant === "map"
          ? nothing
          : this.variant === "compact"
            ? vac
              ? this._renderCompact(vac)
              : nothing
            : html`<div class="controls">
          ${this._sections.length > 1
            ? html`<nav class="tabs">
            ${this._sections.map(
              (s) => html`<button class=${this._section === s.id ? "on" : ""} @click=${() => (this._section = s.id)}>
                ${icon(s.icon, 18)}<span>${this._t(s.label)}</span>
              </button>`,
            )}
          </nav>`
            : nothing}
          <div class="scroll">${vac ? this._renderSection() : nothing}</div>
        </div>`}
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
    .top {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 56px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      z-index: 2;
      pointer-events: none;
    }
    dc-error-banner,
    dc-temp-map-banner {
      pointer-events: auto;
      max-width: 460px;
    }
    .status {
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
    .banner {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 56px;
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      padding: 6px 6px 6px 12px;
      border-radius: 18px;
      font-size: 13px;
      font-weight: 500;
      background: color-mix(in srgb, var(--card-background-color, #fff) 90%, transparent);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
    }
    .popup {
      position: absolute;
      left: 50%;
      bottom: 12px;
      transform: translateX(-50%);
      width: min(320px, calc(100% - 24px));
      padding: 10px;
      border-radius: 14px;
      background: var(--card-background-color, #fff);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      display: flex;
      flex-direction: column;
      gap: 8px;
      z-index: 3;
    }
    .popup-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .popup img {
      width: 100%;
      border-radius: 10px;
    }
    .banner span {
      flex: 1;
    }
    .banner-close {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 14px;
      border: none;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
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
    .fab.lock {
      top: 56px;
    }
    .fab.lock.on {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .controls {
      display: flex;
      flex-direction: column;
      border-top: 1px solid var(--divider-color);
      max-height: 55%;
      min-height: 0;
      box-sizing: border-box;
    }
    /* Onglets fixes : seul le contenu de l'onglet défile. */
    .scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 12px 16px 16px;
    }
    /* Hauteur automatique : la carte suit la forme du logement, tout s'affiche. */
    :host([auto-height]) .map-area {
      flex: none;
      min-height: 260px;
      max-height: 70vh;
    }
    :host([auto-height]) .controls {
      max-height: none;
    }
    :host([auto-height]) .scroll {
      overflow: visible;
    }
    .compact {
      display: flex;
      gap: 8px;
      padding: 10px 12px;
      border-top: 1px solid var(--divider-color);
    }
    .cbtn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-width: 44px;
      height: 40px;
      border-radius: 20px;
      border: none;
      font: inherit;
      font-weight: 500;
      cursor: pointer;
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
      color: var(--primary-text-color);
    }
    .cbtn.main {
      flex: 1;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .tabs {
      display: flex;
      flex-shrink: 0;
      gap: 4px;
      border-bottom: 1px solid var(--divider-color);
      padding: 0 8px;
    }
    .tabs button {
      flex: 1;
      min-width: 0;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      padding: 8px 2px 6px;
      border: none;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--secondary-text-color);
      font: inherit;
      font-size: 11px;
      cursor: pointer;
      white-space: nowrap;
    }
    .tabs button span {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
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
      :host([auto-height]) .layout {
        align-items: flex-start;
      }
      :host([auto-height]) .map-area {
        flex: 1;
        max-height: none;
      }
      .controls {
        width: 400px;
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
