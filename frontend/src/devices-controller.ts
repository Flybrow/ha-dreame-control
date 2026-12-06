// Liste des robots partagée par le panneau et les cartes : chargée une fois,
// rechargée après la bascule (entités renommées) ou si elle est périmée.

import type { ReactiveController, ReactiveControllerHost } from "lit";
import { DEVICES_CHANGED, devicesStale, loadDevices, type DeviceInfo } from "./api";
import type { HomeAssistant } from "./ha-types";
import { watchUpdates } from "./update-check";

/** Délai minimal entre deux rechargements dus à une liste périmée (ms). */
const STALE_CHECK = 15_000;

type Host = ReactiveControllerHost & HTMLElement & { hass?: HomeAssistant };

export class DevicesController implements ReactiveController {
  /** `undefined` tant que la première liste n'est pas arrivée. */
  devices?: DeviceInfo[];
  private _loading = false;
  private _loadedAt = 0;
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
    if (!this.devices || (Date.now() - this._loadedAt > STALE_CHECK && devicesStale(hass, this.devices, this._wanted?.()))) this._load();
  }

  private _reload = () => {
    if (!this._loading) this._load();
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
      this._host.requestUpdate();
    }
  }
}
