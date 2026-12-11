// <dc-agenda-card> : prochain nettoyage programmé (Home Assistant et robot) et dernier nettoyage.

import { LitElement, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { type DeviceInfo, vacuumOf } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiCalendarClock, mdiChevronRight, mdiHistoryTab } from "../icons";
import { listRobotAutomations, mapOfConfig, nextFromConfig, nextOccurrence, SCHEDULES_CHANGED, usesMap } from "./automations";
import { formatDateTime } from "./format";
import { historyEntries } from "./history-data";
import { nextRobotRun, robotTasks } from "./robot-schedules";
import { cardStyles, openSection } from "./overview-shared";

/** Rafraîchissement de la prochaine programmation (ms). */
const NEXT_REFRESH = 5 * 60 * 1000;

/** Fuseau reconnu par le navigateur, sinon undefined (valeur du robot inattendue). */
const knownZone = (zone: unknown): string | undefined => {
  if (typeof zone !== "string" || !zone) return undefined;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return zone;
  } catch {
    return undefined;
  }
};

// --- Agenda --------------------------------------------------------------------

@customElement("dc-agenda-card")
export class DcAgendaCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  /** Prochaine programmation Home Assistant (lue par le serveur). */
  @state() private _next?: { date: Date; name: string };
  /** Prochaine programmation du robot, recalculée quand son attribut change ou chaque minute. */
  private _robotNext?: { date: Date; name: string };
  private _robotFor?: HassEntity;
  private _robotAt = 0;
  private _nextFor?: string;
  private _nextAt = 0;
  private _nextSeq = 0;

  /** Programmation enregistrée ou supprimée : relue tout de suite (pas d'attente du cache). */
  private _invalidate = () => {
    this._nextAt = 0;
    this.requestUpdate();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener(SCHEDULES_CHANGED, this._invalidate);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener(SCHEDULES_CHANGED, this._invalidate);
  }

  protected willUpdate(): void {
    this._updateRobotNext();
    const id = this.device?.entry_id;
    if (!this.hass || !this.device || (id === this._nextFor && Date.now() - this._nextAt < NEXT_REFRESH)) return;
    this._nextFor = id;
    this._nextAt = Date.now();
    const seq = ++this._nextSeq;
    listRobotAutomations(this.hass, this.device)
      .then((items) => {
        // Autre robot, ou relecture plus récente déjà partie : réponse ignorée.
        if (this.device?.entry_id !== id || seq !== this._nextSeq) return;
        // Pièces ou zones d'un autre étage : la programmation ne partira pas (condition de carte).
        const floor = vacuumOf(this.hass, this.device)?.attributes.selected_map_id;
        const onFloor = (s: NonNullable<(typeof items)[number]["simple"]>) =>
          !usesMap(s) || s.mapId == null || floor == null || s.mapId === Number(floor);
        const zone = this.hass?.config?.time_zone;
        // Simple : son modèle ; personnalisée (modifiée dans HA) : ses déclencheurs à heure fixe.
        const next = (a: (typeof items)[number]): Date | undefined => {
          if (a.simple) return onFloor(a.simple) ? nextOccurrence(a.simple, new Date(), zone) : undefined;
          // Non-administrateur : vue réduite envoyée par le serveur.
          const config = a.config ?? a.agenda;
          if (!config) return undefined;
          const map = mapOfConfig(config);
          return map == null || floor == null || map === Number(floor) ? nextFromConfig(config, new Date(), zone) : undefined;
        };
        this._next = items
          .filter((a) => a.enabled)
          .map((a) => ({ date: next(a), name: a.name }))
          .filter((x): x is { date: Date; name: string } => !!x.date)
          .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
      })
      .catch(() => {
        if (seq === this._nextSeq) this._next = undefined;
      });
  }

  /** Programmations enregistrées dans le robot : elles partent aussi sans Home Assistant. */
  private _updateRobotNext(): void {
    const vacuum = vacuumOf(this.hass, this.device);
    if (vacuum === this._robotFor && Date.now() - this._robotAt < 60_000 && (!this._robotNext || this._robotNext.date.getTime() > Date.now())) return;
    this._robotFor = vacuum;
    this._robotAt = Date.now();
    const floor = Number(vacuum?.attributes.selected_map_id) || undefined;
    // Fuseau du robot (il compte l'heure) ; non reconnu, celui de Home Assistant.
    const timeZone = knownZone(vacuum?.attributes.timezone) ?? this.hass?.config?.time_zone;
    const name = localize(this.hass, "edit_robot_schedule");
    this._robotNext = (robotTasks(vacuum) ?? [])
      .map((task) => ({ date: nextRobotRun(task, floor, new Date(), timeZone), name }))
      .filter((x): x is { date: Date; name: string } => !!x.date)
      .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
  }

  render() {
    const t = (k: StringKey) => localize(this.hass, k);
    const last = historyEntries(this.hass, this.device)[0];
    const next = [this._next, this._robotNext].filter((x) => !!x).sort((a, b) => a!.date.getTime() - b!.date.getTime())[0];
    return html`
      <h3>${t("agenda")}</h3>
      <button class="row" @click=${() => openSection(this, "schedules")}>
        ${icon(mdiCalendarClock)}
        <div class="grow">
          <div class="label">${t("next_clean")}</div>
          <div class="value">
            ${next
              ? `${formatDateTime(this.hass, next.date, { weekday: "long", hour: "2-digit", minute: "2-digit" })} · ${next.name}`
              : t("none")}
          </div>
        </div>
        ${icon(mdiChevronRight)}
      </button>
      <button class="row" @click=${() => openSection(this, "history")}>
        ${icon(mdiHistoryTab)}
        <div class="grow">
          <div class="label">${t("last_clean")}</div>
          <div class="value">
            ${last
              ? `${formatDateTime(this.hass, last.timestamp, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${last.area} · ${last.duration}`
              : t("none")}
          </div>
        </div>
        ${icon(mdiChevronRight)}
      </button>
    `;
  }

  static styles = cardStyles;
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-agenda-card": DcAgendaCard;
  }
}
