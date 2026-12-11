// Base commune des vues d'un appareil (disposition classique et disposition appli) :
// abonnement à la carte, sections, verrou, couche « carte » (carte, bandeaux, boutons).

import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";
import { callDreame, errorText, isAdmin, roomNamesFor, subscribeLocalMap, subscribeMap, subscribeNativeMap, vacuumEntityOf, type DeviceInfo, type MapEvent } from "../api";
import { LocalMapFeed, localFloorOf, localFurnituresFor } from "../map/local-map";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { deepActiveElement } from "../focus";
import { haptic } from "../haptics";
import { localize, type StringKey } from "../i18n";
import {
  icon,
  mdiBattery,
  mdiBroom,
  mdiBullseye,
  mdiClose,
  mdiCog,
  mdiCrosshairsGps,
  mdiEye,
  mdiEyeOff,
  mdiFloorPlan,
  mdiImageOutline,
  mdiLock,
  mdiLockOpenVariant,
  mdiMapMarker,
  mdiPlus,
  mdiRouterWireless,
  mdiTimerOutline,
} from "../icons";
import type { DcMapView, MapHoldDetail, MapTapDetail, RoomStates, ShapeTapDetail } from "../map/map-view";
import "../map/map-view";
import { MapModel, type Obstacle } from "../map/model";
import { NativeFeed, nativeAllowed, nativeImageFor, sameNative, type NativeImage } from "../map/native-image";
import { isOpenObstacle, obstacleView, type ObstacleView } from "../map/obstacle-rules";
import { readPalette, themePaletteKey, type Palette, type SelectedTheme } from "../map/palette";
import { SmallerPreview } from "../map/smaller-preview";
import type { Shape } from "../map/shapes";
import "./clean-section";
import "./error-banner";
import "./maintenance-section";
import { obstacleName } from "./obstacles";
import { ProgressTracker, type CleaningProgress } from "./progress";
import { isAvailable, replacesTask } from "./vacuum-actions";
import { DEFAULT_MAP_STATE, type MapState, type SectionBase } from "./section";
import { SECTIONS, type Section } from "./sections";
import "./temp-map-banner";
import { MapToolsMenu, mapToolsStyles, renderMapTools } from "./map-tools";
import { renderLinesSkeleton, renderMapSkeleton, skeletonStyles } from "./skeleton";

/**
 * Onglets chargés à leur première ouverture (rarement utilisés : pas dans le bundle de
 * chaque page de HA). Nettoyage et Entretien restent dans le bundle.
 */
export const LAZY_SECTIONS: Record<string, () => Promise<unknown>> = {
  "dc-editor-section": () => import("./editor-section"),
  "dc-schedules-section": () => import("./schedules-section"),
  "dc-settings-section": () => import("./settings-section"),
  "dc-history-section": () => import("./history-section"),
};

/** Nouvel essai d'abonnement à la carte : 2 s, puis de plus en plus espacé (1 min max). */
const RETRY_MIN = 2000;
const RETRY_MAX = 60000;
/** Délai avant de couper la carte d'un onglet caché (un aller-retour rapide ne la coupe pas). */
const HIDDEN_PAUSE_MS = 30_000;

export abstract class ViewBase extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  /** Onglets proposés (défaut : tous). */
  @property({ attribute: false }) tabs?: Section[];
  /** Dans une page qui défile : un doigt fait défiler, deux doigts déplacent la carte. */
  @property({ type: Boolean }) cooperative = false;

  @state() protected _model?: MapModel;
  @state() protected _error = false;
  /** Carte affichée mais plus mise à jour (réabonnement en échec, nouvel essai en cours). */
  /** Dernière carte reçue (pour la reconstruire, par ex. plus petite après un refus de canvas). */
  private _lastMap?: MapEvent;

  private _buildModel(ev: MapEvent): MapModel {
    return new MapModel(ev.map, roomNamesFor(ev.map, ev.names, this._vacuum), this._vacuum?.state === "docked");
  }

  @state() protected _stale = false;
  /** Référence stable (pas de nouveau rendu de la carte à chaque mise à jour). */
  private _obstacleNameOf = (type: number) => obstacleName(this.hass, type);
  @state() protected _palette?: Palette;
  @state() protected _section: Section = "clean";
  @state() protected _mapView?: DcMapView;
  @state() protected _obstacle?: Obstacle;
  @state() protected _locked = false;
  @state() protected _tilted = false;
  /** Carte native : image du moteur de rendu de l'intégration au lieu du dessin de Dreame Control. */
  @state() protected _native = false;
  /** Menu des boutons flottants de la carte. */
  private readonly _tools = new MapToolsMenu(
    () => this.requestUpdate(),
    () => this.renderRoot?.querySelector(".tools"),
  );
  private _nativeRef: NativeImage | null = null;
  /** Image native reçue du serveur (sans robot ni trajet) et son abonnement. */
  private readonly _nativeFeed = new NativeFeed(
    () => this.requestUpdate(),
    () => this._onReady(),
  );
  /** Ajouts gardés par HA (image de fond, meubles), par étage. */
  private readonly _localFeed = new LocalMapFeed(() => this.requestUpdate());
  /** Nettoyage en cours : pièces terminées / en cours, surface restante. */
  @state() protected _progress?: CleaningProgress;
  /** Menu de l'appui long sur la carte. */
  @state() protected _hold?: MapHoldDetail;
  private _tracker = new ProgressTracker();
  private _roomStates?: RoomStates;
  private _roomStatesKey = "";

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
  /**
   * Onglet caché depuis un moment (tablette murale, écran éteint) : flux de carte
   * coupé pour ne pas faire interroger le robot en continu ; repris au retour.
   */
  private _paused = false;
  private _hideTimer?: number;
  private _onVisibility = () => {
    window.clearTimeout(this._hideTimer);
    if (document.hidden) {
      this._hideTimer = window.setTimeout(() => {
        if (!document.hidden) return;
        this._paused = true;
        window.clearTimeout(this._retryTimer);
        this._retryTimer = undefined;
        this._unsubscribe();
      }, HIDDEN_PAUSE_MS);
    } else if (this._paused) {
      this._paused = false;
      this._subscribe(true);
    }
  };
  /** Section affichée : même instance tant que l'onglet et le robot ne changent pas. */
  private _sectionCache?: { key: string; el: SectionBase };

  protected _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  /** Page rechargée ou fermée avec des modifications non enregistrées : le navigateur demande. */
  private _onBeforeUnload = (ev: BeforeUnloadEvent) => {
    if (!this._sectionEl?.isDirty()) return;
    ev.preventDefault();
    ev.returnValue = "";
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("beforeunload", this._onBeforeUnload);
    document.addEventListener("visibilitychange", this._onVisibility);
    this._subscribe();
    // Ouvert dans un onglet déjà caché : aucun « visibilitychange » ne viendra, on arme la pause.
    if (document.hidden) this._onVisibility();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("beforeunload", this._onBeforeUnload);
    document.removeEventListener("visibilitychange", this._onVisibility);
    this._tools.set(false);
    window.clearTimeout(this._hideTimer);
    this._paused = false;
    this._unsubscribe();
    window.clearTimeout(this._retryTimer);
    this._conn?.removeEventListener("ready", this._onReady);
    this._conn = undefined;
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("_model") || changed.has("hass")) this._updateProgress();
    // Autre étage : le menu d'appui long et la fiche d'obstacle portaient sur l'ancien (numéro
    // de pièce, position) ; une action envoyée maintenant viserait le mauvais endroit.
    const previous = changed.get("_model") as MapModel | undefined;
    if (previous && this._model && previous.floorId !== this._model.floorId) {
      this._hold = undefined;
      this._obstacle = undefined;
    }
    if (changed.has("device")) {
      this._subscribe();
      // Même robot, caméra de carte apparue ou retirée : l'image native suit.
      this._syncNative();
    }
    else if (changed.has("hass") && !this._unsub && this._retryTimer === undefined) this._subscribe();
    if (changed.has("hass") && this.hass) {
      const themes = this.hass.themes as { darkMode?: boolean; theme?: string } | undefined;
      const selected = (this.hass as { selectedTheme?: SelectedTheme }).selectedTheme;
      const key = themePaletteKey(themes, selected);
      if (key !== this._themeKey) {
        this._themeKey = key;
        this._palette = readPalette(this, !!this.hass.themes?.darkMode);
      }
    }
  }

  protected updated(changed: Map<string, unknown>): void {
    // Les sections ont besoin de la carte (centre de la vue pour les nouvelles formes).
    if (this._map !== this._mapView) this._mapView = this._map;
    // Menu d'appui long ou fenêtre d'obstacle : focus dedans à l'ouverture (clavier, lecteurs
    // d'écran), rendu à l'élément d'origine à la fermeture.
    for (const [prop, selector] of [
      ["_hold", ".hold-menu button:not([disabled])"],
      ["_obstacle", ".popup .banner-close"],
    ] as const) {
      if (!changed.has(prop)) continue;
      const before = changed.get(prop);
      if (this[prop] && !before) {
        this._returnFocus = deepActiveElement();
        this.renderRoot.querySelector<HTMLElement>(selector)?.focus();
      } else if (!this[prop] && before) {
        this._returnFocus?.focus?.();
        this._returnFocus = undefined;
      }
    }
  }

  /**
   * Aperçu reconstruit plus petit (mémoire) : utilisé tant que la section montre le même
   * aperçu ; sa reconstruction redessine la vue (sinon l'aperçu restait blanc).
   */
  private _smallerOverride = new SmallerPreview(() => this.requestUpdate());

  /** Modèle de l'aperçu affiché (reconstruit plus petit s'il a dépassé la mémoire). */
  private _overrideModel(mapState: MapState): MapModel | undefined {
    const preview = mapState.override?.model;
    // Aperçu fermé ou remplacé : l'ancien modèle reconstruit n'est plus gardé.
    this._smallerOverride.forget(preview);
    return this._smallerOverride.model(preview);
  }

  /** Élément qui avait le focus avant l'ouverture d'un menu ou d'une fenêtre. */
  private _returnFocus?: HTMLElement;

  // --- Données --------------------------------------------------------------

  private _updateProgress(): void {
    this._progress = this._tracker.update(this._model, this._vacuum);
    // États des pièces pour les étiquettes : nouvel objet seulement s'ils changent.
    const rooms = this._progress?.rooms ?? [];
    const key = rooms.map((r) => `${r.id}:${r.state}`).join(",");
    if (key !== this._roomStatesKey) {
      this._roomStatesKey = key;
      this._roomStates = rooms.length ? new Map(rooms.map((r) => [r.id, r.state])) : undefined;
    }
  }

  /** L'affichage propose les onglets (sinon pas de « sélectionner » ni « réglages » dans le menu). */
  protected _hasSections(): boolean {
    return true;
  }

  /**
   * Change d'onglet ; si la section affichée a des modifications non enregistrées,
   * l'utilisateur confirme d'abord. Renvoie faux si le changement est abandonné.
   */
  protected _goSection(section: Section): boolean {
    if (section === this._currentSection) return true;
    if (!this.confirmLeave()) return false;
    this._section = section;
    return true;
  }

  /**
   * Quitter la section affichée (onglet, robot, fenêtre fermée) : si elle a des
   * modifications non enregistrées, l'utilisateur confirme d'abord.
   */
  confirmLeave(): boolean {
    return !this._sectionEl?.isDirty() || confirm(this._t("unsaved_confirm"));
  }

  /** Ouvre un onglet puis agit sur sa section (une fois affichée). */
  private async _withSection(section: Section, action: (el: SectionBase) => void): Promise<void> {
    if (!this._goSection(section)) return;
    this.dispatchEvent(new CustomEvent("open-section", { detail: section, bubbles: true, composed: true }));
    // Onglet chargé à la demande : attendre qu'il soit là (sinon l'action serait perdue).
    const tag = SECTIONS.find((s) => s.id === section)?.tag;
    if (tag && !(await this._loadSection(tag))) return;
    await this.updateComplete;
    if (this._sectionEl) action(this._sectionEl);
  }

  private _holdAction(kind: "clean" | "select" | "settings" | "goto" | "spot" | "router"): void {
    const hold = this._hold;
    const vac = this._vacuum;
    this._hold = undefined;
    if (!hold || !vac || !this.hass) return;
    const [x, y] = hold.mm;
    const done = (p: Promise<unknown>) => p.catch(() => undefined);
    // Nettoyer la pièce, aller ici, nettoyer autour : remplacent la tâche en cours.
    if ((kind === "clean" || kind === "goto" || kind === "spot") && replacesTask(vac) && !confirm(this._t("replace_task_confirm"))) return;
    switch (kind) {
      case "clean":
        done(callDreame(this.hass, "vacuum_clean_segment", vac.entity_id, { segments: [hold.room] }));
        break;
      case "goto":
        done(callDreame(this.hass, "vacuum_goto", vac.entity_id, { x, y }));
        break;
      case "spot":
        done(callDreame(this.hass, "vacuum_clean_spot", vac.entity_id, { points: [[x, y]], repeats: 1 }));
        break;
      case "router":
        // Position du routeur pour la carte Wi-Fi (refusée par le robot pendant un nettoyage).
        done(callDreame(this.hass, "vacuum_set_router_position", vac.entity_id, { x, y }));
        break;
      case "select":
        this._withSection("clean", (el) => (el as SectionBase & { selectRoom?(id: number): void }).selectRoom?.(hold.room));
        break;
      case "settings":
        this._withSection("edit", (el) => (el as SectionBase & { openRoom?(id: number): void }).openRoom?.(hold.room));
        break;
    }
  }

  private get _lockKey(): string {
    return `dreame_control.lock.${this.device?.entry_id}`;
  }

  protected _toggleLock(): void {
    haptic("selection");
    this._locked = !this._locked;
    localStorage.setItem(this._lockKey, this._locked ? "1" : "0");
  }

  private get _tiltKey(): string {
    return `dreame_control.tilt.${this.device?.entry_id}`;
  }

  protected _toggleTilt(): void {
    haptic("selection");
    this._tilted = !this._tilted;
    localStorage.setItem(this._tiltKey, this._tilted ? "1" : "0");
    this._syncNative();
  }

  private get _nativeKey(): string {
    return `dreame_control.native.${this.device?.entry_id}`;
  }

  protected _toggleNative(): void {
    haptic("selection");
    this._native = !this._native;
    localStorage.setItem(this._nativeKey, this._native ? "1" : "0");
    this._syncNative();
  }

  /**
   * Flux de l'image native : ouvert tant que la carte en direct l'est, que la carte native
   * est choisie (robot avec caméra de carte) et qu'elle peut s'afficher (pas en 3D, où le
   * serveur la calculerait pour rien). Un échec n'est pas réessayé en boucle : le prochain
   * abonnement à la carte (reconnexion, retour sur la page) le relance.
   */
  private _syncNative(): void {
    const want = this._native && !this._tilted && !!this._mapCamera && !!this._unsub && !!this.hass && !!this.device;
    const hass = this.hass;
    const entry = this.device?.entry_id;
    this._nativeFeed.sync(want, (cb) => subscribeNativeMap(hass!, entry!, cb));
    // Carte native quittée : l'image n'est plus gardée (elle pourrait dater au retour).
    if (!this._native) this._nativeFeed.clear();
  }

  /** Caméra de la carte en direct (image du moteur de rendu de l'intégration). */
  private get _mapCamera(): string | undefined {
    return this.device?.entities.camera?.map_map;
  }

  /**
   * Image native à afficher : en vue de dessus, sur la carte en direct, hors édition des
   * zones (formes de l'éditeur et zones de l'image se superposeraient).
   */
  private _nativeImage(model: MapModel | undefined, mapState: MapState): NativeImage | null {
    const allowed = nativeAllowed({
      enabled: this._native,
      tilted: this._tilted,
      preview: !!mapState.override || model !== this._model,
      editingZones: mapState.hideRestrictions,
    });
    const next = allowed ? nativeImageFor(model, this._nativeFeed.frame) : null;
    // Même objet tant que l'image ne change pas : la carte n'est pas re-rendue à chaque
    // mise à jour de HA.
    if (!sameNative(next, this._nativeRef)) this._nativeRef = next;
    return this._nativeRef;
  }

  /** @param retry nouvel essai pour le même robot : la dernière carte reste affichée. */
  private _subscribe(retry = false): void {
    window.clearTimeout(this._retryTimer);
    this._retryTimer = undefined;
    if (!this.hass || !this.device || !this.isConnected || this._paused) return;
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
      this._native = localStorage.getItem(this._nativeKey) === "1";
      this._nativeFeed.clear();
      this._localFeed.clear();
      this._model = undefined;
      this._lastMap = undefined;
      this._obstacle = undefined;
      this._hold = undefined;
      this._error = false;
      this._stale = false;
      this._retryDelay = RETRY_MIN;
    }
    const gen = ++this._gen;
    const unsub = subscribeMap(this.hass, entry, 0, (ev: MapEvent) => {
      if (gen !== this._gen) return;
      // L'intégration a été rechargée : le flux d'origine est terminé.
      if ((ev as { reload?: boolean }).reload) return this._onReady();
      this._error = false;
      this._stale = false;
      this._retryDelay = RETRY_MIN;
      this._lastMap = ev;
      this._model = this._buildModel(ev);
    });
    this._unsub = unsub;
    this._syncNative();
    const hass = this.hass;
    this._localFeed.start((cb) => subscribeLocalMap(hass, entry, cb));
    unsub.catch(() => {
      if (gen !== this._gen) return;
      this._unsub = undefined;
      this._nativeFeed.stop();
      this._error = !this._model;
      // Une carte est déjà affichée mais n'est plus mise à jour : le dire, sans l'effacer.
      this._stale = !!this._model;
      this._retryTimer = window.setTimeout(() => this._subscribe(true), this._retryDelay);
      this._retryDelay = Math.min(this._retryDelay * 2, RETRY_MAX);
    });
  }

  private _unsubscribe(): void {
    const unsub = this._unsub;
    this._unsub = undefined;
    this._gen++;
    this._nativeFeed.stop();
    this._localFeed.stop();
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
    return this._sectionEl?.stableMapState() ?? DEFAULT_MAP_STATE;
  }

  // --- Rendu ----------------------------------------------------------------

  /** Présentation des blocs de l'onglet : cartes (console) et grille (pages sans carte). */
  protected _sectionLook(): { console: boolean; wide: boolean } {
    return { console: false, wide: false };
  }

  /** Onglet réellement affiché (le premier autorisé si l'onglet mémorisé est exclu). */
  protected get _currentSection(): Section {
    const sections = this._sections;
    return sections.some((s) => s.id === this._section) ? this._section : sections[0].id;
  }

  /** Chargement des onglets à la demande (vrai : prêt ; faux : en échec). */
  private _sectionLoads = new Map<string, Promise<boolean>>();
  private _sectionFailed = new Set<string>();

  /** Charge un onglet à la demande (une fois) ; vrai une fois l'élément défini. */
  private _loadSection(tag: string): Promise<boolean> {
    const load = LAZY_SECTIONS[tag];
    if (!load || customElements.get(tag)) return Promise.resolve(true);
    let promise = this._sectionLoads.get(tag);
    if (!promise) {
      promise = load()
        .then(() => customElements.whenDefined(tag))
        .then(() => true)
        .catch(() => {
          this._sectionFailed.add(tag);
          return false;
        })
        .finally(() => this.requestUpdate());
      this._sectionLoads.set(tag, promise);
    }
    return promise;
  }

  /** Onglet prêt à afficher ; sinon son chargement est lancé. */
  private _sectionReady(tag: string): boolean {
    if (!LAZY_SECTIONS[tag] || customElements.get(tag)) return true;
    void this._loadSection(tag);
    return false;
  }

  protected _renderSection() {
    const current = this._currentSection;
    const { tag } = this._sections.find((s) => s.id === current)!;
    if (!this._sectionReady(tag)) {
      // Échec : connexion perdue, ou mise à jour de l'intégration (anciens fichiers retirés).
      return this._sectionFailed.has(tag)
        ? html`<div class="section-failed" role="alert">
            <span>${this._t("tab_load_failed")}</span>
            <button class="banner-close" @click=${() => location.reload()}>${this._t("reload")}</button>
          </div>`
        : renderLinesSkeleton(this._t("loading"));
    }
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
    el.localFloor = localFloorOf(this._localFeed.floors, this._model?.floorId);
    return el;
  }

  /** Photo d'un obstacle (servie par la caméra de carte de l'intégration). */
  private _renderObstacle(o: Obstacle) {
    const view = obstacleView(o, {
      preview: this._obstacleFromPreview,
      aiDetection: !!this.device?.capabilities?.ai_detection,
      admin: isAdmin(this.hass),
    });
    const cams = this.device?.entities.camera ?? {};
    const camera = cams.map_map ?? Object.entries(cams).find(([k]) => !k.includes("data"))?.[1];
    const token = camera ? this.hass?.states[camera]?.attributes.access_token : undefined;
    const src = camera && token && view.photo ? `/api/dreame_control/camera_map_obstacle_proxy/${camera}?token=${token}&index=${o.key}` : undefined;
    return html`<div class="popup" role="dialog" aria-label=${obstacleName(this.hass, o.type)} @keydown=${this._obstacleKey}>
      <div class="popup-head">
        <b>${obstacleName(this.hass, o.type)}</b>
        <button class="banner-close" aria-label=${this._t("close")} title=${this._t("close")} @click=${this._closeObstacle}>
          ${icon(mdiClose, 16)}
        </button>
      </div>
      ${src && !this._brokenPhoto
        ? html`<img src=${src} alt=${obstacleName(this.hass, o.type)} @error=${() => (this._brokenPhoto = true)} />`
        : html`<div class="chip">${this._t("no_photo")}</div>`}
      ${this._renderObstacleIgnore(o, view)}
    </div>`;
  }

  /** Échap ferme la fenêtre de l'obstacle. */
  private _obstacleKey = (ev: KeyboardEvent) => {
    if (ev.key !== "Escape") return;
    ev.preventDefault();
    ev.stopPropagation();
    this._closeObstacle();
  };

  private _closeObstacle = () => {
    this._obstacle = undefined;
  };

  /** Fausse détection : l'obstacle peut être ignoré (ou ne plus l'être) au prochain nettoyage. */
  private _renderObstacleIgnore(o: Obstacle, view: ObstacleView) {
    if (view.autoIgnored) return html`<div class="chip">${this._t("obstacle_ignored_auto")}</div>`;
    if (!view.ignore) return nothing;
    const ignored = o.ignoreStatus === 1;
    return html`<button
      class="obstacle-ignore"
      ?disabled=${!isAvailable(this._vacuum) || this._obstacleBusy}
      @click=${() => this._toggleObstacleIgnore(o, !ignored)}
    >
      ${icon(ignored ? mdiEye : mdiEyeOff, 16)} ${this._t(ignored ? "obstacle_unignore" : "obstacle_ignore")}
    </button>
    ${this._obstacleError ? html`<div class="chip error">${this._obstacleError}</div>` : nothing}`;
  }

  @state() private _obstacleBusy = false;
  /** La photo de l'obstacle ouvert n'a pas pu être chargée : message « pas de photo ». */
  @state() private _brokenPhoto = false;
  /** L'obstacle ouvert a été touché sur une carte d'aperçu (pas la carte en direct). */
  private _obstacleFromPreview = false;
  @state() private _obstacleError?: string;

  private async _toggleObstacleIgnore(o: Obstacle, ignored: boolean): Promise<void> {
    const vac = this._vacuum;
    if (!vac || !this.hass) return;
    this._obstacleBusy = true;
    this._obstacleError = undefined;
    try {
      await callDreame(this.hass, "vacuum_set_obstacle_ignore", vac.entity_id, { x: o.x, y: o.y, obstacle_ignored: ignored });
      // Fermée seulement si c'est toujours cet obstacle (un autre a pu être ouvert entre-temps).
      if (isOpenObstacle(this._obstacle, o)) this._obstacle = undefined;
    } catch (err) {
      // Erreur affichée seulement dans la fenêtre de cet obstacle (pas dans celle d'un autre).
      if (isOpenObstacle(this._obstacle, o)) this._obstacleError = errorText(err, this.hass);
    } finally {
      this._obstacleBusy = false;
    }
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
        ${this._progress?.ratio !== undefined ? html`<span class="chip">${icon(mdiBroom, 16)} ${Math.round(this._progress.ratio * 100)} %</span>` : nothing}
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
    const model = this._overrideModel(mapState) ?? this._model;
    const local = localFloorOf(this._localFeed.floors, model?.floorId);
    return html`
      ${model && !model.empty
        ? html`<dc-map-view
            .model=${model}
            .preview=${!!mapState.override}
            .palette=${this._palette}
            .selected=${mapState.selected}
            .shapes=${mapState.shapes}
            .hideRestrictions=${mapState.hideRestrictions}
            .showOrder=${this._showOrder}
            .orderOverride=${mapState.order}
            .cooperative=${this.cooperative}
            .locked=${this._locked}
            .tilted=${this._tilted}
            .native=${this._nativeImage(model, mapState)}
            .background=${mapState.background ?? local.background ?? null}
            .localFurnitures=${localFurnituresFor(model, local)}
            .hintTouch=${this._t("hint_two_fingers")}
            .hintWheel=${this._t("hint_ctrl_wheel")}
            .deleteLabel=${this._t("delete")}
            .obstacleLabel=${this._t("obstacle_label")}
            .renderFailedLabel=${this._t("map_error")}
            .obstacleName=${this._obstacleNameOf}
            @map-tap=${(e: CustomEvent<MapTapDetail>) => this._sectionEl?.onMapTap(e.detail)}
            @shape-change=${(e: CustomEvent<Shape>) => this._sectionEl?.onShapeChange(e.detail)}
            @shape-delete=${(e: CustomEvent<Shape>) => this._sectionEl?.onShapeDelete(e.detail)}
            @shape-tap=${(e: CustomEvent<ShapeTapDetail>) => this._sectionEl?.onShapeTap(e.detail.shape, e.detail.mm)}
            @map-too-large=${() => {
              // Canvas refusé (mémoire) : la carte affichée est reconstruite à plus petite échelle,
              // carte en direct comme aperçu (historique, récupération, Wi-Fi).
              const preview = mapState.override?.model;
              if (preview) this._smallerOverride.shrink(preview);
              else if (this._lastMap) this._model = this._buildModel(this._lastMap);
            }}
            @obstacle-tap=${(e: CustomEvent<Obstacle>) => {
              this._obstacle = e.detail;
              this._obstacleFromPreview = !!mapState.override;
              this._obstacleError = undefined;
              // Chaque ouverture redonne sa chance à la photo (une ancienne erreur ne compte plus).
              this._brokenPhoto = false;
            }}
            @map-hold=${(e: CustomEvent<MapHoldDetail>) => {
              // Carte d'aperçu (récupération, historique) : ses pièces et ses points ne sont pas
              // ceux du robot, aucune action. Carte Wi-Fi : seulement placer le routeur.
              const preview = mapState.override?.model;
              if (preview && !preview.wifi) return;
              haptic("medium");
              this._hold = e.detail;
            }}
            .roomStates=${this._roomStates}
          ></dc-map-view>`
        : this._error || model
          ? html`<div class="message">${this._error ? this._t("map_error") : this._t("empty_map")}</div>`
          : renderMapSkeleton(this._t("loading_map"))}
      ${this._stale && !mapState.override ? html`<div class="chip stale" role="status">${this._t("map_stale")}</div>` : nothing}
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
      ${this._hold ? this._renderHoldMenu(this._hold) : nothing}
      ${withFabs
        ? renderMapTools(
            {
              open: this._tools.open,
              active: this._locked || this._tilted || (this._native && !!this._mapCamera),
              label: this._t("map_tools"),
              onToggle: () => {
                haptic("light");
                this._tools.set(!this._tools.open);
              },
              onClose: () => {
                this._tools.set(false);
                // Fermé au clavier : le focus revient au bouton menu.
                this.renderRoot.querySelector<HTMLButtonElement>(".tools .menu")?.focus();
              },
            },
            this._mapButtonList("fab"),
          )
        : nothing}
    `;
  }

  /** Menu de l'appui long : actions sur la pièce touchée et sur le point. */
  private _renderHoldMenu(hold: MapHoldDetail) {
    const wifiPreview = !!this._mapState.override?.model.wifi;
    const shown = this._mapState.override?.model ?? this._model;
    const room = wifiPreview ? undefined : shown?.rooms.find((r) => r.id === hold.room && !r.hidden);
    const router = this.device?.capabilities?.wifi_map && isAdmin(this.hass);
    if (wifiPreview && !router) return nothing;
    const ready = isAvailable(this._vacuum);
    const w = this._map?.clientWidth ?? 300;
    const h = this._map?.clientHeight ?? 300;
    // Placé au doigt, sans dépasser de la carte.
    const left = Math.max(8, Math.min(hold.x - 110, w - 228));
    const top = hold.y + 230 > h ? Math.max(8, hold.y - 230) : hold.y + 12;
    const item = (kind: Parameters<ViewBase["_holdAction"]>[0], path: string, label: string) =>
      html`<button role="menuitem" ?disabled=${!ready} @click=${() => this._holdAction(kind)}>${icon(path, 18)}<span>${label}</span></button>`;
    return html`
      <div class="hold-backdrop" @click=${() => (this._hold = undefined)} @contextmenu=${(e: Event) => e.preventDefault()}></div>
      <div class="hold-menu" role="menu" style="left:${left}px;top:${top}px" @keydown=${this._holdMenuKey}>
        ${room
          ? html`<div class="hold-title">${room.name}</div>
              ${item("clean", mdiBroom, this._t("clean_this_room"))}
              ${this._hasSections() && this._sections.some((s) => s.id === "clean")
                ? item("select", mdiPlus, this._t("add_to_selection"))
                : nothing}
              ${this._hasSections() && this._sections.some((s) => s.id === "edit")
                ? item("settings", mdiCog, this._t("room_menu_settings"))
                : nothing}
              <div class="hold-sep"></div>`
          : nothing}
        ${wifiPreview ? nothing : html`${item("goto", mdiMapMarker, this._t("go_here"))} ${item("spot", mdiBullseye, this._t("clean_spot"))}`}
        ${router ? item("router", mdiRouterWireless, this._t("router_here")) : nothing}
      </div>
    `;
  }

  /** Menu d'appui long au clavier : Échap ferme, flèches haut / bas passent d'une action à l'autre. */
  private _holdMenuKey = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      this._hold = undefined;
      return;
    }
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    ev.preventDefault();
    const items = [...this.renderRoot.querySelectorAll<HTMLButtonElement>(".hold-menu button:not([disabled])")];
    const index = items.indexOf((this.renderRoot as ShadowRoot).activeElement as HTMLButtonElement);
    const next = (index + (ev.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };

  /** Boutons localiser / verrouiller / 3D / carte native (dans le menu flottant ou dans un en-tête). */
  protected _renderMapButtons(cls: string) {
    return this._mapButtonList(cls);
  }

  private _mapButtonList(cls: string) {
    const list = [
      html`<button class=${cls} title=${this._t("locate_robot")} @click=${() => this._map?.locate()}>${icon(mdiCrosshairsGps)}</button>`,
      html`<button class="${cls} lock ${this._locked ? "on" : ""}" title=${this._t("lock_map")} aria-pressed=${this._locked ? "true" : "false"} @click=${this._toggleLock}>
        ${icon(this._locked ? mdiLock : mdiLockOpenVariant)}
      </button>`,
      html`<button class="${cls} tilt ${this._tilted ? "on" : ""}" title=${this._t("view_3d")} aria-pressed=${this._tilted ? "true" : "false"} @click=${this._toggleTilt}>
        <span class="tilt-text">${this._tilted ? "2D" : "3D"}</span>
      </button>`,
    ];
    if (this._mapCamera)
      list.push(
        html`<button class="${cls} native ${this._native ? "on" : ""}" title=${this._t("map_native")} aria-pressed=${this._native ? "true" : "false"} @click=${this._toggleNative}>
          ${icon(mdiImageOutline)}
        </button>`,
      );
    return list;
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
    background: var(--card-background-color, #fff);
    background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
  }
  .chip.state {
    font-weight: 500;
  }
  .chip.stale {
    position: absolute;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2;
    color: var(--warning-color, #ffa600);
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
    background: var(--card-background-color, #fff);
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
  .obstacle-ignore {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 18px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .obstacle-ignore:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .chip.error {
    color: var(--error-color);
  }
  .hold-backdrop {
    position: absolute;
    inset: 0;
    z-index: 4;
  }
  .hold-menu {
    position: absolute;
    z-index: 5;
    width: 220px;
    padding: 6px;
    border-radius: 14px;
    background: var(--card-background-color, #fff);
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
    display: flex;
    flex-direction: column;
  }
  .hold-title {
    padding: 6px 10px 4px;
    font-size: 13px;
    font-weight: 600;
    color: var(--secondary-text-color);
  }
  .hold-menu button {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    text-align: left;
    cursor: pointer;
  }
  .hold-menu button:hover {
    background: rgba(127, 127, 127, 0.12);
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
  }
  .hold-menu button[disabled] {
    opacity: 0.4;
    cursor: default;
  }
  .hold-menu .icon {
    color: var(--secondary-text-color);
  }
  .hold-sep {
    height: 1px;
    margin: 4px 6px;
    background: var(--divider-color);
  }
  .section-failed {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 24px 16px;
    text-align: center;
    color: var(--secondary-text-color);
  }
  .tilt-text {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  ${mapToolsStyles}
  ${skeletonStyles}
`;
