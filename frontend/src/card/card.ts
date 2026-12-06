// <dreame-control-card> : la même vue dans une carte Lovelace.

import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { fetchDevices, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize } from "../i18n";
import "../views/vacuum-view";

export interface CardConfig {
  type: string;
  /** Appareil (config entry) ; défaut : le premier. */
  entry_id?: string;
  /** Hauteur de la carte, ex. "520px". */
  height?: string;
}

@customElement("dreame-control-card")
export class DreameControlCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: CardConfig;
  @state() private _devices?: DeviceInfo[];

  setConfig(config: CardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    this._config = config;
  }

  static getStubConfig(): Partial<CardConfig> {
    return {};
  }

  getCardSize(): number {
    return 8;
  }

  getGridOptions() {
    return { columns: 12, rows: 8, min_columns: 6, min_rows: 5 };
  }

  protected willUpdate(): void {
    if (this.hass && !this._devices) {
      this._devices = [];
      fetchDevices(this.hass)
        .then((list) => (this._devices = list))
        .catch(() => (this._devices = []));
    }
  }

  render() {
    const devices = this._devices ?? [];
    const device = devices.find((d) => d.entry_id === this._config?.entry_id) ?? devices[0];
    return html`
      <ha-card style=${this._config?.height ? `height:${this._config.height}` : ""}>
        <dc-vacuum-view .hass=${this.hass} .device=${device}></dc-vacuum-view>
      </ha-card>
    `;
  }

  static styles = css`
    ha-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 480px;
      overflow: hidden;
    }
    dc-vacuum-view {
      flex: 1;
    }
  `;
}

export const registerCard = () => {
  const w = window as unknown as { customCards?: Array<Record<string, unknown>> };
  w.customCards ??= [];
  if (!w.customCards.some((c) => c.type === "dreame-control-card")) {
    w.customCards.push({
      type: "dreame-control-card",
      name: localize(undefined, "card_name"),
      description: localize(undefined, "card_description"),
      preview: false,
    });
  }
};

declare global {
  interface HTMLElementTagNameMap {
    "dreame-control-card": DreameControlCard;
  }
}
