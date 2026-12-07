// <dc-vacuum-view> : disposition « classique » (carte Lovelace) — carte du logement
// puis onglets (ou colonne à droite sur grand écran), variantes compacte et carte seule.

import { vacuumActions } from "./vacuum-actions";
import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { callVacuum } from "../api";
import type { HassEntity } from "../ha-types";
import { icon, mdiHomeImportOutline, mdiStop } from "../icons";
import type { Variant } from "./sections";
import { renderLinesSkeleton } from "./skeleton";
import { mapLayerStyles, ViewBase } from "./view-base";
import { onTabKeys } from "../tab-keys";

export { SECTIONS, type Section, type Variant } from "./sections";

@customElement("dc-vacuum-view")
export class DcVacuumView extends ViewBase {
  /** full = tout ; map = carte seule ; compact = carte + boutons principaux. */
  @property() variant: Variant = "full";
  /** Hauteur automatique (carte Lovelace sans hauteur) : tout s'affiche, la page défile. */
  @property({ type: Boolean, reflect: true, attribute: "auto-height" }) autoHeight = false;

  protected _hasSections(): boolean {
    return this.variant === "full";
  }

  /** Commande de l'aspirateur ; un refus est déjà signalé par Home Assistant (pas de rejet non géré). */
  private _call(service: string, vac: HassEntity): void {
    if (this.hass) callVacuum(this.hass, service, vac.entity_id).catch(() => undefined);
  }

  /** Barre compacte : démarrer / pause, arrêt, base. */
  private _renderCompact(vac: HassEntity) {
    const a = vacuumActions(vac);
    return html`<div class="compact">
      <button class="cbtn main" ?disabled=${!a.main.enabled} @click=${() => this._call(a.main.service, vac)}>
        ${icon(a.main.icon)} ${this._t(a.main.label)}
      </button>
      <button class="cbtn" title=${this._t("stop")} aria-label=${this._t("stop")} ?disabled=${!a.stop.enabled} @click=${() => this._call("stop", vac)}>${icon(mdiStop)}</button>
      ${a.dock.visible
        ? html`<button class="cbtn" title=${this._t("dock")} aria-label=${this._t("dock")} ?disabled=${!a.dock.enabled} @click=${() => this._call("return_to_base", vac)}>
            ${icon(mdiHomeImportOutline)}
          </button>`
        : nothing}
    </div>`;
  }

  private _renderControls() {
    const vac = this._vacuum;
    return html`<div class="controls">
      ${this._sections.length > 1
        ? html`<nav class="tabs" role="tablist" @keydown=${onTabKeys}>
            ${this._sections.map((s) => {
              const on = this._currentSection === s.id;
              return html`<button
                role="tab"
                aria-selected=${on ? "true" : "false"}
                aria-controls="panel"
                tabindex=${on ? 0 : -1}
                class=${on ? "on" : ""}
                @click=${() => this._goSection(s.id)}
              >
                ${icon(s.icon, 18)}<span>${this._t(s.label)}</span>
              </button>`;
            })}
          </nav>`
        : nothing}
      <div class="scroll" id="panel" role="tabpanel">${vac ? this._renderSection() : nothing}</div>
    </div>`;
  }

  render() {
    // Sans appareil : la liste n'est pas encore arrivée (le cas « aucun robot » est traité par la carte).
    if (!this.device) return renderLinesSkeleton(this._t("loading"));
    const vac = this._vacuum;
    const model = this._mapState.override?.model ?? this._model;
    // Carte tournée d'un quart de tour : largeur et hauteur échangées.
    const quarter = model ? Math.round(model.rotation / 90) % 2 !== 0 : false;
    const [rw, rh] = model ? (quarter ? [model.bounds.h, model.bounds.w] : [model.bounds.w, model.bounds.h]) : [1, 1];
    const ratio = this.autoHeight && model && !model.empty ? `aspect-ratio:${rw} / ${rh + 12}` : "";
    return html`
      <div class="layout" @map-state-changed=${() => this.requestUpdate()}>
        <div class="map-area" style=${ratio}>${this._renderMapLayer(true)}</div>
        ${this.variant === "map"
          ? nothing
          : this.variant === "compact"
            ? vac
              ? this._renderCompact(vac)
              : nothing
            : this._renderControls()}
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
        color: var(--primary-text-color);
        container-type: inline-size;
      }
      .layout {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }
      .map-area {
        position: relative;
        flex: 1;
        min-height: 240px;
      }
      .controls {
        display: flex;
        flex-direction: column;
        border-top: 1px solid var(--divider-color);
        max-height: 55%;
        min-height: 0;
        box-sizing: border-box;
      }
      /* Onglets fixes : seul le contenu de l'onglet défile. */
      .scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px 16px 16px;
      }
      /* Hauteur automatique : la carte suit la forme du logement, tout s'affiche. */
      :host([auto-height]) .map-area {
        flex: none;
        min-height: 260px;
        max-height: 70vh;
      }
      :host([auto-height]) .controls {
        max-height: none;
      }
      :host([auto-height]) .scroll {
        overflow: visible;
      }
      .compact {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        border-top: 1px solid var(--divider-color);
      }
      .cbtn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-width: 44px;
        height: 40px;
        border-radius: 20px;
        border: none;
        font: inherit;
        font-weight: 500;
        cursor: pointer;
        background: rgba(127, 127, 127, 0.09);
        background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
        color: var(--primary-text-color);
      }
      .cbtn[disabled] {
        opacity: 0.38;
        cursor: default;
      }
      .cbtn.main {
        flex: 1;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .tabs {
        display: flex;
        flex-shrink: 0;
        gap: 4px;
        border-bottom: 1px solid var(--divider-color);
        padding: 0 8px;
      }
      .tabs button {
        flex: 1;
        min-width: 0;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 8px 2px 6px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--secondary-text-color);
        font: inherit;
        font-size: 11px;
        cursor: pointer;
        white-space: nowrap;
      }
      .tabs button span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tabs button.on {
        color: var(--primary-color);
        border-bottom-color: var(--primary-color);
        font-weight: 500;
      }
      /* Écran large (PC, tablette paysage) : commandes en colonne à droite. */
      @container (min-width: 820px) {
        .layout {
          flex-direction: row;
        }
        :host([auto-height]) .layout {
          align-items: flex-start;
        }
        :host([auto-height]) .map-area {
          flex: 1;
          max-height: none;
        }
        .controls {
          width: 400px;
          max-height: none;
          flex-shrink: 0;
          border-top: none;
          border-left: 1px solid var(--divider-color);
        }
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-vacuum-view": DcVacuumView;
  }
}
