// <dc-app-view> : disposition « appli » (page Dreame Control, fenêtre de la tuile).
// En-tête d'état, grande carte, panneau de l'onglet qui monte depuis le bas,
// barre d'onglets en bas. Blocs en cartes Home Assistant, toute la largeur.

import { css, html, nothing } from "lit";
import { customElement, query, state } from "lit/decorators.js";
import { icon, mdiChevronDown, mdiChevronUp } from "../icons";
import type { Section } from "./sections";
import "./status-header";
import { mapLayerStyles, ViewBase } from "./view-base";

/** Hauteur du panneau : replié (poignée seule), moitié, presque tout. */
type Sheet = "peek" | "half" | "full";
const PEEK = 52;

@customElement("dc-app-view")
export class DcAppView extends ViewBase {
  @state() private _sheet: Sheet = "half";
  @state() private _mapHeight = 0;
  @query(".map-card") private _mapCard?: HTMLElement;

  private _resize = new ResizeObserver(() => (this._mapHeight = this._mapCard?.clientHeight ?? 0));
  private _observed?: HTMLElement;
  private _drag?: { y: number; moved: boolean };

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize.disconnect();
    this._observed = undefined;
  }

  /** Hauteur occupée par le panneau, en px. */
  private get _sheetHeight(): number {
    const h = this._mapHeight;
    return this._sheet === "peek" ? PEEK : this._sheet === "half" ? Math.round(h * 0.5) : Math.round(h * 0.88);
  }

  private _openSection(section: Section): void {
    if (this._section === section && this._sheet !== "peek") {
      this._sheet = "peek";
      return;
    }
    this._section = section;
    if (this._sheet === "peek") this._sheet = "half";
  }

  // Poignée : appui = replier / déplier ; glisser vers le haut / bas = niveau suivant.
  private _handleDown(ev: PointerEvent): void {
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    this._drag = { y: ev.clientY, moved: false };
  }

  private _handleUp(ev: PointerEvent): void {
    const drag = this._drag;
    this._drag = undefined;
    if (!drag) return;
    const dy = ev.clientY - drag.y;
    const order: Sheet[] = ["peek", "half", "full"];
    const i = order.indexOf(this._sheet);
    if (Math.abs(dy) < 12) this._sheet = this._sheet === "peek" ? "half" : "peek";
    else if (dy < 0) this._sheet = order[Math.min(2, i + 1)];
    else this._sheet = order[Math.max(0, i - 1)];
  }

  render() {
    if (!this.device) return html`<div class="message">${this._t("no_device")}</div>`;
    const vac = this._vacuum;
    const current = this._sections.find((s) => s.id === this._section);
    return html`
      <div class="page" @map-state-changed=${() => this.requestUpdate()} @open-section=${(e: CustomEvent<Section>) => this._openSection(e.detail)}>
        <dc-status-header class="card" .hass=${this.hass} .device=${this.device}></dc-status-header>
        <div class="map-card card">
          <div class="map-layer" style="--inset:${this._sheetHeight}px">${this._renderMapLayer(false)}</div>
          ${vac
            ? html`<div class="sheet ${this._sheet}" style="height:${this._sheetHeight}px">
                <div class="handle" @pointerdown=${this._handleDown} @pointerup=${this._handleUp} @pointercancel=${() => (this._drag = undefined)}>
                  <span class="grip"></span>
                  <span class="sheet-title">${current ? html`${icon(current.icon, 18)} ${this._t(current.label)}` : nothing}</span>
                  ${icon(this._sheet === "peek" ? mdiChevronUp : mdiChevronDown, 20)}
                </div>
                <div class="sheet-body">${this._renderSection()}</div>
              </div>`
            : nothing}
        </div>
        <nav class="bottom-nav card">
          ${this._sections.map(
            (s) => html`<button class=${this._section === s.id && this._sheet !== "peek" ? "on" : ""} @click=${() => this._openSection(s.id)}>
              ${icon(s.icon, 22)}<span>${this._t(s.label)}</span>
            </button>`,
          )}
        </nav>
      </div>
    `;
  }

  protected updated(): void {
    super.updated();
    // La carte n'existe qu'une fois l'appareil connu : on la mesure dès qu'elle apparaît.
    if (this._mapCard && this._observed !== this._mapCard) {
      if (this._observed) this._resize.unobserve(this._observed);
      this._observed = this._mapCard;
      this._resize.observe(this._mapCard);
    }
    // La carte évite la zone couverte par le panneau.
    if (this._map && this._map.insetBottom !== this._sheetHeight) this._map.insetBottom = this._sheetHeight;
  }

  static styles = [
    mapLayerStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
        color: var(--primary-text-color);
      }
      .page {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 12px;
        box-sizing: border-box;
      }
      .card {
        background: var(--ha-card-background, var(--card-background-color, #fff));
        border-radius: var(--ha-card-border-radius, 12px);
        box-shadow: var(--ha-card-box-shadow, none);
        border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        backdrop-filter: var(--ha-card-backdrop-filter, none);
      }
      .map-card {
        position: relative;
        flex: 1;
        min-height: 280px;
        overflow: hidden;
      }
      .map-layer {
        position: absolute;
        inset: 0;
      }
      /* Panneau de l'onglet : monte depuis le bas, centré sur grand écran. */
      .sheet {
        position: absolute;
        left: 50%;
        bottom: 0;
        transform: translateX(-50%);
        width: min(720px, 100%);
        display: flex;
        flex-direction: column;
        border-radius: 16px 16px 0 0;
        background: var(--ha-card-background, var(--card-background-color, #fff));
        box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.25);
        transition: height 0.25s ease;
        z-index: 3;
      }
      .handle {
        flex-shrink: 0;
        height: ${PEEK}px;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 16px;
        position: relative;
        cursor: grab;
        touch-action: none;
        user-select: none;
        color: var(--secondary-text-color);
      }
      .grip {
        position: absolute;
        top: 6px;
        left: 50%;
        width: 36px;
        height: 4px;
        margin-left: -18px;
        border-radius: 2px;
        background: color-mix(in srgb, var(--primary-text-color) 25%, transparent);
      }
      .sheet-title {
        flex: 1;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-weight: 500;
        color: var(--primary-text-color);
      }
      .sheet-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 0 16px 16px;
      }
      .sheet.peek .sheet-body {
        display: none;
      }
      /* Barre d'onglets façon appli. */
      .bottom-nav {
        display: flex;
        flex-shrink: 0;
        padding: 4px;
      }
      .bottom-nav button {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        padding: 8px 2px;
        border: none;
        border-radius: 10px;
        background: transparent;
        color: var(--secondary-text-color);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .bottom-nav button span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .bottom-nav button.on {
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
        font-weight: 500;
      }
      @media (max-width: 600px) {
        .page {
          padding: 8px;
          gap: 8px;
        }
        .bottom-nav button {
          font-size: 11px;
        }
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-app-view": DcAppView;
  }
}
