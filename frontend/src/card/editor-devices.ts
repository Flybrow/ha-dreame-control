// Liste des robots d'un éditeur de carte : nouvel essai toutes les 10 s tant que
// HA ne répond pas ; abandonnée (éditeur fermé), elle est redemandée à la réouverture.

import { loadDevices, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";

interface Host {
  readonly isConnected: boolean;
  requestUpdate(): void;
}

export class EditorDevices {
  devices: DeviceInfo[] = [];
  private _state: "idle" | "loading" | "done" = "idle";

  constructor(private readonly _host: Host) {}

  /** À appeler à chaque mise à jour : ne charge qu'une fois, sauf échec. */
  ensure(hass?: HomeAssistant): void {
    if (!hass || this._state !== "idle") return;
    this._state = "loading";
    void loadDevices(hass, () => this._host.isConnected).then((list) => {
      if (!list) {
        // Abandon (éditeur fermé pendant l'attente) : nouvel essai à la prochaine mise à jour.
        this._state = "idle";
        return;
      }
      this.devices = list;
      this._state = "done";
      this._host.requestUpdate();
    });
  }
}
