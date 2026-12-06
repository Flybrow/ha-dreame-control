// <dreame-control-panel> : panneau plein écran de la barre latérale.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { fetchDevices, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize } from "../i18n";
import "../views/vacuum-view";

const STORAGE_KEY = "dreame_control.panel.device";

@customElement("dreame-control-panel")
export class DreameControlPanel extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: Boolean, reflect: true }) narrow = false;

  @state() private _devices?: DeviceInfo[];
  @state() private _current?: string;

  protected willUpdate(): void {
    if (this.hass && !this._devices) this._load();
  }

  private async _load(): Promise<void> {
    this._devices = [];
    try {
      this._devices = await fetchDevices(this.hass!);
    } catch {
      this._devices = [];
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    this._current = this._devices.find((d) => d.entry_id === saved)?.entry_id ?? this._devices[0]?.entry_id;
  }

  private _select(ev: Event): void {
    this._current = (ev.target as HTMLSelectElement).value;
    localStorage.setItem(STORAGE_KEY, this._current);
  }

  render() {
    const devices = this._devices ?? [];
    const device = devices.find((d) => d.entry_id === this._current);
    return html`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">${device?.name ?? localize(this.hass, "title")}</div>
        ${devices.length > 1
          ? html`<select aria-label=${localize(this.hass, "device")} @change=${this._select}>
              ${devices.map((d) => html`<option value=${d.entry_id} ?selected=${d.entry_id === this._current}>${d.name}</option>`)}
            </select>`
          : nothing}
      </div>
      <div class="content">
        ${this._devices ? html`<dc-vacuum-view .hass=${this.hass} .device=${device}></dc-vacuum-view>` : nothing}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
      height: 100dvh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, inherit);
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: var(--header-height, 56px);
      padding: 0 12px;
      box-sizing: border-box;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, var(--text-primary-color, #fff));
      border-bottom: var(--app-header-border-bottom, none);
      flex-shrink: 0;
    }
    .title {
      flex: 1;
      font-size: 20px;
      font-weight: 400;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-left: 4px;
    }
    select {
      font: inherit;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.4);
      background: transparent;
      color: inherit;
    }
    .content {
      flex: 1;
      min-height: 0;
      display: flex;
      justify-content: center;
      box-sizing: border-box;
    }
    dc-vacuum-view {
      flex: 1;
      max-width: 1100px;
      background: var(--card-background-color);
    }
    :host(:not([narrow])) .content {
      padding: 16px;
    }
    :host(:not([narrow])) dc-vacuum-view {
      border-radius: var(--ha-card-border-radius, 12px);
      overflow: hidden;
      box-shadow: var(--ha-card-box-shadow, 0 2px 6px rgba(0, 0, 0, 0.12));
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dreame-control-panel": DreameControlPanel;
  }
}
