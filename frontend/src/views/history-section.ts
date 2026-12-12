// <dc-history-section> : derniers nettoyages, par jour, avec le bilan des 7 derniers
// jours ; les départs annulés tout de suite sont repliés. Un nettoyage choisi s'affiche
// sur la carte principale (avec son trajet) jusqu'au retour au direct.

import { css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { errorText, fetchHistoryMap, roomNamesFor } from "../api";
import type { StringKey } from "../i18n";
import { MapModel } from "../map/model";
import { dayKey, formatDateTime, formatMinutes, previousDay } from "./format";
import { groupByDay, historyEntries, isCancelled, recentSummary, translatedStatus, type HistoryEntry } from "./history-data";
import { CALL_AFTER, CALL_BEFORE, historyDetails, type Actor, type CleaningDetails, type DetailsOptions, type LogEvent } from "./history-details";
import { isAdmin, vacuumEntityOf } from "../api";
import { DEFAULT_MAP_STATE, SectionBase, type MapState } from "./section";
import { sectionStyles } from "./styles";
import { onActivateKey, renderError } from "./widgets";

type Entry = HistoryEntry;

/** Attente avant de relire le journal après un changement d'état du robot (écriture différée de l'enregistreur). */
const RELOAD_DELAY = 10_000;
/** `logbook/get_action_calls` répond (HA récent) ; faux après un « unknown_command ». */
let actionCallsAvailable = true;

/** Motifs des pièces non atteintes (ObstacleReason de l'intégration). */
const BLOCK_REASONS: Record<string, StringKey> = {
  blocked_by_virtual_wall: "block_virtual_wall",
  blocked_by_door: "block_door",
  blocked_by_threshold: "block_threshold",
  blocked_by_obstacle: "block_obstacle",
  blocked_by_carpet: "block_carpet",
  blocked_by_detected_carpet: "block_carpet",
  blocked_by_hidden_obstacle: "block_obstacle",
  blocked_by_dynamic_obstacle: "block_obstacle",
  passage_too_low: "block_low_passage",
  step_too_low: "block_step",
  failed_to_cross_threshold: "block_threshold",
};

/** Modes de nettoyage autres que celui par défaut (CleanupMethod de l'intégration). */
const METHODS: Record<string, StringKey> = {
  customized_cleaning: "method_customized",
  cleangenius: "method_cleangenius",
  water_stain_cleaning: "method_water_stain",
};

const STATUS_KEYS: Record<string, StringKey> = {
  cleaning: "hist_cleaning",
  room_cleaning: "hist_room_cleaning",
  zone_cleaning: "hist_zone_cleaning",
  spot_cleaning: "hist_spot_cleaning",
  fast_mapping: "hist_fast_mapping",
  cruising: "hist_cruising",
  cruising_path: "hist_cruising",
  cruising_point: "hist_cruising",
  shortcut: "hist_shortcut",
  summon_clean: "hist_summon_clean",
};

@customElement("dc-history-section")
export class DcHistorySection extends SectionBase {
  /** Nettoyage affiché, repéré par sa date (sa position change à chaque nouveau nettoyage). */
  @state() private _selected?: number;
  @state() private _override?: MapState["override"];
  /** Nettoyage dont `_override` est la carte (un autre peut être en cours de chargement). */
  private _overrideFor?: number;
  @state() private _error?: string;
  @state() private _loading = false;
  @state() private _showCancelled = false;
  /** Journal de bord de HA sur la période de l'historique (qui a lancé, arrêté ; erreurs). */
  @state() private _events?: LogEvent[];
  /** Actions appelées sur le robot autour des changements d'état sans contexte (administrateurs). */
  @state() private _calls?: LogEvent[];
  /** Lecture en cours ou faite pour : nettoyage le plus récent et état du robot. */
  private _eventsKey?: string;
  private _eventsNewest?: number;
  private _reloadTimer?: ReturnType<typeof setTimeout>;
  private _details: { entries?: Entry[]; events?: LogEvent[]; calls?: LogEvent[]; list: CleaningDetails[] } = { list: [] };
  private _entriesCache?: { source: unknown; list: Entry[] };
  private _people?: { states: unknown; byUser: Map<string, string> };
  /** Actions déjà lues par fenêtre (le passé ne change pas) : pas relues à chaque relecture. */
  private _callsCache = new Map<string, LogEvent[]>();

  protected willUpdate(): void {
    const entries = this._entries;
    const newest = entries[0]?.timestamp;
    const vacuum = this.device && vacuumEntityOf(this.device);
    if (newest === undefined || !this.hass || !vacuum) return;
    const key = `${this.device!.entry_id}|${newest}|${this.hass.states[vacuum]?.state}`;
    if (key === this._eventsKey) return;
    const sameDevice = !!this._eventsKey?.startsWith(`${this.device!.entry_id}|`);
    const newEntry = this._eventsNewest !== newest;
    this._eventsKey = key;
    this._eventsNewest = newest;
    clearTimeout(this._reloadTimer);
    if (!sameDevice) this._callsCache.clear();
    // Ouverture, autre robot ou nouveau nettoyage : lu tout de suite.
    if (!sameDevice || newEntry) void this._loadEvents(entries, key);
    // Nouveau nettoyage ou changement d'état du robot (retour à la base, erreur…) : l'enregistreur
    // de HA écrit en différé, une relecture attend qu'il ait écrit les derniers changements.
    if (sameDevice) this._reloadTimer = setTimeout(() => void this._loadEvents(this._entries, key), RELOAD_DELAY);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._reloadTimer);
    // Revenu sur l'onglet : relu.
    this._eventsKey = undefined;
  }

  /** Lecture seule du journal (tout utilisateur connecté) ; échec : pas de détails, sans message. */
  private async _loadEvents(entries: Entry[], key: string): Promise<void> {
    const vacuum = this.device && vacuumEntityOf(this.device);
    if (!this.hass || !vacuum || !entries.length) return;
    const error = this.device?.entities.sensor?.error;
    const oldest = entries[entries.length - 1].timestamp;
    let events: LogEvent[];
    try {
      const res = await this.hass.callWS<LogEvent[]>({
        type: "logbook/get_events",
        start_time: new Date((oldest - 300) * 1000).toISOString(),
        end_time: new Date().toISOString(),
        entity_ids: error ? [vacuum, error] : [vacuum],
      });
      events = Array.isArray(res) ? res : [];
    } catch {
      events = [];
    }
    if (this._eventsKey !== key) return;
    const calls = await this._loadCalls(entries, events);
    if (this._eventsKey !== key) return;
    this._events = events;
    this._calls = calls;
  }

  /**
   * Départs et arrêts signalés sans contexte (le robot répond après coup) : l'action appelée
   * juste avant, lue seulement autour de ces instants (le journal des actions de toute la
   * maison serait lourd). Réservé aux administrateurs par HA (les actions peuvent contenir
   * des secrets), et absent des versions de HA antérieures : l'origine reste alors inconnue.
   */
  private async _loadCalls(entries: Entry[], events: LogEvent[]): Promise<LogEvent[] | undefined> {
    if (!this.hass || !isAdmin(this.hass) || !actionCallsAvailable) return undefined;
    const times = historyDetails(entries, events, this._options()).flatMap((d) => d.unresolved).sort((a, b) => a - b);
    const windows: Array<[number, number]> = [];
    for (const t of times) {
      const last = windows[windows.length - 1];
      if (last && t - CALL_BEFORE <= last[1]) last[1] = t + CALL_AFTER;
      else windows.push([t - CALL_BEFORE, t + CALL_AFTER]);
    }
    if (!windows.length) return [];
    const iso = (t: number) => new Date(t * 1000).toISOString();
    const keyOf = ([from, to]: [number, number]) => `${from}|${to}`;
    const missing = windows.filter((w) => !this._callsCache.has(keyOf(w)));
    const parts = await Promise.allSettled(
      missing.map(([from, to]) => this.hass!.callWS<LogEvent[]>({ type: "logbook/get_action_calls", start_time: iso(from), end_time: iso(to) })),
    );
    if (parts.some((p) => p.status === "rejected" && (p.reason as { code?: string })?.code === "unknown_command")) {
      actionCallsAvailable = false;
      return undefined;
    }
    parts.forEach((p, i) => {
      // Fenêtre trop récente (l'enregistreur écrit en différé) : relue la prochaine fois.
      if (p.status === "fulfilled" && missing[i][1] * 1000 < Date.now() - RELOAD_DELAY) this._callsCache.set(keyOf(missing[i]), Array.isArray(p.value) ? p.value : []);
    });
    // Une fenêtre en échec : ses instants restent sans origine (pas attribués au robot).
    if (parts.some((p) => p.status === "rejected")) return undefined;
    return windows.flatMap((w) => {
      const j = missing.indexOf(w);
      const part = j >= 0 ? parts[j] : undefined;
      return this._callsCache.get(keyOf(w)) ?? (part?.status === "fulfilled" && Array.isArray(part.value) ? part.value : []);
    });
  }

  private _options(): DetailsOptions {
    const vacuum = (this.device && vacuumEntityOf(this.device)) ?? "";
    return {
      vacuumId: vacuum,
      errorId: this.device?.entities.sensor?.error,
      calls: this._calls,
      others: new Set(Object.keys(this.hass?.states ?? {}).filter((id) => id.startsWith("vacuum.") && id !== vacuum)),
      deviceIds: this.device?.device_ids,
    };
  }

  /** Recalculé seulement quand l'historique, le journal ou les actions changent (pas à chaque état de la maison). */
  private _detailsOf(entries: Entry[]): CleaningDetails[] {
    if (!this._events) return [];
    if (this._details.entries !== entries || this._details.events !== this._events || this._details.calls !== this._calls) {
      this._details = { entries, events: this._events, calls: this._calls, list: historyDetails(entries, this._events, this._options()) };
    }
    return this._details.list;
  }

  /** Nom de la personne liée à un compte (entités person), calculé une fois par état de HA. */
  private _personName(userId: string): string | undefined {
    const states = this.hass?.states;
    if (!states) return undefined;
    if (this._people?.states !== states) {
      const byUser = new Map<string, string>();
      for (const s of Object.values(states)) {
        if (s.entity_id.startsWith("person.") && typeof s.attributes.user_id === "string") byUser.set(s.attributes.user_id, String(s.attributes.friendly_name ?? s.entity_id));
      }
      this._people = { states, byUser };
    }
    return this._people.byUser.get(userId) ?? (this.hass?.user?.id === userId ? this.hass?.user?.name : undefined);
  }

  /** Personne, script, automatisation ou HA à l'origine d'un ordre ; `undefined` : hors de HA. */
  private _who(actor: Actor): string | undefined {
    const scriptName = (id: string) => this.hass?.states[`script.${id}`]?.attributes.friendly_name ?? id;
    switch (actor.kind) {
      case "user": {
        const name = this._personName(actor.userId) ?? this.t("hist_someone");
        return actor.script ? this.t("hist_user_script", { who: name, name: scriptName(actor.script) }) : name;
      }
      case "script":
        return actor.script ? this.t("hist_script", { name: scriptName(actor.script) }) : this.t("hist_a_script");
      case "automation":
        return this.t("hist_automation", { name: actor.name });
      case "ha":
        return "Home Assistant";
      default:
        return undefined;
    }
  }

  /** Titre traduit d'une erreur passée (comme le capteur d'erreur) et son explication. */
  private _errorText(name: string): { title: string; description?: string } {
    const id = this.device?.entities.sensor?.error;
    const sensor = id ? this.hass?.states[id] : undefined;
    const title = (sensor && this.hass?.formatEntityState?.(sensor, name)) || name;
    let description = sensor ? this.hass?.formatEntityAttributeValue?.(sensor, "description", name) : undefined;
    if (!description || description === name) description = undefined;
    else if (description.startsWith(title)) description = description.slice(title.length).replace(/^[\s.:]+/, "") || undefined;
    return { title, description };
  }

  private _renderDetails(e: Entry, d: CleaningDetails | undefined) {
    const parts: string[] = [];
    if (d?.started) {
      const who = this._who(d.started);
      parts.push(who ? this.t("hist_started_by", { who }) : this.t("hist_started_robot"));
    }
    if (d?.stopped) {
      const who = this._who(d.stopped);
      parts.push(who ? this.t("hist_stopped_by", { who }) : this.t("hist_stopped_robot"));
    }
    if (d?.pauses) parts.push(d.pauses === 1 ? this.t("hist_pauses_one") : this.t("hist_pauses", { count: d.pauses }));
    if (e.method) parts.unshift(METHODS[e.method] ? this.t(METHODS[e.method]) : e.method.replace(/_/g, " "));
    const open = this._selected === e.timestamp;
    const errors = (d?.errors ?? []).map((name) => this._errorText(name));
    // Noms de la carte de ce nettoyage une fois ouverte (il a pu avoir lieu sur un autre étage) ;
    // sinon ceux de la carte affichée.
    const rooms = (open && this._override?.model && this._overrideFor === e.timestamp ? this._override.model : this.model)?.rooms;
    const blocked = (e.blocked ?? []).map((b) => {
      const name = rooms?.find((r) => r.id === b.room)?.name || this.t("room_n", { n: b.room });
      const why = BLOCK_REASONS[b.reason];
      return why ? `${name} (${this.t(why)})` : name;
    });
    if (!parts.length && !errors.length && !e.reason && !blocked.length) return nothing;
    return html`${parts.length ? html`<div class="sub detail">${parts.join(" · ")}</div>` : nothing}
      ${blocked.length ? html`<div class="sub warn-text">${this.t("hist_blocked", { rooms: blocked.join(", ") })}</div>` : nothing}
      ${e.reason ? html`<div class="sub warn-text">${this.t("hist_reason", { reason: e.reason })}</div>` : nothing}
      ${errors.map(
        (err) => html`<div class="sub warn-text">${this.t("error_prefix", { error: err.title })}</div>
          ${open && err.description ? html`<div class="sub explain">${err.description}</div>` : nothing}`,
      )}`;
  }
  mapState(): MapState {
    return this._override ? { ...DEFAULT_MAP_STATE, override: this._override } : DEFAULT_MAP_STATE;
  }

  onOverrideClose(): void {
    this._selected = undefined;
    this._override = undefined;
  }

  /** Même tableau tant que l'état du capteur d'historique ne change pas. */
  private get _entries(): Entry[] {
    const id = this.device?.entities.sensor?.cleaning_history;
    const source = id ? this.hass?.states[id] : undefined;
    if (!this._entriesCache || this._entriesCache.source !== source) this._entriesCache = { source, list: historyEntries(this.hass, this.device) };
    return this._entriesCache.list;
  }

  private _status(raw: string): string {
    const key = STATUS_KEYS[raw.toLowerCase().replace(/\s+/g, "_")];
    // Statut inconnu de l'interface : libellé traduit, valeur du robot entre parenthèses.
    return key ? this.t(key) : raw ? (translatedStatus(this.hass, this.device, raw) ?? this.t("hist_other", { status: raw })) : "";
  }

  private _date(ts: number): string {
    return formatDateTime(this.hass, ts, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  private async _open(entry: Entry): Promise<void> {
    if (!this.hass || !this.device) return;
    if (this._selected === entry.timestamp) {
      this.onOverrideClose();
      return;
    }
    this._selected = entry.timestamp;
    this._loading = true;
    this._error = undefined;
    try {
      const ev = await fetchHistoryMap(this.hass, this.device.entry_id, entry.index, entry.timestamp);
      if (this._selected !== entry.timestamp) return;
      // Noms du serveur d'abord ; ceux de l'aspirateur (carte sélectionnée) en repli.
      this._override = { model: new MapModel(ev.map, roomNamesFor(ev.map, ev.names, this.vacuum)), label: `${this._status(entry.status)} · ${this._date(entry.timestamp)}` };
      this._overrideFor = entry.timestamp;
    } catch (err) {
      // Requête périmée (autre nettoyage choisi entre-temps) : la nouvelle sélection reste.
      if (this._selected !== entry.timestamp) return;
      this._error = this.t("error_prefix", { error: errorText(err, this.hass) });
      this._selected = undefined;
      // Carte d'un nettoyage ouvert avant : plus aucune ligne ne la désigne, elle n'est plus montrée.
      this._override = undefined;
      this._overrideFor = undefined;
    } finally {
      if (this._selected === entry.timestamp || this._selected === undefined) this._loading = false;
    }
  }

  /** « Aujourd'hui », « Hier », sinon le jour en toutes lettres. */
  private _dayLabel(ts: number, now: number): string {
    const key = dayKey(this.hass, ts);
    const today = dayKey(this.hass, now);
    if (key === today) return this.t("today");
    if (key === previousDay(today)) return this.t("yesterday");
    const text = formatDateTime(this.hass, ts, { weekday: "long", day: "numeric", month: "long" });
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  private _renderSummary(entries: Entry[], now: number) {
    const s = recentSummary(entries, now);
    if (!s.count) return nothing;
    return html`<div class="summary" role="group" aria-label=${this.t("hist_week")}>
      <div class="row-label">${this.t("hist_week")}</div>
      <div class="stats">
        <span class="stat"><strong>${s.count}</strong> ${this.t(s.count === 1 ? "hist_count_one" : "hist_count")}</span>
        <span class="stat"><strong>${formatMinutes(s.minutes)}</strong></span>
        <span class="stat"><strong>${s.area} m²</strong></span>
      </div>
    </div>`;
  }

  render() {
    const entries = this._entries;
    if (!entries.length) return html`<div class="hint center">${this.t("history_none")}</div>`;
    const now = Date.now() / 1000;
    const cancelled = entries.filter(isCancelled).length;
    // Le nettoyage affiché sur la carte reste dans la liste même replié.
    const shown = this._showCancelled ? entries : entries.filter((e) => !isCancelled(e) || this._selected === e.timestamp);
    const groups = groupByDay(shown, (ts) => dayKey(this.hass, ts));
    const details = this._detailsOf(entries);
    const detailOf = new Map(entries.map((e, i) => [e, details[i]]));
    return html`<div class="block">
      ${this._renderSummary(entries, now)}
      <div class="hint">${this.t("history_tap")}</div>
      ${renderError(this._error)}
      ${groups.map(
        (g) => html`<div class="row-label day" role="heading" aria-level="3">${this._dayLabel(g.entries[0].timestamp, now)}</div>
          <div class="list">${g.entries.map((e) => this._renderEntry(e, detailOf.get(e)))}</div>`,
      )}
      ${cancelled
        ? html`<button class="btn outline more" aria-expanded=${this._showCancelled ? "true" : "false"} @click=${() => (this._showCancelled = !this._showCancelled)}>
            ${this._showCancelled ? this.t("hist_hide_cancelled") : this.t("hist_show_cancelled", { count: cancelled })}
          </button>`
        : nothing}
    </div>`;
  }

  private _renderEntry(e: Entry, details: CleaningDetails | undefined) {
    const cancelled = isCancelled(e);
    return html`<div
            class="item clickable ${this._selected === e.timestamp ? "active" : ""} ${cancelled ? "cancelled" : ""}"
            role="button"
            tabindex="0"
            aria-pressed=${this._selected === e.timestamp ? "true" : "false"}
            @click=${() => this._open(e)}
            @keydown=${onActivateKey(() => this._open(e))}
          >
            <div class="grow">
              <div class="title">${formatDateTime(this.hass, e.timestamp, { hour: "2-digit", minute: "2-digit" })}</div>
              <div class="sub">${this._status(e.status)} · ${cancelled ? this.t("hist_cancelled") : `${e.duration} · ${e.area}`}</div>
              ${this._renderDetails(e, details)}
            </div>
            ${this._selected === e.timestamp && this._loading
              ? html`<span class="hint">…</span>`
              : e.completed === undefined || cancelled
                ? nothing
                : html`<span class="badge ${e.completed ? "" : "warn"}">${e.completed ? this.t("completed") : this.t("interrupted")}</span>`}
          </div>`;
  }

  static styles = [
    sectionStyles,
    css`
      .stats {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .stat {
        padding: 6px 12px;
        border-radius: 12px;
        background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
        color: var(--secondary-text-color);
        font-size: 13px;
      }
      .stat strong {
        color: var(--primary-text-color);
        font-weight: 600;
      }
      /* Orange de HA assombri (clair) ou éclairci (sombre) par la couleur du texte : lisible sur les deux. */
      .item .sub.warn-text {
        color: var(--warning-color, #ffa600);
        color: color-mix(in srgb, var(--warning-color, #ffa600) 55%, var(--primary-text-color, #212121));
      }
      .explain {
        margin-top: 2px;
        font-size: 12px;
      }
      .item.cancelled {
        opacity: 0.65;
      }
      .row-label.day {
        margin-top: 4px;
      }
      .more {
        align-self: center;
      }
    `,
  ];
}
