// <dreame-control-tile-card> : tuile compacte (icône, nom, état, boutons) ;
// un appui sur la tuile ouvre la vue complète dans une fenêtre.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { pickDevice, vacuumEntityOf, type DeviceInfo } from "../api";
import { DevicesController } from "../devices-controller";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiHomeImportOutline, mdiMapMarker, mdiPause, mdiPlay, mdiRobotVacuum, mdiStop } from "../icons";
import { openPopup, type DcPopup } from "./popup";
import "./tile-card-editor";

export type TileButton = "start_pause" | "stop" | "dock" | "locate";
export const TILE_BUTTONS: Array<{ id: TileButton; label: StringKey }> = [
  { id: "start_pause", label: "start" },
  { id: "stop", label: "stop" },
  { id: "dock", label: "dock" },
  { id: "locate", label: "locate_sound" },
];

export interface TileConfig {
  type: string;
  entry_id?: string;
  name?: string;
  buttons?: TileButton[];
}

@customElement("dreame-control-tile-card")
export class DreameControlTileCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: TileConfig;
  private _list = new DevicesController(this);
  private _popup?: DcPopup;

  disconnectedCallback(): void {
    super.disconnectedCallback();
    // Tableau de bord quitté : la fenêtre ouverte depuis la tuile se ferme aussi.
    this._popup?.close();
    this._popup = undefined;
  }

  setConfig(config: TileConfig): void {
    if (!config) throw new Error("Invalid configuration");
    this._config = config;
  }

  static getStubConfig(): Partial<TileConfig> {
    return { buttons: ["start_pause", "stop", "dock", "locate"] };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("dreame-control-tile-card-editor");
  }

  getCardSize(): number {
    return 2;
  }

  getGridOptions() {
    return { columns: 6, rows: 2, min_columns: 4, min_rows: 2 };
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    // La fenêtre ouverte suit l'état de Home Assistant.
    if (changed.has("hass") && this._popup?.isConnected) this._popup.hass = this.hass;
  }

  private get _devices() {
    return this._list.devices;
  }

  private get _device(): DeviceInfo | undefined {
    return pickDevice(this._devices ?? [], this._config?.entry_id);
  }

  private _t(key: StringKey) {
    return localize(this.hass, key);
  }

  private _open(): void {
    const device = this._device;
    if (this._popup?.isConnected) return;
    if (this.hass && device) this._popup = openPopup(this.hass, device, this._config?.name || device.name);
  }

  private _press(ev: Event, button: TileButton, vacuum: string, cleaning: boolean): void {
    ev.stopPropagation();
    const service = { start_pause: cleaning ? "pause" : "start", stop: "stop", dock: "return_to_base", locate: "locate" }[button];
    this.hass?.callService("vacuum", service, { entity_id: vacuum }).catch(() => undefined);
  }

  render() {
    const device = this._device;
    const id = device && vacuumEntityOf(device);
    const vac = id ? this.hass?.states[id] : undefined;
    if (!vac) return html`<ha-card class="empty">${this._t(this._devices?.length && !device ? "device_not_found" : "no_device")}</ha-card>`;
    const cleaning = vac.state === "cleaning";
    const error = vac.state === "error";
    const buttons = this._config?.buttons ?? ["start_pause", "stop", "dock", "locate"];
    const icons: Record<TileButton, string> = {
      start_pause: cleaning ? mdiPause : mdiPlay,
      stop: mdiStop,
      dock: mdiHomeImportOutline,
      locate: mdiMapMarker,
    };
    const status = this.hass?.formatEntityState?.(vac) ?? vac.state;
    return html`
      <ha-card @click=${this._open} class=${cleaning ? "active" : error ? "error" : ""}>
        <div class="head">
          <div class="badge">${icon(mdiRobotVacuum, 22)}</div>
          <div class="text">
            <div class="name">${this._config?.name || device!.name}</div>
            <div class="state">${status}${vac.attributes.battery_level != null ? ` · ${vac.attributes.battery_level} %` : ""}</div>
          </div>
        </div>
        ${buttons.length
          ? html`<div class="buttons">
              ${buttons.map(
                (b) => html`<button title=${this._t(TILE_BUTTONS.find((x) => x.id === b)!.label)} @click=${(e: Event) => this._press(e, b, vac.entity_id, cleaning)}>
                  ${icon(icons[b], 20)}
                </button>`,
              )}
            </div>`
          : nothing}
      </ha-card>
    `;
  }

  static styles = css`
    ha-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px;
      height: 100%;
      box-sizing: border-box;
      cursor: pointer;
    }
    .empty {
      cursor: default;
      color: var(--secondary-text-color);
    }
    .head {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .badge {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      flex-shrink: 0;
      color: var(--secondary-text-color);
      background: color-mix(in srgb, var(--secondary-text-color) 18%, transparent);
    }
    .active .badge {
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 20%, transparent);
    }
    .error .badge {
      color: var(--error-color, #db4437);
      background: color-mix(in srgb, var(--error-color, #db4437) 20%, transparent);
    }
    .text {
      min-width: 0;
    }
    .name {
      font-weight: 500;
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .state {
      font-size: 12px;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .buttons {
      display: flex;
      gap: 8px;
    }
    .buttons button {
      flex: 1;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      border-radius: var(--ha-card-features-border-radius, 12px);
      background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .buttons button:hover {
      background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dreame-control-tile-card": DreameControlTileCard;
  }
}
