// Base commune des vues d'un appareil (disposition classique et disposition appli) :
// abonnement à la carte, sections, verrou, couche « carte » (carte, bandeaux, boutons).

import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";
import { roomNamesOf, subscribeMap, vacuumEntityOf, type DeviceInfo, type MapEvent } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiBattery, mdiClose, mdiCrosshairsGps, mdiFloorPlan, mdiLock, mdiLockOpenVariant, mdiTimerOutline } from "../icons";
import type { DcMapView, MapTapDetail } from "../map/map-view";
import "../map/map-view";
import { MapModel, type Obstacle } from "../map/model";
import { readPalette, type Palette } from "../map/palette";
import type { Shape } from "../map/shapes";
import "./clean-section";
import "./editor-section";
import "./error-banner";
import "./history-section";
import "./maintenance-section";
import { obstacleName } from "./obstacles";
import "./schedules-section";
import { DEFAULT_MAP_STATE, type MapState, type SectionBase } from "./section";
import { SECTIONS, type Section } from "./sections";
import "./settings-section";
import "./temp-map-banner";

/** Nouvel essai d'abonnement à la carte : 2 s, puis de plus en plus espacé (1 min max). */
const RETRY_MIN = 2000;
const RETRY_MAX = 60000;

export abstract class ViewBase extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  /** Onglets proposés (défaut : tous). */
  @property({ attribute: false }) tabs?: Section[];
  /** Dans une page qui défile : un doigt fait défiler, deux doigts déplacent la carte. */
  @property({ type: Boolean }) cooperative = false;

  @state() protected _model?: MapModel;
  @state() protected _error = false;
  @state() protected _palette?: Palette;
  @state() protected _section: Section = "clean";
  @state() protected _mapView?: DcMapView;
  @state() protected _obstacle?: Obstacle;
  @state() protected _locked = false;
  @state() protected _tilted = false;

  @query("dc-map-view") protected _map?: DcMapView;
  @query(".section") protected _sectionEl?: SectionBase;

  private _unsub?: Promise<() => Promise<void>>;
  private _subscribedTo?: string;
  /** Numéro d'abonnement : les messages d'un ancien abonnement sont ignorés. */
  private _gen = 0;
  private _retryTimer?: number;
  private _retryDelay = RETRY_MIN;
  private _conn?: HomeAssistant["connection"];
  /** Reconnexion (redémarrage de HA) : on se réabonne, l'intégration peut avoir rechargé. */
  private _onReady = () => {
    window.clearTimeout(this._retryTimer);
    this._retryDelay = RETRY_MIN;
    this._retryTimer = window.setTimeout(() => this._subscribe(true), 1000);
  };
  private _themeKey = "";
  /** Section affichée : même instance tant que l'onglet et le robot ne changent pas. */
  private _sectionCache?: { key: string; el: SectionBase };

  protected _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._subscribe();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._unsubscribe();
    window.clearTimeout(this._retryTimer);
    this._conn?.removeEventListener("ready", this._onReady);
    this._conn = undefined;
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("device")) this._subscribe();
    else if (changed.has("hass") && !this._unsub && this._retryTimer === undefined) this._subscribe();
    if (changed.has("hass") && this.hass) {
      const themes = this.hass.themes as { darkMode?: boolean; theme?: string } | undefined;
      const selected = (this.hass as { selectedTheme?: { theme?: string; dark?: boolean } }).selectedTheme;
      const key = `${themes?.darkMode}:${themes?.theme}:${selected?.theme}:${selected?.dark}`;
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

  // --- Données --------------------------------------------------------------

  private get _lockKey(): string {
    return `dreame_control.lock.${this.device?.entry_id}`;
  }

  protected _toggleLock(): void {
    this._locked = !this._locked;
    localStorage.setItem(this._lockKey, this._locked ? "1" : "0");
  }

  private get _tiltKey(): string {
    return `dreame_control.tilt.${this.device?.entry_id}`;
  }

  protected _toggleTilt(): void {
    this._tilted = !this._tilted;
    localStorage.setItem(this._tiltKey, this._tilted ? "1" : "0");
  }

  /** @param retry nouvel essai pour le même robot : la dernière carte reste affichée. */
  private _subscribe(retry = false): void {
    window.clearTimeout(this._retryTimer);
    this._retryTimer = undefined;
    if (!this.hass || !this.device || !this.isConnected) return;
    const entry = this.device.entry_id;
    if (!retry && this._subscribedTo === entry && this._unsub) return;
    if (this._conn !== this.hass.connection) {
      this._conn?.removeEventListener("ready", this._onReady);
      this._conn = this.hass.connection;
      this._conn.addEventListener("ready", this._onReady);
    }
    const sameRobot = this._subscribedTo === entry;
    this._unsubscribe();
    this._subscribedTo = entry;
    if (!sameRobot) {
      this._locked = localStorage.getItem(this._lockKey) === "1";
      this._tilted = localStorage.getItem(this._tiltKey) === "1";
      this._model = undefined;
      this._obstacle = undefined;
      this._error = false;
      this._retryDelay = RETRY_MIN;
    }
    const gen = ++this._gen;
    const unsub = subscribeMap(this.hass, entry, 0, (ev: MapEvent) => {
      if (gen !== this._gen) return;
      // L'intégration a été rechargée : le flux d'origine est terminé.
      if ((ev as { reload?: boolean }).reload) return this._onReady();
      this._error = false;
      this._retryDelay = RETRY_MIN;
      this._model = new MapModel(ev.map, { ...ev.names, ...roomNamesOf(this._vacuum) }, this._vacuum?.state === "docked");
    });
    this._unsub = unsub;
    unsub.catch(() => {
      if (gen !== this._gen) return;
      this._unsub = undefined;
      this._error = !this._model;
      this._retryTimer = window.setTimeout(() => this._subscribe(true), this._retryDelay);
      this._retryDelay = Math.min(this._retryDelay * 2, RETRY_MAX);
    });
  }

  private _unsubscribe(): void {
    const unsub = this._unsub;
    this._unsub = undefined;
    this._gen++;
    unsub?.then((fn) => fn()).catch(() => undefined);
  }

  protected get _vacuum(): HassEntity | undefined {
    const id = this.device && vacuumEntityOf(this.device);
    return id ? this.hass?.states[id] : undefined;
  }

  /** Ordre de nettoyage activé sur le robot : numéros sur les étiquettes. */
  private get _showOrder(): boolean {
    const id = this.device?.entities.switch?.cleaning_sequence;
    return !!id && this.hass?.states[id]?.state === "on";
  }

  protected get _sections() {
    const allowed = this.tabs?.length ? SECTIONS.filter((s) => this.tabs!.includes(s.id)) : SECTIONS;
    return allowed.length ? allowed : SECTIONS;
  }

  protected get _mapState(): MapState {
    return this._sectionEl?.mapState() ?? DEFAULT_MAP_STATE;
  }

  // --- Rendu ----------------------------------------------------------------

  /** Présentation des blocs de l'onglet : cartes (console) et grille (pages sans carte). */
  protected _sectionLook(): { console: boolean; wide: boolean } {
    return { console: false, wide: false };
  }

  protected _renderSection() {
    const sections = this._sections;
    if (!sections.some((s) => s.id === this._section)) this._section = sections[0].id;
    const { tag } = sections.find((s) => s.id === this._section)!;
    // Un autre robot : nouvelle section, pour ne rien garder (sélections, brouillons) de l'ancien.
    const key = `${tag}:${this.device?.entry_id}`;
    if (this._sectionCache?.key !== key) {
      const fresh = document.createElement(tag) as SectionBase;
      fresh.classList.add("section");
      this._sectionCache = { key, el: fresh };
    }
    const el = this._sectionCache.el;
    const look = this._sectionLook();
    el.toggleAttribute("console", look.console);
    el.toggleAttribute("wide", look.wide);
    el.hass = this.hass;
    el.device = this.device;
    el.model = this._model;
    el.mapView = this._mapView;
    return el;
  }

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

  /**
   * Couche « carte » : la carte et tout ce qui flotte dessus (état, erreurs,
   * nouvelle carte, photo d'obstacle, boutons localiser / verrouiller).
   * @param withStatus puces d'état sur la carte (inutile si un en-tête les affiche).
   * @param withFabs boutons localiser / verrouiller flottants (sinon : _renderMapButtons ailleurs).
   */
  protected _renderMapLayer(withStatus: boolean, withFabs = true) {
    const vac = this._vacuum;
    const mapState = this._mapState;
    const model = mapState.override?.model ?? this._model;
    return html`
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
            .tilted=${this._tilted}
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
          ? html`<div class="top ${withFabs ? "" : "full"}">
              ${withStatus ? this._renderStatus(vac) : nothing}
              <dc-error-banner .hass=${this.hass} .device=${this.device}></dc-error-banner>
              <dc-temp-map-banner .hass=${this.hass} .device=${this.device}></dc-temp-map-banner>
            </div>`
          : nothing}
      ${this._obstacle ? this._renderObstacle(this._obstacle) : nothing}
      ${withFabs ? this._renderMapButtons("fab") : nothing}
    `;
  }

  /** Boutons localiser / verrouiller (flottants ou dans un en-tête). */
  protected _renderMapButtons(cls: string) {
    return html`
      <button class=${cls} title=${this._t("locate_robot")} @click=${() => this._map?.locate()}>${icon(mdiCrosshairsGps)}</button>
      <button class="${cls} lock ${this._locked ? "on" : ""}" title=${this._t(this._locked ? "unlock_map" : "lock_map")} @click=${this._toggleLock}>
        ${icon(this._locked ? mdiLock : mdiLockOpenVariant)}
      </button>
      <button class="${cls} tilt ${this._tilted ? "on" : ""}" title=${this._t(this._tilted ? "view_2d" : "view_3d")} @click=${this._toggleTilt}>
        <span class="tilt-text">${this._tilted ? "2D" : "3D"}</span>
      </button>
    `;
  }
}

/** Styles de la couche « carte » (à placer dans un conteneur position: relative). */
export const mapLayerStyles = css`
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
  .top.full {
    right: 8px;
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
    z-index: 2;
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
    z-index: 2;
  }
  .fab.lock {
    top: 56px;
  }
  .fab.tilt {
    top: 104px;
  }
  .tilt-text {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  .fab.tilt.on,
  .fab.lock.on {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
`;
