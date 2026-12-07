// <dc-robot-ring> : robot vu de dessus (dessin original) entouré d'un anneau de
// batterie ; l'anneau tourne pendant le nettoyage et pulse pendant la charge.

import { LitElement, css, html, svg } from "lit";
import { customElement, property } from "lit/decorators.js";

const R = 46;
const CIRC = 2 * Math.PI * R;

@customElement("dc-robot-ring")
export class DcRobotRing extends LitElement {
  @property({ type: Number }) battery = 0;
  /** cleaning | charging | error | idle */
  @property({ reflect: true }) activity = "idle";

  render() {
    const level = Math.max(0, Math.min(100, this.battery));
    const color = level > 50 ? "var(--success-color, #43a047)" : level > 20 ? "var(--warning-color, #ffa600)" : "var(--error-color, #db4437)";
    return html`<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="track" cx="50" cy="50" r=${R} />
      <circle
        class="level"
        cx="50"
        cy="50"
        r=${R}
        stroke=${color}
        stroke-dasharray="${(CIRC * level) / 100} ${CIRC}"
        transform="rotate(-90 50 50)"
      />
      <circle class="spin" cx="50" cy="50" r=${R - 6} />
      ${svg`
        <g class="robot">
          <circle cx="50" cy="50" r="30" class="body" />
          <path d="M 28 40 A 24 24 0 0 1 72 40" class="bumper" />
          <circle cx="50" cy="44" r="8" class="lidar" />
          <circle cx="50" cy="44" r="3.5" class="lidar-dot" />
          <rect x="44" y="62" width="12" height="5" rx="2.5" class="button" />
        </g>`}
    </svg>`;
  }

  static styles = css`
    :host {
      display: block;
      width: 84px;
      height: 84px;
      flex-shrink: 0;
    }
    svg {
      width: 100%;
      height: 100%;
    }
    circle {
      fill: none;
    }
    .track {
      stroke: rgba(127, 127, 127, 0.12);
      stroke: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
      stroke-width: 5;
    }
    .level {
      stroke-width: 5;
      stroke-linecap: round;
      transition: stroke-dasharray 0.6s;
    }
    .spin {
      stroke: var(--primary-color);
      stroke-width: 2;
      stroke-dasharray: 10 14;
      opacity: 0;
      transform-origin: 50px 50px;
    }
    :host([activity="cleaning"]) .spin {
      opacity: 0.8;
      animation: spin 4s linear infinite;
    }
    :host([activity="charging"]) .level {
      animation: pulse 2s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      :host([activity="cleaning"]) .spin,
      :host([activity="charging"]) .level {
        animation: none;
      }
    }
    .body {
      fill: var(--card-background-color, #fff);
      stroke: rgba(127, 127, 127, 0.35);
      stroke: color-mix(in srgb, var(--primary-text-color) 35%, transparent);
      stroke-width: 2;
    }
    :host([activity="error"]) .body {
      stroke: var(--error-color, #db4437);
    }
    .bumper {
      fill: none;
      stroke: rgba(127, 127, 127, 0.45);
      stroke: color-mix(in srgb, var(--primary-text-color) 45%, transparent);
      stroke-width: 3;
      stroke-linecap: round;
    }
    .lidar {
      fill: rgba(127, 127, 127, 0.12);
      fill: color-mix(in srgb, var(--primary-text-color) 12%, var(--card-background-color, #fff));
      stroke: rgba(127, 127, 127, 0.35);
      stroke: color-mix(in srgb, var(--primary-text-color) 35%, transparent);
      stroke-width: 1.5;
    }
    .lidar-dot {
      fill: var(--primary-color);
    }
    .button {
      fill: rgba(127, 127, 127, 0.3);
      fill: color-mix(in srgb, var(--primary-text-color) 30%, transparent);
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes pulse {
      50% {
        opacity: 0.45;
      }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-robot-ring": DcRobotRing;
  }
}
