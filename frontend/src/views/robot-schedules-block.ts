// <dc-robot-schedules> : programmations enregistrées dans le robot (comme l'appli Dreame),
// sous celles de Home Assistant dans l'onglet Planning. Heure, jours (ou une seule fois),
// nettoyage complet ou pièces, aspiration et eau : ce que le robot sait faire seul.
//
// La section Planning lui confie la carte (pièces touchées) pendant l'édition.

import { css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { errorText, isAdmin } from "../api";
import { icon, mdiDelete, mdiFan, mdiPencil, mdiPlus, mdiWater } from "../icons";
import type { MapTapDetail } from "../map/map-view";
import {
  deleteRobotTask,
  newRobotTask,
  PENDING_MS,
  robotTasks,
  withPending,
  type Pending,
  saveRobotTask,
  toggleRobotTask,
  suctionCode,
  SUCTION_CODES,
  WATER_CODES,
  waterCode,
  type RobotTask,
} from "./robot-schedules";
import { DEFAULT_MAP_STATE, EMPTY_SELECTION, SectionBase, type MapState } from "./section";
import { sectionStyles } from "./styles";
import { entityLabel, isUsable } from "./entity-controls";
import { renderChoice, renderFoldHeader, renderRoomButtons, renderSwitch } from "./widgets";

type Mode = "all" | "rooms";

@customElement("dc-robot-schedules")
export class DcRobotSchedules extends SectionBase {
  @state() private _draft?: RobotTask;
  @state() private _mode: Mode = "all";
  @state() private _rooms: ReadonlySet<number> = EMPTY_SELECTION;
  @state() private _busy = false;
  @state() private _message?: { text: string; error?: boolean };
  private _changed = false;
  /** Effets attendus des dernières actions, le temps que le robot les reflète. */
  private _pending = new Map<number, Pending>();
  private _timer?: number;
  /** Liste dépliée (repliée à chaque ouverture de l'onglet). */
  @state() private _listOpen = false;

  connectedCallback(): void {
    super.connectedCallback();
    this._listOpen = false;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this._timer);
  }

  private _expect(id: number, task: RobotTask | null): void {
    this._pending.set(id, { task, until: Date.now() + PENDING_MS });
    this.requestUpdate();
    // Fin du délai (le dernier attendu) : nouveau rendu, l'attribut refait foi.
    window.clearTimeout(this._timer);
    this._timer = window.setTimeout(() => this.requestUpdate(), PENDING_MS + 50);
  }

  private _tasks(): RobotTask[] | undefined {
    const tasks = robotTasks(this.vacuum);
    return tasks && withPending(tasks, this._pending, Date.now());
  }
  /** Étage (carte enregistrée) auquel appartiennent les pièces choisies. */
  private _roomsFloor?: number;

  /**
   * Pièces choisies, seulement si elles sont de l'étage affiché : ailleurs, les mêmes numéros
   * désignent d'autres pièces. Gardées pour le retour sur leur étage.
   */
  private _selection(): ReadonlySet<number> {
    return this._roomsFloor !== undefined && this._roomsFloor === this.model?.floorId ? this._rooms : EMPTY_SELECTION;
  }

  get editing(): boolean {
    return !!this._draft;
  }

  isDirty(): boolean {
    return !!this._draft && this._changed;
  }

  /** Pièces d'une autre carte que celle affichée : non modifiables ici (numéros d'une autre carte). */
  private _locked(task?: RobotTask): boolean {
    return !!task?.rooms.length && !!this.model && task.mapId !== this.model.floorId;
  }

  mapState(): MapState {
    if (!this._draft || this._mode !== "rooms" || this._locked(this._draft)) return DEFAULT_MAP_STATE;
    return { shapes: [], selected: this._selection(), hideRestrictions: false };
  }

  onMapTap(detail: MapTapDetail): void {
    if (!this._draft || this._mode !== "rooms" || !detail.room || this._locked(this._draft)) return;
    // Pièces choisies sur un autre étage : nouvelle sélection sur celui-ci.
    const next = new Set(this._selection());
    next.has(detail.room) ? next.delete(detail.room) : next.add(detail.room);
    this._rooms = next;
    this._roomsFloor = this.model?.floorId;
    this._changed = true;
  }

  private _notify(): void {
    this.dispatchEvent(new CustomEvent("robot-editing", { detail: { editing: this.editing } }));
  }

  private _edit(task?: RobotTask): void {
    this._message = undefined;
    this._draft = task
      ? { ...task, days: [...task.days], rooms: [...task.rooms] }
      : newRobotTask(suctionCode(this.entity("select", "suction_level")?.state), waterCode(this.entity("select", "water_volume")?.state ?? this.vacuum?.attributes.water_volume));
    this._mode = this._draft.rooms.length ? "rooms" : "all";
    this._rooms = new Set(this._draft.rooms);
    this._roomsFloor = this._draft.rooms.length ? this._draft.mapId : this.model?.floorId;
    this._changed = false;
    this._notify();
  }

  private _close(): void {
    this._draft = undefined;
    this._rooms = EMPTY_SELECTION;
    this._changed = false;
    this._notify();
  }

  private _patch(patch: Partial<RobotTask>): void {
    if (!this._draft) return;
    this._draft = { ...this._draft, ...patch };
    this._changed = true;
  }

  private async _act(action: () => Promise<unknown>, success?: string): Promise<boolean> {
    this._busy = true;
    this._message = undefined;
    try {
      await action();
      if (success) this._message = { text: success };
      return true;
    } catch (err) {
      this._message = { text: this.t("error_prefix", { error: errorText(err, this.hass) }), error: true };
      return false;
    } finally {
      this._busy = false;
    }
  }

  private async _save(): Promise<void> {
    const d = this._draft;
    if (!d || !this.hass || !this.device) return;
    const locked = this._locked(d);
    const task: RobotTask = {
      ...d,
      rooms: locked ? d.rooms : this._mode === "rooms" ? [...this._selection()] : [],
      mapId: locked ? d.mapId : this._mode === "rooms" ? (this.model?.floorId ?? d.mapId) : 0,
    };
    let id: number | undefined;
    const ok = await this._act(async () => {
      id = (await saveRobotTask(this.hass!, this.device!, task))?.id;
    }, this.t("robot_schedule_saved"));
    if (!ok) return;
    if (id) this._expect(id, { ...task, id, invalid: false });
    this._close();
  }

  private async _toggle(task: RobotTask): Promise<void> {
    if (task.id && (await this._act(() => toggleRobotTask(this.hass!, this.device!, task.id!, !task.enabled)))) {
      this._expect(task.id, { ...task, enabled: !task.enabled });
    }
  }

  private async _delete(task: RobotTask): Promise<void> {
    if (!task.id || !confirm(this.t("delete_schedule_confirm"))) return;
    if (await this._act(() => deleteRobotTask(this.hass!, this.device!, task.id!), this.t("robot_schedule_deleted"))) {
      this._expect(task.id, null);
      this._close();
    }
  }

  // --- Rendu --------------------------------------------------------------

  private _dayNames(): string[] {
    const lang = this.hass?.locale?.language ?? this.hass?.language;
    // 2024-01-01 est un lundi.
    return [0, 1, 2, 3, 4, 5, 6].map((d) => new Date(2024, 0, 1 + d).toLocaleDateString(lang, { weekday: "short" }));
  }

  private _suctionLabel(code: number): string {
    const key = SUCTION_CODES[code];
    const sel = this.entity("select", "suction_level");
    return key ? (sel ? this.format(sel, key) : key) : `#${code}`;
  }

  /**
   * Réglage de l'eau du robot. Indisponible (réservoir retiré, comme souvent sur un D10 Plus) :
   * proposé quand même, le robot garde ce réglage dans ses programmations (codes 1 à 3).
   */
  private _waterSelect() {
    const sel = this.entity("select", "water_volume");
    const options: unknown[] = Array.isArray(sel?.attributes.options) ? sel!.attributes.options : [];
    if (!sel || sel.attributes.restored) return undefined;
    return WATER_CODES.every((w) => options.includes(w)) || !isUsable(sel) ? sel : undefined;
  }

  private _summary(t: RobotTask): string {
    const names = this._dayNames();
    const days = t.once ? this.t("once") : t.days.length === 7 ? this.t("every_day") : t.days.map((d) => names[d]).join(", ");
    const otherMap = this._locked(t);
    const what = t.rooms.length
      ? t.rooms.map((id) => (otherMap ? undefined : this.model?.rooms.find((r) => r.id === id)?.name) ?? `#${id}`).join(", ")
      : this.t("mode_all");
    return [
      days,
      what,
      this._suctionLabel(t.suction),
      otherMap ? this.t("robot_schedule_other_map") : "",
      t.invalid ? this.t("robot_schedule_invalid") : "",
      !t.enabled && !isAdmin(this.hass) ? this.t("robot_schedule_off") : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }

  private _renderList(tasks: RobotTask[]) {
    const admin = isAdmin(this.hass);
    const open = this._listOpen;
    return html`
      ${renderFoldHeader(this.t("robot_schedules"), tasks.length, this.t("robot_schedules_desc"), open, "dc-robot-schedules-list", () => (this._listOpen = !open))}
      <div id="dc-robot-schedules-list" class="fold-body" ?hidden=${!open}>${open ? this._renderTasks(tasks, admin) : nothing}</div>
    `;
  }

  private _renderTasks(tasks: RobotTask[], admin: boolean) {
    return html`
      ${tasks.length
        ? html`<div class="list">
            ${tasks.map(
              (t) => html`<div class="item">
                ${admin ? renderSwitch(t.enabled, () => !this._busy && this._toggle(t), `${t.time} · ${this._summary(t)}`) : nothing}
                <div class="grow">
                  <div class="title">${t.time}</div>
                  <div class="sub">${this._summary(t)}</div>
                </div>
                ${admin
                  ? html`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value", { label: this.t("edit"), value: t.time })} @click=${() => this._edit(t)}>
                      ${icon(mdiPencil)}
                    </button>`
                  : nothing}
              </div>`,
            )}
          </div>`
        : html`<div class="hint center">${this.t("no_robot_schedule")}</div>`}
      ${admin ? html`<button class="btn outline" @click=${() => this._edit()}>${icon(mdiPlus, 18)} ${this.t("new_robot_schedule")}</button>` : nothing}
    `;
  }

  private _renderEditor(d: RobotTask) {
    const names = this._dayNames();
    const locked = this._locked(d);
    const sel = this.entity("select", "suction_level");
    const water = this._waterSelect();
    const zone = this.vacuum?.attributes.timezone;
    return html`
      <input type="time" aria-label=${this.t("schedule_time")} .value=${d.time} @change=${(e: Event) => this._patch({ time: (e.target as HTMLInputElement).value })} />
      ${typeof zone === "string" && zone && zone !== this.hass?.config?.time_zone ? html`<div class="hint">${this.t("robot_time_zone", { zone })}</div>` : nothing}
      ${renderChoice(
        nothing,
        this.t("repeat"),
        [
          { value: false, label: this.t("weekly") },
          { value: true, label: this.t("once") },
        ],
        d.once,
        (once) => this._patch({ once }),
      )}
      ${d.invalid ? html`<div class="message">${this.t("robot_schedule_invalid")}</div>` : nothing}
      ${d.once
        ? nothing
        : html`<div class="segmented" role="group" aria-label=${this.t("weekly")}>
            ${names.map((n, i) => {
              const on = d.days.includes(i);
              return html`<button class=${on ? "on" : ""} aria-pressed=${on ? "true" : "false"} @click=${() => this._patch({ days: on ? d.days.filter((x) => x !== i) : [...d.days, i].sort((a, b) => a - b) })}>${n}</button>`;
            })}
          </div>`}
      ${locked
        ? html`<div class="hint">${this._summary(d)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`
        : html`${renderChoice(
            nothing,
            this.t("what"),
            [
              { value: "all" as Mode, label: this.t("mode_all") },
              { value: "rooms" as Mode, label: this.t("mode_rooms") },
            ],
            this._mode,
            (mode) => {
              this._mode = mode;
              this._changed = true;
            },
          )}
          ${this._mode === "rooms"
            ? html`<div class="hint">${this._selection().size ? this.t("rooms_selected", { count: this._selection().size }) : this.t("select_rooms")}</div>
                ${renderRoomButtons(this.model?.rooms ?? [], this._selection(), this.t("mode_rooms"), (detail) => this.onMapTap(detail))}`
            : nothing}`}
      ${renderChoice(
        icon(mdiFan, 18),
        this.t("suction"),
        SUCTION_CODES.map((key, code) => ({ value: code, label: sel ? this.format(sel, key) : key })),
        d.suction,
        (suction) => this._patch({ suction }),
      )}
      ${water
        ? renderChoice(
            icon(mdiWater, 18),
            entityLabel(water, this.device?.name),
            WATER_CODES.map((key, i) => ({ value: i + 1, label: this.format(water, key) })),
            d.water,
            (value) => this._patch({ water: value }),
          )
        : nothing}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy || !/^\d\d:\d\d$/.test(d.time) || (!d.once && !d.days.length) || (!locked && this._mode === "rooms" && !this._selection().size)}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${() => this._close()}>${this.t("cancel")}</button>
      </div>
      ${d.id
        ? html`<div class="actions">
            <button class="btn danger" ?disabled=${this._busy} @click=${() => this._delete(d)}>${icon(mdiDelete, 18)} ${this.t("delete")}</button>
          </div>`
        : nothing}
    `;
  }

  render() {
    const tasks = this._tasks();
    // Modèle sans programmations (attribut absent) : rien.
    if (!tasks && !this._draft) return nothing;
    return html`<div class="block">
      ${this._draft
        ? html`<h3 class="block-title">${this.t(this._draft.id ? "edit_robot_schedule" : "new_robot_schedule")}</h3>
            ${this._renderEditor(this._draft)}`
        : this._renderList(tasks ?? [])}
      ${this._message?.text ? html`<div role="status" aria-live="polite" class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>` : nothing}
    </div>`;
  }

  static styles = [
    sectionStyles,
    css`
      :host {
        display: contents;
      }
    `,
  ];
}
