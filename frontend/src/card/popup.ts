// Fenêtre (pop-up) qui affiche la vue complète par-dessus le tableau de bord.
// Ajoutée au <body> pour échapper aux contextes d'empilement des cartes.

import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { icon, mdiClose } from "../icons";
import { localize } from "../i18n";
import "../views/console-view";

@customElement("dc-popup")
export class DcPopup extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  @property() heading = "";

  private _onKey = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") this.close();
  };

  /** Fenêtres ouvertes : la page ne redéfile qu'à la fermeture de la dernière. */
  private static _open = 0;

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
    if (DcPopup._open++ === 0) document.documentElement.style.overflow = "hidden";
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
    if (--DcPopup._open === 0) document.documentElement.style.overflow = "";
  }

  close(): void {
    this.remove();
  }

  render() {
    return html`
      <div class="backdrop" @click=${() => this.close()}></div>
      <div class="dialog" role="dialog" aria-modal="true" aria-label=${this.heading}>
        <div class="head">
          <button class="close" title=${localize(this.hass, "close")} @click=${() => this.close()}>${icon(mdiClose)}</button>
          <div class="title">${this.heading}</div>
        </div>
        <dc-console-view .hass=${this.hass} .device=${this.device}></dc-console-view>
      </div>
    `;
  }

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: var(--mdc-dialog-scrim-color, rgba(0, 0, 0, 0.5));
    }
    .dialog {
      position: relative;
      display: flex;
      flex-direction: column;
      width: min(1100px, calc(100vw - 48px));
      height: min(820px, calc(100vh - 48px));
      border-radius: var(--ha-dialog-border-radius, 24px);
      overflow: hidden;
      /* Surface opaque des boîtes de dialogue HA (les cartes peuvent être translucides). */
      background: var(--ha-dialog-surface-background, var(--mdc-theme-surface, var(--primary-background-color, #fff)));
      --card-background-color: var(--ha-dialog-surface-background, var(--mdc-theme-surface, var(--primary-background-color, #fff)));
      color: var(--primary-text-color);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-bottom: 1px solid var(--divider-color);
      flex-shrink: 0;
    }
    .title {
      font-size: 18px;
      font-weight: 500;
    }
    .close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 20px;
      background: transparent;
      color: var(--primary-text-color);
      cursor: pointer;
    }
    dc-console-view {
      flex: 1;
      min-height: 0;
    }
    /* Téléphone : plein écran. */
    @media (max-width: 600px) {
      .dialog {
        width: 100vw;
        height: 100dvh;
        border-radius: 0;
      }
    }
  `;
}

/** Ouvre la vue complète d'un appareil dans une fenêtre. */
export const openPopup = (hass: HomeAssistant, device: DeviceInfo, heading: string): DcPopup => {
  const popup = document.createElement("dc-popup");
  popup.hass = hass;
  popup.device = device;
  popup.heading = heading;
  document.body.append(popup);
  return popup;
};

declare global {
  interface HTMLElementTagNameMap {
    "dc-popup": DcPopup;
  }
}
