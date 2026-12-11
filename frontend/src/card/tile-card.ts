// <dreame-control-tile-card> : tuile compacte (icône, nom, état, boutons) ;
// un appui sur la tuile ouvre la vue complète dans une fenêtre.

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { vacuumEntityOf, type DeviceInfo } from "../api";
import { DevicesController } from "../devices-controller";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { languageGate, localize, type StringKey } from "../i18n";
import { renderLinesSkeleton, skeletonStyles } from "../views/skeleton";
import { icon, mdiChevronDown, mdiHomeImportOutline, mdiMapMarker, mdiRobotVacuum, mdiStop } from "../icons";
import { vacuumActions, type ButtonState } from "../views/vacuum-actions";
import { openPopup, type DcPopup } from "./popup";
import { RobotChoice } from "./robot-choice";
import "./tile-card-editor";
import type { TileButton, TileConfig } from "./tile-config";

/** Boutons grisés après un appui, le temps que le robot réagisse (ms). */
const SEND_LOCK_MS = 1500;

@customElement("dreame-control-tile-card")
export class DreameControlTileCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: TileConfig;
  // Robot configuré absent de la liste : liste périmée, rechargée.
  private _list = new DevicesController(this, () => this._config?.entry_id);
  private _choice = new RobotChoice("tile", () => this.requestUpdate());
  private _popup?: DcPopup;
  @state() private _sending = false;

  disconnectedCallback(): void {
    super.disconnectedCallback();
    // Tableau de bord quitté : la fenêtre ouverte depuis la tuile se ferme aussi. Fermeture
    // différée : une réorganisation du tableau de bord (rotation d'une tablette) déplace
    // la tuile (retirée puis remise aussitôt), ce qui ne doit pas fermer la fenêtre.
    // Modifications non enregistrées dans la fenêtre : confirmées d'abord ; refusé, elle reste
    // ouverte (elle se ferme ensuite par son bouton, avec la même confirmation).
    requestAnimationFrame(() => {
      if (this.isConnected) return;
      if (this._popup && !this._popup.confirmClose()) {
        this._popup.followHass();
        return;
      }
      this._popup?.close();
      this._popup = undefined;
    });
  }

  setConfig(config: TileConfig): void {
    if (!config) throw new Error("Invalid configuration");
    this._config = config;
    this._choice.load(config.entry_id, config.selector !== false);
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
    return this._choice.pick(this._devices ?? []);
  }

  private _t(key: StringKey) {
    return localize(this.hass, key);
  }

  private _open(): void {
    const device = this._device;
    if (this._popup?.isConnected) return;
    if (!this.hass || !device) return;
    // Focus rendu au bouton d'ouverture de la tuile à la fermeture (même après un clic souris).
    const opener = this.renderRoot.querySelector<HTMLElement>("button.badge") ?? undefined;
    const popup = openPopup(this.hass, device, this._config?.name || device.name, opener);
    // Fenêtre fermée : plus aucune référence (sinon tout son contenu reste en mémoire).
    popup.addEventListener("closed", () => {
      if (this._popup === popup) this._popup = undefined;
    });
    this._popup = popup;
  }

  private _press(ev: Event, service: string, vacuum: string): void {
    ev.stopPropagation();
    // Le temps que le robot change d'état : pas de double appui.
    this._sending = true;
    window.setTimeout(() => (this._sending = false), SEND_LOCK_MS);
    this.hass?.callService("vacuum", service, { entity_id: vacuum }).catch(() => undefined);
  }

  /** Nom du robot ; avec plusieurs robots, un menu pour en choisir un autre (sans ouvrir la fenêtre). */
  private _renderName(device: DeviceInfo) {
    const devices = this._devices ?? [];
    const name = this._config?.name && devices.length < 2 ? this._config.name : device.name;
    if (this._config?.selector === false || devices.length < 2) return html`<div class="name">${name}</div>`;
    const stop = (e: Event) => e.stopPropagation();
    return html`<label class="name pick" @click=${stop} @pointerdown=${stop}>
      <span>${name}</span>${icon(mdiChevronDown, 18)}
      <select
        aria-label=${this._t("device")}
        @change=${(e: Event) => this._choice.choose((e.target as HTMLSelectElement).value)}
      >
        ${devices.map((d) => html`<option value=${d.entry_id} ?selected=${d === device}>${d.name}</option>`)}
      </select>
    </label>`;
  }

  /** Ligne d'état : état, pièce en cours et surface pendant un nettoyage, batterie (⚡ en charge). */
  private _status(vac: HassEntity, device: DeviceInfo): string {
    const a = vac.attributes;
    const parts = [this.hass?.formatEntityState?.(vac) ?? vac.state];
    if (vac.state === "cleaning") {
      const roomId = device.entities.sensor?.current_room;
      const room = roomId ? this.hass?.states[roomId]?.state : undefined;
      if (room && !["unknown", "unavailable", "none"].includes(room)) parts.push(room);
      if (a.cleaned_area) parts.push(`${a.cleaned_area} m²`);
    }
    if (a.battery_level != null) parts.push(`${a.charging || a.status === "charging" ? "⚡ " : ""}${a.battery_level} %`);
    return parts.join(" · ");
  }

  render() {
    const device = this._device;
    const id = device && vacuumEntityOf(device);
    const vac = id ? this.hass?.states[id] : undefined;
    const langReady = languageGate(this, this.hass);
    if (!this._devices || !langReady) return html`<ha-card>${renderLinesSkeleton(this._t("loading"))}</ha-card>`;
    if (!vac) return html`<ha-card class="empty">${this._t(this._devices.length && !device ? "device_not_found" : "no_device")}</ha-card>`;
    const cleaning = vac.state === "cleaning";
    const error = vac.state === "error";
    const actions = vacuumActions(vac);
    const defs: Record<TileButton, { service: string; icon: string; label: StringKey; state: ButtonState }> = {
      start_pause: { service: actions.main.service, icon: actions.main.icon, label: actions.main.label, state: { visible: true, enabled: actions.main.enabled } },
      stop: { service: "stop", icon: mdiStop, label: "stop", state: actions.stop },
      dock: { service: "return_to_base", icon: mdiHomeImportOutline, label: "dock", state: actions.dock },
      locate: { service: "locate", icon: mdiMapMarker, label: "locate_sound", state: actions.locate },
    };
    const buttons = (this._config?.buttons ?? ["start_pause", "stop", "dock", "locate"]).filter((b) => defs[b]?.state.visible);
    return html`
      <ha-card @click=${this._open} class=${cleaning ? "active" : error ? "error" : ""}>
        <div class="head">
          <!-- Ouverture au clavier : un vrai bouton (la tuile contient d'autres boutons et une
               liste ; elle ne peut pas être elle-même un bouton). -->
          <button class="badge" aria-label=${this._config?.name || device!.name} aria-haspopup="dialog">
            ${icon(mdiRobotVacuum, 22)}
          </button>
          <div class="text">
            ${this._renderName(device!)}
            <div class="state">${this._status(vac, device!)}</div>
          </div>
        </div>
        ${buttons.length
          ? html`<div class="buttons">
              ${buttons.map((b) => {
                const d = defs[b];
                return html`<button
                  title=${this._t(d.label)}
                  ?disabled=${!d.state.enabled || this._sending}
                  @click=${(e: Event) => this._press(e, d.service, vac.entity_id)}
                >
                  ${icon(d.icon, 20)}
                </button>`;
              })}
            </div>`
          : nothing}
      </ha-card>
    `;
  }

  static styles = css`
    ${skeletonStyles}
    .badge:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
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
      border: none;
      padding: 0;
      cursor: pointer;
      font: inherit;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      flex-shrink: 0;
      color: var(--secondary-text-color);
      background: rgba(127, 127, 127, 0.18);
      background: color-mix(in srgb, var(--secondary-text-color) 18%, transparent);
    }
    .active .badge {
      color: var(--primary-color);
      background: rgba(3, 169, 244, 0.2);
      background: color-mix(in srgb, var(--primary-color) 20%, transparent);
    }
    .error .badge {
      color: var(--error-color, #db4437);
      background: rgba(219, 68, 55, 0.2);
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
    .pick {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      max-width: 100%;
      cursor: pointer;
    }
    .pick span {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pick select {
      position: absolute;
      inset: 0;
      width: 100%;
      opacity: 0;
      cursor: pointer;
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
    .buttons button[disabled] {
      opacity: 0.38;
      cursor: default;
    }
    .buttons button {
      flex: 1;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      border-radius: var(--ha-card-features-border-radius, 12px);
      background: rgba(127, 127, 127, 0.11);
      background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .buttons button:hover {
      background: rgba(127, 127, 127, 0.18);
      background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dreame-control-tile-card": DreameControlTileCard;
  }
}
