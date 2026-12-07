// <dc-console-view> : panneau de contrôle (page Dreame Control, fenêtre de la tuile).
//
// Onglets de pages en haut. Grand écran : colonne de cartes à gauche (état,
// commandes, agenda, entretien…) et grande carte du logement à droite.
// Téléphone : une colonne, la carte d'abord. Réglages et Entretien : une colonne centrée.

import { css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { icon } from "../icons";
import "./overview-cards";
import type { Section } from "./sections";
import { mapLayerStyles, ViewBase } from "./view-base";
import { onTabKeys } from "../tab-keys";

/** Onglets sans carte du logement : une colonne centrée, comme les pages Paramètres de HA. */
const NO_MAP: Section[] = ["settings", "maintenance"];
/** Largeur sous laquelle tout passe en une colonne (px). */
const NARROW = 900;

@customElement("dc-console-view")
export class DcConsoleView extends ViewBase {
  @state() private _narrow = false;
  private _resize = new ResizeObserver(() => {
    // La largeur de la vue elle-même, pas celle de la fenêtre (barre latérale de HA, fenêtre
    // de la tuile). Attribut « narrow » pour la mise en page : pas de requêtes de conteneur,
    // absentes de Safari < 16 et des anciennes WebView (la carte y était écrasée à 0 px).
    const narrow = this.clientWidth <= NARROW;
    this.toggleAttribute("narrow", narrow);
    if (narrow !== this._narrow) this._narrow = narrow;
  });

  connectedCallback(): void {
    super.connectedCallback();
    this._resize.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize.disconnect();
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate(changed);
    // Sur téléphone, la page défile : un doigt fait défiler, deux doigts déplacent la carte.
    this.cooperative = this._narrow;
  }

  protected _sectionLook() {
    return { console: true, wide: false };
  }

  private _open(section: Section): void {
    if (!this._goSection(section)) return;
    this.renderRoot.querySelector(".content")?.scrollTo({ top: 0 });
  }

  private _mapTitle(): string {
    const map = this._vacuum?.attributes.selected_map;
    return map ? `${this._t("live_map")} · ${map}` : this._t("live_map");
  }

  render() {
    if (!this.device) return html`<div class="message">${this._t("loading")}</div>`;
    const vac = this._vacuum;
    const current = this._currentSection;
    const withMap = !NO_MAP.includes(current);
    const control = current === "clean";
    return html`
      <div class="console" @map-state-changed=${() => this.requestUpdate()} @open-section=${(e: CustomEvent<Section>) => this._open(e.detail)}>
        <nav class="page-tabs" role="tablist" @keydown=${onTabKeys}>
          ${this._sections.map((s) => {
            const on = current === s.id;
            return html`<button
              role="tab"
              aria-selected=${on ? "true" : "false"}
              aria-controls="panel"
              tabindex=${on ? 0 : -1}
              class=${on ? "on" : ""}
              @click=${() => this._open(s.id)}
            >
              ${icon(s.icon, 18)}<span>${this._t(s.label)}</span>
            </button>`;
          })}
        </nav>
        <div class="content ${withMap ? "with-map" : "no-map"}" id="panel" role="tabpanel">
          ${withMap
            ? html`<section class="map-card">
                <header class="map-head">
                  <span class="map-title">${this._mapTitle()}</span>
                  ${this._renderMapButtons("hbtn")}
                </header>
                <div class="map-body">${this._renderMapLayer(false, false)}</div>
              </section>`
            : nothing}
          <div class="side">
            ${control ? html`<dc-status-card .hass=${this.hass} .device=${this.device} .progress=${this._progress}></dc-status-card>` : nothing}
            ${vac ? this._renderSection() : html`<div class="waiting">${this._t("loading")}</div>`}
            ${control
              ? html`<dc-agenda-card .hass=${this.hass} .device=${this.device}></dc-agenda-card>
                  <dc-care-card .hass=${this.hass} .device=${this.device}></dc-care-card>`
              : nothing}
          </div>
        </div>
      </div>
    `;
  }

  static styles = [
    mapLayerStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
        min-width: 0;
        /* Largeur indépendante du contenu (comme avant) ; la mise en page étroite suit [narrow]. */
        container-type: inline-size;
        color: var(--primary-text-color);
      }
      .console {
        flex: 1;
        min-height: 0;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      /* Onglets de pages, comme les pages de Home Assistant. */
      .page-tabs {
        display: flex;
        flex-shrink: 0;
        gap: 4px;
        padding: 0 12px;
        overflow-x: auto;
        scrollbar-width: none;
        border-bottom: 1px solid var(--divider-color);
        background: var(--app-header-background-color, var(--primary-background-color));
      }
      .page-tabs button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
        height: 48px;
        padding: 0 16px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--app-header-text-color, var(--secondary-text-color));
        opacity: 0.75;
        font: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
      }
      .page-tabs button.on {
        opacity: 1;
        color: var(--app-header-text-color, var(--primary-color));
        border-bottom-color: var(--app-header-text-color, var(--primary-color));
      }
      /* Contenu : colonne de cartes à gauche, carte du logement à droite. */
      .content {
        flex: 1;
        min-height: 0;
        display: grid;
        gap: 16px;
        padding: 16px;
        box-sizing: border-box;
      }
      .content.with-map {
        grid-template-columns: minmax(340px, 400px) minmax(0, 1fr);
        grid-template-areas: "side map";
      }
      .content.no-map {
        grid-template-columns: minmax(0, 1fr);
        overflow-y: auto;
      }
      .side {
        grid-area: side;
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-height: 0;
        overflow-y: auto;
        padding-bottom: 8px;
      }
      .no-map .side {
        grid-area: auto;
        overflow: visible;
        width: 100%;
        max-width: 820px;
        justify-self: center;
      }
      .waiting {
        padding: 24px;
        text-align: center;
        color: var(--secondary-text-color);
      }
      .side > * {
        flex-shrink: 0;
        min-width: 0;
      }
      /* Les éléments de grille ne doivent pas imposer la largeur de leur contenu. */
      .side,
      .map-card {
        min-width: 0;
      }
      .map-card {
        grid-area: map;
        position: relative;
        display: flex;
        flex-direction: column;
        min-height: 0;
        overflow: hidden;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--ha-card-background, var(--card-background-color, #fff));
        border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        box-shadow: var(--ha-card-box-shadow, none);
      }
      .map-head {
        display: flex;
        align-items: center;
        gap: 4px;
        height: 52px;
        padding: 0 8px 0 16px;
        flex-shrink: 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .map-title {
        flex: 1;
        font-size: 16px;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hbtn {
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
      .hbtn:hover {
        background: rgba(127, 127, 127, 0.12);
        background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
      }
      .hbtn.native.on,
      .hbtn.tilt.on,
      .hbtn.lock.on {
        color: var(--primary-color);
        background: rgba(3, 169, 244, 0.14);
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
      }
      .map-body {
        position: relative;
        flex: 1;
        min-height: 0;
      }
      /* Vue étroite (téléphone, tablette avec barre latérale, fenêtre) : une colonne qui défile, la carte d'abord. */
      :host([narrow]) .page-tabs {
        padding: 0 4px;
      }
      :host([narrow]) .page-tabs button {
        padding: 0 12px;
      }
      :host([narrow]) .content.with-map {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "map" "side";
        overflow-y: auto;
        align-content: start;
        padding: 8px;
        gap: 8px;
      }
      :host([narrow]) .content.no-map {
        padding: 8px;
      }
      :host([narrow]) .with-map .map-card {
        height: 55vh;
        min-height: 300px;
      }
      :host([narrow]) .side {
        overflow: visible;
        gap: 8px;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-console-view": DcConsoleView;
  }
}
