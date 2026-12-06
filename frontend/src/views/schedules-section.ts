// <dc-schedules-section> : programmations = automatisations Home Assistant.
// Liste de toutes les automatisations du robot ; éditeur simple pour celles
// qui suivent le modèle Dreame Control, éditeur HA pour les autres.

import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { errorText, vacuumEntityOf } from "../api";
import { icon, mdiDelete, mdiFan, mdiOpenInNew, mdiPencil, mdiPlayCircleOutline, mdiPlus, mdiRepeat } from "../icons";
import type { MapTapDetail } from "../map/map-view";
import { newShapeId, normalized, rectAround, type Shape } from "../map/shapes";
import {
  buildConfig,
  deleteAutomation,
  listRobotAutomations,
  mergeConfig,
  newAutomationId,
  newSchedule,
  notifySchedulesChanged,
  openInHa,
  saveAutomation,
  targetsOf,
  type Presence,
  type RobotAutomation,
  type SimpleSchedule,
} from "./automations";
import { DEFAULT_ZONE_SIZE, MAX_ZONES } from "./clean-section";
import { EMPTY_SELECTION, SectionBase, type MapState } from "./section";
import { sectionStyles } from "./styles";
import { renderChoice, renderRepeats, renderSwitch } from "./widgets";

const EMPTY_SHAPES: Shape[] = [];

interface Draft {
  schedule: SimpleSchedule;
  /** Automatisation modifiée (absente pour une nouvelle). */
  source?: RobotAutomation;
}

@customElement("dc-schedules-section")
export class DcSchedulesSection extends SectionBase {
  @state() private _items?: RobotAutomation[];
  @state() private _draft?: Draft;
  @state() private _zones: Shape[] = EMPTY_SHAPES;
  @state() private _rooms: ReadonlySet<number> = EMPTY_SELECTION;
  /** Carte sur laquelle les pièces / zones du brouillon ont été choisies. */
  private _mapId?: number;

  protected willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate?.(changed);
    if (this.hass && this.device && this._loadedFor !== this.device.entry_id) {
      this._loadedFor = this.device.entry_id;
      this._reload();
    }
    const mapId = this.model?.mapId;
    if (!changed.has("model") || mapId === undefined) return;
    // Autre étage pendant l'édition : les pièces et zones choisies n'y existent pas.
    if (this._mapId !== undefined && mapId !== this._mapId) {
      this._rooms = EMPTY_SELECTION;
      this._zones = EMPTY_SHAPES;
    }
    this._mapId = mapId;
  }
  @state() private _message?: { text: string; error?: boolean };
  @state() private _busy = false;
  /** Le brouillon ouvert a été modifié (avertissement avant de changer d'onglet). */
  private _changed = false;

  private _loadedFor?: string;

  isDirty(): boolean {
    return !!this._draft && this._changed;
  }

  /** État réel de l'automatisation (basculée ailleurs dans HA aussi). */
  private _enabled(item: RobotAutomation): boolean {
    const state = this.hass?.states[item.entityId];
    return state ? state.state === "on" : item.enabled;
  }


  private async _reload(): Promise<void> {
    try {
      this._items = await listRobotAutomations(this.hass!, this.device!);
    } catch (err) {
      this._items = [];
      this._message = { text: this.t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    }
  }

  mapState(): MapState {
    const mode = this._draft?.schedule.mode;
    if (mode === "rooms") return { shapes: EMPTY_SHAPES, selected: this._rooms, hideRestrictions: false };
    if (mode === "zone") return { shapes: this._zones, selected: EMPTY_SELECTION, hideRestrictions: false };
    return { shapes: EMPTY_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false };
  }

  onMapTap(detail: MapTapDetail): void {
    if (this._draft?.schedule.mode !== "rooms" || !detail.room) return;
    const next = new Set(this._rooms);
    next.has(detail.room) ? next.delete(detail.room) : next.add(detail.room);
    this._rooms = next;
    this._changed = true;
  }

  onShapeChange(shape: Shape): void {
    this._zones = this._zones.map((z) => (z.id === shape.id ? shape : z));
    this._changed = true;
  }

  onShapeDelete(shape: Shape): void {
    this._zones = this._zones.filter((z) => z.id !== shape.id);
    this._changed = true;
  }

  // --- Édition ------------------------------------------------------------

  private _edit(item?: RobotAutomation): void {
    this._message = undefined;
    const schedule = item?.simple ? { ...item.simple, days: [...item.simple.days] } : newSchedule();
    this._draft = { schedule, source: item };
    this._changed = false;
    this._rooms = new Set(schedule.rooms);
    this._zones = schedule.zones.map(
      (p): Shape => ({ id: newShapeId(), kind: "rect", style: "zone", points: p.slice(0, 4) as Shape["points"] }),
    );
  }

  private _close(): void {
    this._draft = undefined;
    this._changed = false;
    this._zones = EMPTY_SHAPES;
    this._rooms = EMPTY_SELECTION;
  }

  private _patch(patch: Partial<SimpleSchedule>): void {
    if (!this._draft) return;
    this._draft = { ...this._draft, schedule: { ...this._draft.schedule, ...patch } };
    this._changed = true;
  }

  private _toggleDay(day: number): void {
    const days = this._draft!.schedule.days;
    this._patch({ days: days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort() });
  }

  private _addZone(): void {
    if (!this.mapView || this._zones.length >= MAX_ZONES) return;
    const [x, y] = this.mapView.centerMm();
    const shift = this._zones.length * 300;
    this._zones = [...this._zones, rectAround(x + shift, y - shift, DEFAULT_ZONE_SIZE, "zone")];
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
    const draft = this._draft;
    const vacuum = this.device && vacuumEntityOf(this.device);
    if (!draft || !this.hass || !this.device || !vacuum) return;
    const schedule: SimpleSchedule = {
      ...draft.schedule,
      rooms: draft.schedule.mode === "rooms" ? [...this._rooms] : [],
      zones: draft.schedule.mode === "zone" ? this._zones.map(normalized) : [],
      mapId: draft.schedule.mode === "all" ? null : (this.model?.mapId ?? draft.schedule.mapId),
    };
    const id = draft.source?.id ?? newAutomationId();
    const built = buildConfig(schedule, targetsOf(this.device, vacuum), id, `${this.t("robot_name")} ${schedule.time}`);
    // Une programmation existante garde ce qui a été ajouté ou modifié dans l'éditeur de HA.
    const config = mergeConfig(draft.source?.config, built);
    let warning: string | undefined;
    const ok = await this._act(async () => {
      warning = await saveAutomation(this.hass!, config, () => this.hass);
    }, this.t("saved_automation"));
    if (ok) {
      notifySchedulesChanged();
      this._close();
      await this._reload();
      if (warning) this._message = { text: this.t("category_not_applied", { error: warning }), error: true };
    }
  }

  private async _toggle(item: RobotAutomation): Promise<void> {
    await this._act(() => this.hass!.callService("automation", this._enabled(item) ? "turn_off" : "turn_on", { entity_id: item.entityId }));
    notifySchedulesChanged();
    await this._reload();
  }

  /** @returns vrai si l'automatisation a été supprimée. */
  private async _delete(item: RobotAutomation): Promise<boolean> {
    if (!item.id || !confirm(this.t("delete_schedule_confirm"))) return false;
    const ok = await this._act(() => deleteAutomation(this.hass!, item.id!));
    if (ok) notifySchedulesChanged();
    await this._reload();
    return ok;
  }

  private async _run(item: RobotAutomation): Promise<void> {
    await this._act(
      () => this.hass!.callService("automation", "trigger", { entity_id: item.entityId, skip_condition: true }),
      this.t("schedule_started"),
    );
  }

  // --- Rendu --------------------------------------------------------------

  private _dayNames(): string[] {
    const lang = this.hass?.locale?.language ?? this.hass?.language;
    // 2024-01-01 est un lundi.
    return [0, 1, 2, 3, 4, 5, 6].map((d) => new Date(2024, 0, 1 + d).toLocaleDateString(lang, { weekday: "short" }));
  }

  private _summary(s: SimpleSchedule): string {
    const names = this._dayNames();
    const days = s.days.length === 7 ? this.t("every_day") : s.days.map((d) => names[d]).join(", ");
    const what =
      s.mode === "rooms"
        ? s.rooms.map((id) => this.model?.rooms.find((r) => r.id === id)?.name ?? `#${id}`).join(", ")
        : s.mode === "zone"
          ? this.t("zones_count", { count: s.zones.length })
          : this.t("mode_all");
    // Pièces ou zones d'un autre étage : la programmation ne part que sur cette carte-là.
    const otherMap = s.mapId != null && this.model && s.mapId !== this.model.mapId ? this.t("schedule_other_map") : "";
    const extra = [s.presence === "skip" ? this.t("cond_away") : s.presence === "wait" ? this.t("cond_wait") : "", s.notToday ? this.t("cond_not_today") : "", otherMap]
      .filter(Boolean)
      .join(" · ");
    return [days, what, extra].filter(Boolean).join(" · ");
  }

  private _renderItem(item: RobotAutomation) {
    const s = item.simple;
    return html`<div class="item">
      ${renderSwitch(this._enabled(item), () => this._toggle(item), item.name)}
      <div class="grow">
        <div class="title">${s ? `${s.time} · ` : ""}${item.name}</div>
        <div class="sub">${s ? this._summary(s) : this.t("advanced_automation")}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} @click=${() => this._run(item)}>${icon(mdiPlayCircleOutline)}</button>
      ${s
        ? html`<button class="icon-button" title=${this.t("edit")} @click=${() => this._edit(item)}>${icon(mdiPencil)}</button>`
        : item.id
          ? html`<button class="icon-button" title=${this.t("open_in_ha")} @click=${() => openInHa(item.id)}>${icon(mdiOpenInNew)}</button>`
          : nothing}
    </div>`;
  }

  private _renderList() {
    const items = this._items;
    return html`
      ${items === undefined
        ? html`<div class="hint center">…</div>`
        : items.length
          ? html`<div class="list">${items.map((i) => this._renderItem(i))}</div>`
          : html`<div class="hint center">${this.t("no_schedule")}</div>`}
      <button class="btn outline" @click=${() => this._edit()}>${icon(mdiPlus, 18)} ${this.t("new_schedule")}</button>
      <div class="hint">${this.t("schedules_hint_automations")}</div>
    `;
  }

  private _renderEditor(draft: Draft) {
    const d = draft.schedule;
    const names = this._dayNames();
    const sel = this.entity("select", "suction_level");
    const suctions: string[] = sel?.attributes.options ?? [];
    return html`
      <div class="actions" style="align-items:center">
        <input type="time" .value=${d.time} @change=${(e: Event) => this._patch({ time: (e.target as HTMLInputElement).value })} />
        <input
          type="text"
          style="flex:1;min-width:0"
          placeholder=${this.t("schedule_name")}
          .value=${d.name}
          @input=${(e: Event) => this._patch({ name: (e.target as HTMLInputElement).value })}
        />
      </div>
      <div class="segmented">
        ${names.map((n, i) => html`<button class=${d.days.includes(i) ? "on" : ""} @click=${() => this._toggleDay(i)}>${n}</button>`)}
      </div>
      ${renderChoice(
        nothing,
        this.t("what"),
        [
          { value: "all" as const, label: this.t("mode_all") },
          { value: "rooms" as const, label: this.t("mode_rooms") },
          { value: "zone" as const, label: this.t("mode_zone") },
        ],
        d.mode,
        (mode) => this._patch({ mode }),
      )}
      ${d.mode === "rooms" ? html`<div class="hint">${this._rooms.size ? this.t("rooms_selected", { count: this._rooms.size }) : this.t("select_rooms")}</div>` : nothing}
      ${d.mode === "zone"
        ? html`<button class="btn outline" ?disabled=${this._zones.length >= MAX_ZONES} @click=${this._addZone}>${icon(mdiPlus, 18)} ${this.t("add_zone")}</button>`
        : nothing}
      ${d.mode !== "all" ? renderRepeats(icon(mdiRepeat, 18), this.t("passes"), d.repeats, (repeats) => this._patch({ repeats })) : nothing}
      ${sel && suctions.length
        ? renderChoice(
            icon(mdiFan, 18),
            this.t("suction"),
            [{ value: null as string | null, label: this.t("unchanged") }, ...suctions.map((o) => ({ value: o as string | null, label: this.format(sel, o) }))],
            d.suction,
            (suction) => this._patch({ suction }),
          )
        : nothing}
      ${renderChoice(
        nothing,
        this.t("presence"),
        [
          { value: "any" as Presence, label: this.t("presence_any") },
          { value: "skip" as Presence, label: this.t("presence_skip") },
          { value: "wait" as Presence, label: this.t("presence_wait") },
        ],
        d.presence,
        (presence) => this._patch({ presence }),
      )}
      ${d.presence === "wait"
        ? html`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${(e: Event) => this._patch({ waitHours: Number((e.target as HTMLSelectElement).value) })}>
              ${[...new Set([1, 2, 3, 4, 6, 8, 12, d.waitHours])].sort((a, b) => a - b).map((h) => html`<option value=${h} ?selected=${d.waitHours === h}>${h} h</option>`)}
            </select>
          </label>`
        : nothing}
      ${this.device?.entities.sensor?.cleaning_history
        ? html`<label class="check">${renderSwitch(d.notToday, () => this._patch({ notToday: !d.notToday }), this.t("not_today"))} ${this.t("not_today")}</label>`
        : nothing}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy || !d.days.length || (d.mode === "rooms" && !this._rooms.size) || (d.mode === "zone" && !this._zones.length)}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${() => this._close()}>${this.t("cancel")}</button>
      </div>
      ${draft.source?.id
        ? html`<div class="actions">
            <button class="btn" @click=${() => openInHa(draft.source!.id)}>${icon(mdiOpenInNew, 18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${() => this._delete(draft.source!).then((done) => done && this._close())}>${icon(mdiDelete, 18)} ${this.t("delete")}</button>
          </div>`
        : nothing}
      <div class="hint">${this.t("more_options_in_ha")}</div>
    `;
  }

  render() {
    return html`<div class="block">
      ${this._draft ? this._renderEditor(this._draft) : this._renderList()}
      ${this._message?.text ? html`<div class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>` : nothing}
    </div>`;
  }

  static styles = sectionStyles;
}
