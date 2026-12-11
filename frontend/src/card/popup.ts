// Fenêtre (pop-up) qui affiche la vue complète par-dessus le tableau de bord.
// Ajoutée au <body> pour échapper aux contextes d'empilement des cartes.

import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { DEVICES_CHANGED, loadDevices, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { icon, mdiClose } from "../icons";
import { deepActiveElement } from "../focus";
import { localize } from "../i18n";
import "../views/console-view";

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Éléments atteignables au clavier, y compris dans les shadow DOM imbriqués (ordre du document). */
const deepFocusables = (root: Element | ShadowRoot): HTMLElement[] => {
  const out: HTMLElement[] = [];
  const visit = (node: Element | ShadowRoot) => {
    for (const el of Array.from(node.children) as HTMLElement[]) {
      // tabindex="-1" (onglet inactif, élément retiré de l'ordre) et désactivés : pas atteignables.
      if (el.matches(FOCUSABLE) && el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled && el.getClientRects().length) out.push(el);
      if (el.shadowRoot) visit(el.shadowRoot);
      visit(el);
    }
  };
  visit(root);
  return out;
};

@customElement("dc-popup")
export class DcPopup extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  @property() heading = "";

  private _onKey = (ev: KeyboardEvent) => {
    if (ev.key !== "Escape" || ev.defaultPrevented) return;
    // Échap dans une boîte de dialogue HA ouverte par-dessus : c'est elle qui se ferme.
    const active = document.activeElement;
    if (!ev.composedPath().includes(this) && active && active !== document.body) return;
    this._requestClose();
  };

  /** Modifications non enregistrées : l'utilisateur confirme qu'il les abandonne (sinon faux). */
  confirmClose(): boolean {
    const view = this.renderRoot.querySelector<HTMLElement & { confirmLeave(): boolean }>("dc-console-view");
    return !view || view.confirmLeave();
  }

  /** Fermeture demandée par l'utilisateur : modifications non enregistrées confirmées d'abord. */
  private _requestClose(): void {
    if (this.confirmClose()) this.close();
  }

  /** Élément qui avait le focus avant l'ouverture (rendu à la fermeture). */
  opener?: HTMLElement;

  /** Fenêtres ouvertes : la page ne redéfile qu'à la fermeture de la dernière. */
  private static _open = 0;

  /**
   * Entités du robot renommées depuis la fenêtre (bascule depuis Dreame Vacuum) : le robot
   * est relu, sinon les commandes viseraient les anciens identifiants jusqu'à la fermeture.
   */
  private _onDevicesChanged = async () => {
    const hass = this.hass;
    const entry = this.device?.entry_id;
    if (!hass || !entry) return;
    const fresh = (await loadDevices(hass, () => this.isConnected))?.find((d) => d.entry_id === entry);
    if (fresh && this.isConnected && this.device?.entry_id === entry) this.device = fresh;
  };

  connectedCallback(): void {
    super.connectedCallback();
    // L'appelant peut le fournir (bouton de la tuile) ; sinon, l'élément focalisé réel.
    this.opener ??= deepActiveElement();
    window.addEventListener("keydown", this._onKey);
    this.addEventListener(DEVICES_CHANGED, this._onDevicesChanged);
    if (DcPopup._open++ === 0) document.documentElement.style.overflow = "hidden";
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
    this.removeEventListener(DEVICES_CHANGED, this._onDevicesChanged);
    window.clearInterval(this._follow);
    this._follow = undefined;
    if (--DcPopup._open === 0) document.documentElement.style.overflow = "";
  }

  private _follow?: number;

  /**
   * La tuile qui la tenait à jour est retirée (fenêtre gardée pour ne pas perdre des
   * modifications) : l'état de Home Assistant est repris de la page, sinon la fenêtre
   * afficherait et vérifierait un état figé (robot, étage sélectionné…).
   */
  followHass(): void {
    if (this._follow !== undefined) return;
    this._follow = window.setInterval(() => {
      const hass = (document.querySelector("home-assistant") as (Element & { hass?: HomeAssistant }) | null)?.hass;
      if (hass && hass !== this.hass) this.hass = hass;
    }, 1000);
  }

  close(): void {
    if (!this.isConnected) return;
    window.clearInterval(this._follow);
    this._follow = undefined;
    this.remove();
    this.dispatchEvent(new Event("closed"));
    this.opener?.focus();
    this.opener = undefined;
  }

  // Focus retenu dans la fenêtre (aria-modal) : Tab depuis le dernier élément revient au
  // premier, Maj+Tab depuis le premier va au dernier. Les sentinelles aux deux bords
  // reçoivent le focus qui sortirait et le renvoient.
  private _focusFirst = () => this.renderRoot.querySelector<HTMLElement>(".close")?.focus();

  private _focusLast = () => {
    const dialog = this.renderRoot.querySelector(".dialog");
    const all = dialog ? deepFocusables(dialog).filter((el) => !el.classList.contains("sentinel")) : [];
    (all[all.length - 1] ?? this.renderRoot.querySelector<HTMLElement>(".close"))?.focus();
  };

  protected firstUpdated(): void {
    // Focus dans la fenêtre dès l'ouverture (clavier, lecteurs d'écran).
    this.renderRoot.querySelector<HTMLElement>(".close")?.focus();
  }

  render() {
    return html`
      <div class="backdrop" @click=${() => this._requestClose()}></div>
      <div class="dialog" role="dialog" aria-modal="true" aria-label=${this.heading}>
        <span class="sentinel" tabindex="0" @focus=${this._focusLast}></span>
        <div class="head">
          <button class="close" title=${localize(this.hass, "close")} aria-label=${localize(this.hass, "close")} @click=${() => this._requestClose()}>
            ${icon(mdiClose)}
          </button>
          <div class="title">${this.heading}</div>
        </div>
        <dc-console-view .hass=${this.hass} .device=${this.device}></dc-console-view>
        <span class="sentinel" tabindex="0" @focus=${this._focusFirst}></span>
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
    .sentinel {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      opacity: 0;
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
        /* iPhone : ni sous l'encoche, ni sous la barre d'accueil. */
        padding-top: env(safe-area-inset-top);
        padding-bottom: env(safe-area-inset-bottom);
        box-sizing: border-box;
      }
    }
  `;
}

/** Ouvre la vue complète d'un appareil dans une fenêtre. */
export const openPopup = (hass: HomeAssistant, device: DeviceInfo, heading: string, opener?: HTMLElement): DcPopup => {
  // Fenêtre de ce robot déjà ouverte (gardée après le départ de sa tuile, modifications non
  // enregistrées) : c'est elle qui sert, pas une seconde par-dessus.
  const open = [...document.body.querySelectorAll("dc-popup")].find((p) => p.device?.entry_id === device.entry_id);
  if (open) {
    open.hass = hass;
    // Bouton de l'ancienne tuile retiré de la page : le focus reviendra à celui-ci.
    if (opener && !open.opener?.isConnected) open.opener = opener;
    return open;
  }
  const popup = document.createElement("dc-popup");
  popup.opener = opener ?? deepActiveElement();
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
