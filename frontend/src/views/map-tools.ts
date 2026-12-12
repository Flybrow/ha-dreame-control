// Menu « outils de la carte » : un bouton hamburger qui déplie les boutons flottants
// (localiser, verrouiller, 3D, carte native) en colonne, avec une animation discrète.

import { css, html, nothing, type TemplateResult } from "lit";
import { haptic } from "../haptics";

/** Choix d'affichage de la carte gardés par robot dans le navigateur (verrou, 3D, carte native). */
export type MapFlag = "lock" | "tilt" | "native";

const flagKey = (entry: string | undefined, flag: MapFlag) => `dreame_control.${flag}.${entry}`;

export function readMapFlag(entry: string | undefined, flag: MapFlag): boolean {
  return localStorage.getItem(flagKey(entry, flag)) === "1";
}

/** Choix basculé par l'utilisateur : retour haptique, puis gardé. */
export function saveMapFlag(entry: string | undefined, flag: MapFlag, on: boolean): void {
  haptic("selection");
  localStorage.setItem(flagKey(entry, flag), on ? "1" : "0");
}

export interface MapToolsOptions {
  /** Menu déplié. */
  open: boolean;
  /** Un réglage est actif (verrou, 3D, carte native) : pastille sur le bouton menu fermé. */
  active: boolean;
  /** Nom du bouton menu (infobulle, lecteurs d'écran). */
  label: string;
  onToggle: () => void;
  /** Échap ferme le menu. */
  onClose: () => void;
}

/** Avant la carte (qui arrête la propagation de ses gestes). */
const CAPTURE = { capture: true };

/**
 * État ouvert / fermé du menu. Ouvert, un appui n'importe où hors du menu le referme
 * (la carte reçoit quand même le geste) ; menu disparu de l'écran : fermé aussi.
 */
export class MapToolsMenu {
  open = false;

  constructor(
    private readonly _onChange: () => void,
    /** Élément du menu à l'écran (absent : plus rien à garder ouvert). */
    private readonly _element: () => Element | null | undefined,
    private readonly _target: EventTarget = window,
  ) {}

  set(open: boolean): void {
    if (open === this.open) return;
    this.open = open;
    if (open) this._target.addEventListener("pointerdown", this.outside, CAPTURE);
    else this._target.removeEventListener("pointerdown", this.outside, CAPTURE);
    this._onChange();
  }

  readonly outside = (ev: Event): void => {
    const el = this._element();
    if (!el || !ev.composedPath().includes(el)) this.set(false);
  };
}

/** Bouton menu + boutons repliés dessous ; chaque bouton reçoit son rang (--i) pour l'animation en cascade. */
export function renderMapTools(opts: MapToolsOptions, items: TemplateResult[]) {
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key !== "Escape" || !opts.open) return;
    ev.preventDefault();
    ev.stopPropagation();
    opts.onClose();
  };
  return html`
    <div class="tools ${opts.open ? "open" : ""}" style="--n:${items.length}" @keydown=${onKey}>
      <button
        class="fab menu"
        title=${opts.label}
        aria-label=${opts.label}
        aria-expanded=${opts.open ? "true" : "false"}
        aria-controls="map-tools-items"
        @click=${opts.onToggle}
      >
        <span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>
        ${opts.active && !opts.open ? html`<span class="dot" aria-hidden="true"></span>` : nothing}
      </button>
      <div id="map-tools-items" class="tools-items" ?inert=${!opts.open}>
        ${items.map((item, i) => html`<div class="tool" style="--i:${i}">${item}</div>`)}
      </div>
    </div>
  `;
}

/** Styles du menu (à joindre aux styles de la couche « carte »). */
export const mapToolsStyles = css`
  .tools {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    /* Cadre transparent : seuls les boutons visibles prennent les appuis, la carte reçoit le reste. */
    pointer-events: none;
    --tools-ease: cubic-bezier(0.2, 0.9, 0.3, 1.2);
  }
  .fab {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: none;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary-text-color);
    background: var(--card-background-color, #fff);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
    cursor: pointer;
    transition:
      background-color 0.2s,
      color 0.2s,
      box-shadow 0.2s;
  }
  .fab:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  }
  .fab.menu {
    position: relative;
    z-index: 1;
    pointer-events: auto;
  }
  /* Trois barres qui se croisent en « × » à l'ouverture. */
  .bars {
    position: relative;
    width: 18px;
    height: 14px;
  }
  .bars i {
    position: absolute;
    left: 0;
    width: 100%;
    height: 2px;
    border-radius: 1px;
    background: currentColor;
    transition:
      transform 0.28s var(--tools-ease),
      opacity 0.2s;
  }
  .bars i:nth-child(1) {
    top: 0;
  }
  .bars i:nth-child(2) {
    top: 6px;
  }
  .bars i:nth-child(3) {
    top: 12px;
  }
  .open .bars i:nth-child(1) {
    transform: translateY(6px) rotate(45deg);
  }
  .open .bars i:nth-child(2) {
    opacity: 0;
    transform: scaleX(0.2);
  }
  .open .bars i:nth-child(3) {
    transform: translateY(-6px) rotate(-45deg);
  }
  .dot {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary-color);
    box-shadow: 0 0 0 2px var(--card-background-color, #fff);
  }
  .tools-items {
    display: flex;
    flex-direction: column;
    gap: 8px;
    visibility: hidden;
    transition: visibility 0s linear 0.3s;
  }
  .open .tools-items {
    visibility: visible;
    transition-delay: 0s;
    pointer-events: auto;
  }
  /* Chaque bouton sort de derrière le bouton menu, en cascade ; il y rentre dans l'ordre inverse. */
  .tool {
    opacity: 0;
    transform: translateY(calc((var(--i) + 1) * -48px)) scale(0.5);
    transition:
      transform 0.26s var(--tools-ease),
      opacity 0.18s;
    transition-delay: calc((var(--n) - 1 - var(--i)) * 25ms);
  }
  .open .tool {
    opacity: 1;
    transform: none;
    transition-delay: calc(var(--i) * 40ms);
  }
  @media (prefers-reduced-motion: reduce) {
    .bars i,
    .tool {
      transition: none;
    }
  }
  .fab.native.on,
  .fab.tilt.on,
  .fab.lock.on {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
`;
