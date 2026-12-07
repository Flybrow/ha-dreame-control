// <dreame-control-panel> : panneau plein écran de la barre latérale.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { DeviceInfo } from "../api";
import { DevicesController } from "../devices-controller";
import type { HomeAssistant } from "../ha-types";
import { languageGate, localize } from "../i18n";
import { renderLinesSkeleton, skeletonStyles } from "../views/skeleton";
import "../views/console-view";

const STORAGE_KEY = "dreame_control.panel.device";

@customElement("dreame-control-panel")
export class DreameControlPanel extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: Boolean, reflect: true }) narrow = false;

  @state() private _current?: string;
  private _list = new DevicesController(this);

  private get _devices(): DeviceInfo[] | undefined {
    return this._list.devices;
  }

  protected willUpdate(): void {
    const devices = this._devices;
    if (!devices || devices.some((d) => d.entry_id === this._current)) return;
    const saved = localStorage.getItem(STORAGE_KEY);
    this._current = devices.find((d) => d.entry_id === saved)?.entry_id ?? devices[0]?.entry_id;
  }

  private _select(ev: Event): void {
    const select = ev.target as HTMLSelectElement;
    // Modifications non enregistrées sur le robot affiché : confirmer avant d'en changer.
    const view = this.renderRoot.querySelector<HTMLElement & { confirmLeave(): boolean }>("dc-console-view");
    if (view && !view.confirmLeave()) {
      select.value = this._current ?? "";
      return;
    }
    this._current = select.value;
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
        ${!this._devices || !languageGate(this, this.hass)
          ? renderLinesSkeleton(localize(this.hass, "loading"))
          : device
            ? html`<dc-console-view .hass=${this.hass} .device=${device}></dc-console-view>`
            : html`<div class="message">${localize(this.hass, "no_device")}</div>`}
      </div>
    `;
  }

  static styles = css`
    ${skeletonStyles}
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
    /* Liste ouverte : couleurs de la carte (en-tête coloré → blanc sur blanc sinon). */
    select option {
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
    }
    .content {
      flex: 1;
      min-height: 0;
      display: flex;
    }
    .message {
      margin: auto;
      padding: 24px;
      color: var(--secondary-text-color);
    }
    dc-console-view {
      flex: 1;
      min-width: 0;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dreame-control-panel": DreameControlPanel;
  }
}
