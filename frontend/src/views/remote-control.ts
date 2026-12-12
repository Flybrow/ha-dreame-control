// <dc-remote> : télécommande tactile. On maintient et on fait glisser le
// bouton central : haut/bas = avancer/reculer, gauche/droite = tourner.
// Les ordres sont répétés tant que le doigt reste posé ; arrêt au relâchement.
// Ordres envoyés l'un après l'autre (l'arrêt ne double jamais un mouvement en
// cours) ; au premier échec, la télécommande s'arrête et le signale.
// Au clavier : flèches maintenues, arrêt au relâchement.

import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { callDreame, errorText } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize } from "../i18n";

/** Vitesse maximale (mm/s) et rotation maximale (°/s) envoyées au robot. */
const MAX_VELOCITY = 300;
const MAX_ROTATION = 120;
const REPEAT_MS = 400;
const RADIUS = 70;

const ARROWS: Record<string, { x: number; y: number }> = {
  ArrowUp: { x: 0, y: -RADIUS },
  ArrowDown: { x: 0, y: RADIUS },
  ArrowLeft: { x: -RADIUS, y: 0 },
  ArrowRight: { x: RADIUS, y: 0 },
};
/** Touches W A S D par leur position (Z Q S D sur un clavier AZERTY). */
const LETTERS: Record<string, { x: number; y: number }> = {
  KeyW: ARROWS.ArrowUp,
  KeyS: ARROWS.ArrowDown,
  KeyA: ARROWS.ArrowLeft,
  KeyD: ARROWS.ArrowRight,
};

/** Direction d'une touche du clavier (flèches, ou W A S D / Z Q S D). */
export const keyDirection = (ev: Pick<KeyboardEvent, "key" | "code">) => ARROWS[ev.key] ?? LETTERS[ev.code];

/** Touche qui démarre le pilotage : pas pendant un raccourci (Ctrl, Alt…). Le relâchement, lui, arrête toujours. */
export const remoteDirection = (ev: Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "altKey" | "metaKey">) =>
  ev.ctrlKey || ev.altKey || ev.metaKey ? undefined : keyDirection(ev);

@customElement("dc-remote")
export class DcRemote extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property() entityId?: string;

  @state() private _knob = { x: 0, y: 0 };
  @state() private _active = false;
  @state() private _error?: string;

  private _timer?: number;
  /** File des ordres : chacun part quand le précédent a répondu. */
  private _queue: Promise<unknown> = Promise.resolve();
  /** Un mouvement attend déjà son tour : inutile d'en empiler un autre. */
  private _pending = false;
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

  private _send(velocity: number, rotation: number, stop = false): void {
    const hass = this.hass;
    const entityId = this.entityId;
    if (!hass || !entityId) return;
    if (!stop) {
      if (this._pending) return;
      this._pending = true;
    }
    this._queue = this._queue
      .then(async () => {
        if (!stop) this._pending = false;
        // Relâché entre-temps : ce mouvement n'a plus lieu d'être.
        if (!stop && !this._active) return;
        await callDreame(hass, "vacuum_remote_control_move_step", entityId, { velocity, rotation });
      })
      .catch((err) => {
        if (!stop) this._pending = false;
        this._error = localize(hass, "remote_failed", { error: errorText(err, hass) });
        if (this._active) this._stop();
      });
  }

  private _command(): void {
    const { x, y } = this._knob;
    this._send(Math.round((-y / RADIUS) * MAX_VELOCITY), Math.round((-x / RADIUS) * MAX_ROTATION));
  }

  private _start(): void {
    this._error = undefined;
    this._active = true;
    this._command();
    this._timer = window.setInterval(() => this._command(), REPEAT_MS);
  }

  private _keyDown(ev: KeyboardEvent): void {
    const dir = remoteDirection(ev);
    if (!dir) return;
    ev.preventDefault();
    this._knob = dir;
    if (!this._active) this._start();
  }

  private _keyUp(ev: KeyboardEvent): void {
    if (keyDirection(ev)) this._stop();
  }

  private _down(ev: PointerEvent): void {
    // Un seul doigt pilote : un deuxième appui est ignoré.
    if (this._active || !ev.isPrimary) return;
    const pad = ev.currentTarget as HTMLElement;
    pad.setPointerCapture(ev.pointerId);
    const rect = pad.getBoundingClientRect();
    this._origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    // Position du doigt dès le contact : le premier ordre (et les suivants, doigt immobile)
    // part dans cette direction, pas à l'arrêt.
    this._place(ev);
    this._start();
  }

  private _move(ev: PointerEvent): void {
    if (this._active) this._place(ev);
  }

  /** Bouton central sous le doigt, dans la limite du cercle. */
  private _place(ev: PointerEvent): void {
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
    if (this._active) this._send(0, 0, true);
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
        @keydown=${this._keyDown}
        @keyup=${this._keyUp}
        @blur=${this._stop}
        tabindex="0"
        role="application"
        aria-label=${localize(this.hass, "remote_label")}
      >
        <span class="arrow up">▲</span><span class="arrow down">▼</span>
        <span class="arrow left">◀</span><span class="arrow right">▶</span>
        <div class="knob" style="transform:translate(${this._knob.x}px, ${this._knob.y}px)"></div>
      </div>
      ${this._error ? html`<div class="error" role="alert">${this._error}</div>` : ""}
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
    }
    .pad:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .error {
      color: var(--error-color);
      font-size: 13px;
      text-align: center;
    }
    .pad {
      position: relative;
      width: ${RADIUS * 2 + 40}px;
      height: ${RADIUS * 2 + 40}px;
      border-radius: 50%;
      background: rgba(127, 127, 127, 0.08);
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
