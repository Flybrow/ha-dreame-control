// Liste des robots partagée par le panneau et les cartes : chargée une fois,
// rechargée après la bascule (entités renommées) ou si elle est périmée.

import type { ReactiveController, ReactiveControllerHost } from "lit";
import { DEVICES_CHANGED, devicesStale, loadDevices, type DeviceInfo } from "./api";
import type { HomeAssistant } from "./ha-types";
import { watchUpdates } from "./update-check";

/** Délai minimal entre deux rechargements dus à une liste périmée (ms). */
export const STALE_CHECK = 15_000;
/** Délai maximal : un robot supprimé ou désactivé ne fait pas recharger la liste sans fin. */
export const STALE_CHECK_MAX = 600_000;

/** Délai avant le prochain rechargement : doublé tant que la liste reste périmée. */
export const nextStaleDelay = (current: number, stillStale: boolean): number =>
  stillStale ? Math.min(STALE_CHECK_MAX, current * 2) : STALE_CHECK;

type Host = ReactiveControllerHost & HTMLElement & { hass?: HomeAssistant };

export class DevicesController implements ReactiveController {
  /** `undefined` tant que la première liste n'est pas arrivée. */
  devices?: DeviceInfo[];
  private _loading = false;
  /** Demande explicite reçue pendant un chargement : la liste lue pourrait être déjà périmée. */
  private _reloadAgain = false;
  private _loadedAt = 0;
  /** Délai courant entre deux rechargements dus à une liste périmée. */
  private _staleDelay = STALE_CHECK;
  private _conn?: HomeAssistant["connection"];

  /** @param _wanted robot configuré (carte) : son absence rend la liste périmée. */
  constructor(
    private readonly _host: Host,
    private readonly _wanted?: () => string | undefined,
  ) {
    _host.addController(this);
  }

  hostConnected(): void {
    this._host.addEventListener(DEVICES_CHANGED, this._reload);
  }

  hostDisconnected(): void {
    this._host.removeEventListener(DEVICES_CHANGED, this._reload);
    this._conn?.removeEventListener("ready", this._reload);
    this._conn = undefined;
  }

  hostUpdate(): void {
    const hass = this._host.hass;
    if (hass) watchUpdates(hass);
    // Reconnexion (redémarrage de HA) : la liste est relue, l'intégration a pu changer.
    if (hass && this._conn !== hass.connection) {
      this._conn?.removeEventListener("ready", this._reload);
      this._conn = hass.connection;
      this._conn.addEventListener("ready", this._reload);
    }
    if (!hass || this._loading) return;
    if (!this.devices || (Date.now() - this._loadedAt > this._staleDelay && devicesStale(hass, this.devices, this._wanted?.()))) this._load();
  }

  private _reload = () => {
    // Demande explicite (bascule, reconnexion) : on repart du délai court.
    this._staleDelay = STALE_CHECK;
    if (this._loading) this._reloadAgain = true;
    else this._load();
  };

  private async _load(): Promise<void> {
    const hass = this._host.hass;
    if (!hass) return;
    this._loading = true;
    this._loadedAt = Date.now();
    const list = await loadDevices(hass, () => this._host.isConnected);
    this._loading = false;
    this._loadedAt = Date.now();
    if (list) {
      this.devices = list;
      this._staleDelay = nextStaleDelay(this._staleDelay, devicesStale(hass, list, this._wanted?.()));
      this._host.requestUpdate();
    }
    // Demande reçue pendant ce chargement (bascule, reconnexion) : relire maintenant.
    if (this._reloadAgain && this._host.isConnected) {
      this._reloadAgain = false;
      this._staleDelay = STALE_CHECK;
      await this._load();
    }
  }
}
