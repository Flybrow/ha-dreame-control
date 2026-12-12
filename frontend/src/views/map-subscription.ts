// Abonnement d'une vue à la carte en direct d'un robot : nouvel essai espacé après un échec,
// réabonnement à la reconnexion de HA, pause quand l'onglet du navigateur reste caché.
// Contrôleur de la vue : la carte reçue et les états qui en dépendent restent à la vue.

import type { ReactiveController, ReactiveControllerHost } from "lit";
import { subscribeMap, type MapEvent } from "../api";
import type { HomeAssistant } from "../ha-types";

/** Nouvel essai d'abonnement à la carte : 2 s, puis de plus en plus espacé (1 min max). */
const RETRY_MIN = 2000;
const RETRY_MAX = 60000;
/** Délai avant de couper la carte d'un onglet caché (un aller-retour rapide ne la coupe pas). */
const HIDDEN_PAUSE_MS = 30_000;

export interface MapSubscriptionHost extends ReactiveControllerHost {
  readonly hass?: HomeAssistant;
  readonly isConnected: boolean;
}

export interface MapSubscriptionDeps {
  /** Robot (entrée de configuration) dont la carte est suivie. */
  entry(): string | undefined;
  /** Autre robot : la vue oublie tout ce qui concernait l'ancien. */
  robotChanged(): void;
  /** Abonnement ouvert : flux annexes (image native, ajouts gardés par HA). */
  opened(hass: HomeAssistant, entry: string): void;
  /** Abonnement fermé : flux annexes arrêtés. */
  closed(): void;
  map(ev: MapEvent): void;
  /** Abonnement en échec (un nouvel essai est programmé). */
  failed(): void;
}

export class MapSubscription implements ReactiveController {
  private _unsub?: Promise<() => Promise<void>>;
  private _subscribedTo?: string;
  /** Numéro d'abonnement : les messages d'un ancien abonnement sont ignorés. */
  private _gen = 0;
  private _retryTimer?: number;
  private _retryDelay = RETRY_MIN;
  private _conn?: HomeAssistant["connection"];
  /**
   * Onglet caché depuis un moment (tablette murale, écran éteint) : flux de carte
   * coupé pour ne pas faire interroger le robot en continu ; repris au retour.
   */
  private _paused = false;
  private _hideTimer?: number;

  constructor(
    private readonly _host: MapSubscriptionHost,
    private readonly _deps: MapSubscriptionDeps,
  ) {
    _host.addController(this);
  }

  /** Abonnement ouvert (pas en échec ni coupé). */
  get active(): boolean {
    return !!this._unsub;
  }

  /** Nouvel essai programmé. */
  get retrying(): boolean {
    return this._retryTimer !== undefined;
  }

  hostConnected(): void {
    document.addEventListener("visibilitychange", this._onVisibility);
    this.subscribe();
    // Ouvert dans un onglet déjà caché : aucun « visibilitychange » ne viendra, on arme la pause.
    if (document.hidden) this._onVisibility();
  }

  hostDisconnected(): void {
    document.removeEventListener("visibilitychange", this._onVisibility);
    window.clearTimeout(this._hideTimer);
    this._paused = false;
    this._unsubscribe();
    window.clearTimeout(this._retryTimer);
    this._conn?.removeEventListener("ready", this.reconnected);
    this._conn = undefined;
  }

  /** Reconnexion (redémarrage de HA) : on se réabonne, l'intégration peut avoir rechargé. */
  readonly reconnected = (): void => {
    window.clearTimeout(this._retryTimer);
    this._retryDelay = RETRY_MIN;
    this._retryTimer = window.setTimeout(() => this.subscribe(true), 1000);
  };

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
      this.subscribe(true);
    }
  };

  /** @param retry nouvel essai pour le même robot : la dernière carte reste affichée. */
  subscribe(retry = false): void {
    window.clearTimeout(this._retryTimer);
    this._retryTimer = undefined;
    const hass = this._host.hass;
    const entry = this._deps.entry();
    if (!hass || !entry || !this._host.isConnected || this._paused) return;
    if (!retry && this._subscribedTo === entry && this._unsub) return;
    if (this._conn !== hass.connection) {
      this._conn?.removeEventListener("ready", this.reconnected);
      this._conn = hass.connection;
      this._conn.addEventListener("ready", this.reconnected);
    }
    const sameRobot = this._subscribedTo === entry;
    this._unsubscribe();
    this._subscribedTo = entry;
    if (!sameRobot) {
      this._deps.robotChanged();
      this._retryDelay = RETRY_MIN;
    }
    const gen = ++this._gen;
    const unsub = subscribeMap(hass, entry, 0, (ev: MapEvent) => {
      if (gen !== this._gen) return;
      // L'intégration a été rechargée : le flux d'origine est terminé.
      if ((ev as { reload?: boolean }).reload) return this.reconnected();
      this._retryDelay = RETRY_MIN;
      this._deps.map(ev);
    });
    this._unsub = unsub;
    this._deps.opened(hass, entry);
    unsub.catch(() => {
      if (gen !== this._gen) return;
      this._unsub = undefined;
      this._deps.failed();
      this._retryTimer = window.setTimeout(() => this.subscribe(true), this._retryDelay);
      this._retryDelay = Math.min(this._retryDelay * 2, RETRY_MAX);
    });
  }

  private _unsubscribe(): void {
    const unsub = this._unsub;
    this._unsub = undefined;
    this._gen++;
    this._deps.closed();
    unsub?.then((fn) => fn()).catch(() => undefined);
  }
}
