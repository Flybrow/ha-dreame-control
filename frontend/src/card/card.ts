// <dreame-control-card> : la même vue dans une carte Lovelace, configurable à la souris.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { RobotChoice } from "./robot-choice";
import { DevicesController } from "../devices-controller";
import type { HomeAssistant } from "../ha-types";
import { icon, mdiRobotVacuum } from "../icons";
import { languageGate, localize } from "../i18n";
import { renderLinesSkeleton, skeletonStyles } from "../views/skeleton";
import "../views/vacuum-view";
import type { Section, Variant } from "../views/sections";
import "./card-editor";
import { onTabKeys } from "../tab-keys";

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
  /** Sélecteur de robot en haut de la carte (s'il y en a plusieurs) ; défaut : oui. */
  selector?: boolean;
}


@customElement("dreame-control-card")
export class DreameControlCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: CardConfig;
  // Robot configuré absent de la liste : liste périmée, rechargée.
  private _list = new DevicesController(this, () => this._config?.entry_id);
  /** Robot choisi avec le sélecteur (sinon celui de la configuration). */
  private _choice = new RobotChoice("card", () => this.requestUpdate());

  private get _devices() {
    return this._list.devices;
  }

  setConfig(config: CardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    if (config.variant && !["full", "map", "compact"].includes(config.variant)) throw new Error("variant must be full, map or compact");
    this._config = config;
    this._choice.load(config.entry_id, config.selector !== false);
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

  /** Changement de robot : modifications non enregistrées confirmées d'abord. */
  private _chooseRobot(entryId: string): void {
    const view = this.renderRoot.querySelector<HTMLElement & { confirmLeave(): boolean }>("dc-vacuum-view");
    if (view && !view.confirmLeave()) return;
    this._choice.choose(entryId);
  }

  render() {
    const config = this._config;
    const devices = this._devices ?? [];
    const device = this._choice.pick(devices);
    const variant = config?.variant ?? "full";
    const selector = config?.selector !== false && devices.length > 1;
    const langReady = languageGate(this, this.hass);
    if (!this._devices || !langReady) return html`<ha-card>${renderLinesSkeleton(localize(this.hass, "loading"))}</ha-card>`;
    if (!device) return html`<ha-card class="missing">${localize(this.hass, this._devices.length ? "device_not_found" : "no_device")}</ha-card>`;
    return html`
      <ha-card style=${config?.height ? `height:${config.height}` : ""}>
        ${selector
          ? html`<div class="robots" role="tablist" aria-label=${localize(this.hass, "device")} @keydown=${onTabKeys}>
              ${devices.map(
                (d) => html`<button
                  role="tab"
                  aria-selected=${d === device}
                  aria-controls="robot-panel"
                  tabindex=${d === device ? 0 : -1}
                  class=${d === device ? "on" : ""}
                  @click=${() => this._chooseRobot(d.entry_id)}
                >
                  ${icon(mdiRobotVacuum, 18)}<span>${d.name}</span>
                </button>`,
              )}
            </div>`
          : nothing}
        <dc-vacuum-view
          id="robot-panel"
          role=${selector ? "tabpanel" : nothing}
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
    ${skeletonStyles}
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
    /* Sélecteur de robot : une pastille par robot, défilante si nombreux. */
    .robots {
      display: flex;
      gap: 8px;
      padding: 10px 12px 2px;
      overflow-x: auto;
      scrollbar-width: none;
      flex-shrink: 0;
    }
    .robots button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      height: 34px;
      padding: 0 14px;
      border-radius: 17px;
      border: 1px solid var(--divider-color);
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .robots button.on {
      border-color: transparent;
      color: var(--primary-color);
      background: rgba(3, 169, 244, 0.16);
      background: color-mix(in srgb, var(--primary-color) 16%, transparent);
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
