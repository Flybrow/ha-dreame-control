// <dc-remote> : télécommande tactile. On maintient et on fait glisser le
// bouton central : haut/bas = avancer/reculer, gauche/droite = tourner.
// Les ordres sont répétés tant que le doigt reste posé ; arrêt au relâchement.

import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { callDreame } from "../api";
import type { HomeAssistant } from "../ha-types";

/** Vitesse maximale (mm/s) et rotation maximale (°/s) envoyées au robot. */
const MAX_VELOCITY = 300;
const MAX_ROTATION = 120;
const REPEAT_MS = 400;
const RADIUS = 70;

@customElement("dc-remote")
export class DcRemote extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property() entityId?: string;

  @state() private _knob = { x: 0, y: 0 };
  @state() private _active = false;

  private _timer?: number;
  private _origin = { x: 0, y: 0 };

  /** Écran éteint ou onglet changé pendant l'appui : on arrête le robot. */
  private _onHidden = () => {
    if (document.hidden) this._stop();
  };

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this._onHidden);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this._onHidden);
    this._stop();
  }

  private _send(velocity: number, rotation: number): void {
    if (this.hass && this.entityId) {
      callDreame(this.hass, "vacuum_remote_control_move_step", this.entityId, { velocity, rotation }).catch(() => undefined);
    }
  }

  private _command(): void {
    const { x, y } = this._knob;
    this._send(Math.round((-y / RADIUS) * MAX_VELOCITY), Math.round((-x / RADIUS) * MAX_ROTATION));
  }

  private _down(ev: PointerEvent): void {
    // Un seul doigt pilote : un deuxième appui est ignoré.
    if (this._active || !ev.isPrimary) return;
    const pad = ev.currentTarget as HTMLElement;
    pad.setPointerCapture(ev.pointerId);
    const rect = pad.getBoundingClientRect();
    this._origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    this._active = true;
    this._move(ev);
    this._command();
    this._timer = window.setInterval(() => this._command(), REPEAT_MS);
  }

  private _move(ev: PointerEvent): void {
    if (!this._active) return;
    let x = ev.clientX - this._origin.x;
    let y = ev.clientY - this._origin.y;
    const dist = Math.hypot(x, y);
    if (dist > RADIUS) {
      x = (x / dist) * RADIUS;
      y = (y / dist) * RADIUS;
    }
    this._knob = { x, y };
  }

  private _stop(): void {
    if (this._timer) window.clearInterval(this._timer);
    this._timer = undefined;
    if (this._active) this._send(0, 0);
    this._active = false;
    this._knob = { x: 0, y: 0 };
  }

  render() {
    return html`
      <div
        class="pad ${this._active ? "active" : ""}"
        @pointerdown=${this._down}
        @pointermove=${this._move}
        @pointerup=${this._stop}
        @lostpointercapture=${this._stop}
        @pointercancel=${this._stop}
      >
        <span class="arrow up">▲</span><span class="arrow down">▼</span>
        <span class="arrow left">◀</span><span class="arrow right">▶</span>
        <div class="knob" style="transform:translate(${this._knob.x}px, ${this._knob.y}px)"></div>
      </div>
    `;
  }

  static styles = css`
    :host {
      display: flex;
      justify-content: center;
      padding: 8px 0;
    }
    .pad {
      position: relative;
      width: ${RADIUS * 2 + 40}px;
      height: ${RADIUS * 2 + 40}px;
      border-radius: 50%;
      background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
      touch-action: none;
      user-select: none;
      cursor: grab;
    }
    .pad.active {
      cursor: grabbing;
    }
    .knob {
      position: absolute;
      left: calc(50% - 28px);
      top: calc(50% - 28px);
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--primary-color);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    }
    .pad:not(.active) .knob {
      transition: transform 0.15s;
    }
    .arrow {
      position: absolute;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    .up {
      top: 8px;
      left: calc(50% - 6px);
    }
    .down {
      bottom: 8px;
      left: calc(50% - 6px);
    }
    .left {
      left: 10px;
      top: calc(50% - 9px);
    }
    .right {
      right: 10px;
      top: calc(50% - 9px);
    }
  `;
}
