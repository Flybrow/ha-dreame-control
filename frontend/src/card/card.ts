// <dreame-control-card> : la même vue dans une carte Lovelace, configurable à la souris.

import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { pickDevice } from "../api";
import { DevicesController } from "../devices-controller";
import type { HomeAssistant } from "../ha-types";
import { localize } from "../i18n";
import "../views/vacuum-view";
import type { Section, Variant } from "../views/sections";
import "./card-editor";

export interface CardConfig {
  type: string;
  /** Appareil (config entry) ; défaut : le premier. */
  entry_id?: string;
  /** Hauteur de la carte, ex. "520px". */
  height?: string;
  /** full = tout ; map = carte seule ; compact = carte + boutons principaux. */
  variant?: Variant;
  /** Onglets proposés (variante complète) ; défaut : tous. */
  tabs?: Section[];
}

@customElement("dreame-control-card")
export class DreameControlCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: CardConfig;
  private _list = new DevicesController(this);

  private get _devices() {
    return this._list.devices;
  }

  setConfig(config: CardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    if (config.variant && !["full", "map", "compact"].includes(config.variant)) throw new Error("variant must be full, map or compact");
    this._config = config;
  }

  static getStubConfig(): Partial<CardConfig> {
    return { variant: "full" };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("dreame-control-card-editor");
  }

  getCardSize(): number {
    return this._config?.variant === "map" ? 5 : 8;
  }

  getGridOptions() {
    const variant = this._config?.variant ?? "full";
    // Sans hauteur fixée, la carte prend la hauteur de son contenu.
    if (!this._config?.height) return { columns: variant === "full" ? 12 : 6, rows: "auto", min_columns: 3 };
    return variant === "full"
      ? { columns: 12, rows: 8, min_columns: 6, min_rows: 5 }
      : { columns: 6, rows: variant === "map" ? 4 : 5, min_columns: 3, min_rows: 3 };
  }

  render() {
    const config = this._config;
    const device = pickDevice(this._devices ?? [], config?.entry_id);
    const variant = config?.variant ?? "full";
    if (this._devices && !device) return html`<ha-card class="missing">${localize(this.hass, this._devices.length ? "device_not_found" : "no_device")}</ha-card>`;
    return html`
      <ha-card style=${config?.height ? `height:${config.height}` : ""}>
        <dc-vacuum-view
          .hass=${this.hass}
          .device=${device}
          .variant=${variant}
          .tabs=${config?.tabs}
          .autoHeight=${!config?.height}
          .cooperative=${true}
        ></dc-vacuum-view>
      </ha-card>
    `;
  }

  static styles = css`
    .missing {
      padding: 16px;
      color: var(--secondary-text-color);
    }
    ha-card {
      display: flex;
      flex-direction: column;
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
  const cards = [
    { type: "dreame-control-card", name: localize(undefined, "card_name"), description: localize(undefined, "card_description") },
    { type: "dreame-control-tile-card", name: localize(undefined, "tile_card_name"), description: localize(undefined, "tile_card_description") },
  ];
  for (const card of cards) {
    if (!w.customCards.some((c) => c.type === card.type)) w.customCards.push({ ...card, preview: false });
  }
};

declare global {
  interface HTMLElementTagNameMap {
    "dreame-control-card": DreameControlCard;
  }
}
