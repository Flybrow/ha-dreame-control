// <dc-schedules-section> : programmations gérées par Home Assistant.
// Liste (activer, lancer, modifier, supprimer) et éditeur ; les pièces et
// zones se choisissent directement sur la carte.

import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { deleteSchedule, errorText, listSchedules, runSchedule, saveSchedule, type Schedule } from "../api";
import { icon, mdiDelete, mdiFan, mdiPencil, mdiPlayCircleOutline, mdiPlus, mdiRepeat } from "../icons";
import type { MapTapDetail } from "../map/map-view";
import { newShapeId, normalized, rectAround, type Shape } from "../map/shapes";
import { DEFAULT_ZONE_SIZE, MAX_ZONES } from "./clean-section";
import { EMPTY_SELECTION, SectionBase, type MapState } from "./section";
import { sectionStyles } from "./styles";
import { renderChoice, renderRepeats, renderSwitch } from "./widgets";

const EMPTY_SHAPES: Shape[] = [];

const newSchedule = (): Schedule => ({
  name: "",
  enabled: true,
  time: "10:00",
  days: [0, 1, 2, 3, 4],
  mode: "all",
  rooms: [],
  zones: [],
  repeats: 1,
  suction: null,
  only_when_away: false,
});

@customElement("dc-schedules-section")
export class DcSchedulesSection extends SectionBase {
  @state() private _items?: Schedule[];
  @state() private _draft?: Schedule;
  @state() private _zones: Shape[] = EMPTY_SHAPES;
  @state() private _rooms: ReadonlySet<number> = EMPTY_SELECTION;
  @state() private _message?: { text: string; error?: boolean };
  @state() private _busy = false;

  private _loadedFor?: string;

  protected willUpdate(): void {
    if (this.hass && this.device && this._loadedFor !== this.device.entry_id) {
      this._loadedFor = this.device.entry_id;
      this._reload();
    }
  }

  private async _reload(): Promise<void> {
    try {
      this._items = await listSchedules(this.hass!, this.device!.entry_id);
    } catch (err) {
      this._items = [];
      this._message = { text: this.t("error_prefix", { error: errorText(err) }), error: true };
    }
  }

  mapState(): MapState {
    if (!this._draft) return { shapes: EMPTY_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false };
    if (this._draft.mode === "rooms") return { shapes: EMPTY_SHAPES, selected: this._rooms, hideRestrictions: false };
    if (this._draft.mode === "zone") return { shapes: this._zones, selected: EMPTY_SELECTION, hideRestrictions: false };
    return { shapes: EMPTY_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false };
  }

  onMapTap(detail: MapTapDetail): void {
    if (this._draft?.mode !== "rooms" || !detail.room) return;
    const next = new Set(this._rooms);
    next.has(detail.room) ? next.delete(detail.room) : next.add(detail.room);
    this._rooms = next;
  }

  onShapeChange(shape: Shape): void {
    this._zones = this._zones.map((z) => (z.id === shape.id ? shape : z));
  }

  onShapeDelete(shape: Shape): void {
    this._zones = this._zones.filter((z) => z.id !== shape.id);
  }

  // --- Édition ------------------------------------------------------------

  private _edit(schedule?: Schedule): void {
    this._message = undefined;
    this._draft = schedule ? { ...schedule, days: [...schedule.days] } : newSchedule();
    this._rooms = new Set(this._draft.rooms);
    this._zones = this._draft.zones.map(
      (p): Shape => ({ id: newShapeId(), kind: "rect", style: "zone", points: p.slice(0, 4) as Shape["points"] }),
    );
  }

  private _patch(patch: Partial<Schedule>): void {
    if (this._draft) this._draft = { ...this._draft, ...patch };
  }

  private _toggleDay(day: number): void {
    const days = this._draft!.days;
    this._patch({ days: days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort() });
  }

  private _addZone(): void {
    if (!this.mapView || this._zones.length >= MAX_ZONES) return;
    const [x, y] = this.mapView.centerMm();
    const shift = this._zones.length * 300;
    this._zones = [...this._zones, rectAround(x + shift, y - shift, DEFAULT_ZONE_SIZE, "zone")];
  }

  private async _act(action: () => Promise<unknown>, success?: string): Promise<boolean> {
    this._busy = true;
    this._message = undefined;
    try {
      await action();
      if (success) this._message = { text: success };
      return true;
    } catch (err) {
      this._message = { text: this.t("error_prefix", { error: errorText(err) }), error: true };
      return false;
    } finally {
      this._busy = false;
    }
  }

  private async _save(): Promise<void> {
    const draft = this._draft;
    if (!draft || !this.hass || !this.device) return;
    const schedule: Schedule = {
      ...draft,
      rooms: draft.mode === "rooms" ? [...this._rooms] : [],
      zones: draft.mode === "zone" ? this._zones.map(normalized) : [],
    };
    const ok = await this._act(() => saveSchedule(this.hass!, this.device!.entry_id, schedule), this.t("saved"));
    if (ok) {
      this._draft = undefined;
      this._zones = EMPTY_SHAPES;
      this._rooms = EMPTY_SELECTION;
      await this._reload();
    }
  }

  private async _toggle(schedule: Schedule): Promise<void> {
    await this._act(() => saveSchedule(this.hass!, this.device!.entry_id, { ...schedule, enabled: !schedule.enabled }));
    await this._reload();
  }

  private async _delete(schedule: Schedule): Promise<void> {
    if (!schedule.id || !confirm(this.t("delete_schedule_confirm"))) return;
    await this._act(() => deleteSchedule(this.hass!, this.device!.entry_id, schedule.id!));
    await this._reload();
  }

  private async _run(schedule: Schedule): Promise<void> {
    if (schedule.id) await this._act(() => runSchedule(this.hass!, this.device!.entry_id, schedule.id!), this.t("schedule_started"));
  }

  // --- Rendu --------------------------------------------------------------

  private _dayNames(): string[] {
    const lang = this.hass?.locale?.language ?? this.hass?.language;
    // 2024-01-01 est un lundi.
    return [0, 1, 2, 3, 4, 5, 6].map((d) => new Date(2024, 0, 1 + d).toLocaleDateString(lang, { weekday: "short" }));
  }

  private _summary(s: Schedule): string {
    const names = this._dayNames();
    const days =
      !s.days.length ? this.t("once") : s.days.length === 7 ? this.t("every_day") : s.days.map((d) => names[d]).join(", ");
    const what =
      s.mode === "rooms"
        ? s.rooms.map((id) => this.model?.rooms.find((r) => r.id === id)?.name ?? `#${id}`).join(", ")
        : s.mode === "zone"
          ? this.t("zones_count", { count: s.zones.length })
          : this.t("mode_all");
    return `${days} · ${what}`;
  }

  private _renderList() {
    const items = this._items;
    return html`
      ${items === undefined
        ? html`<div class="hint center">…</div>`
        : items.length
          ? html`<div class="list">
              ${items.map(
                (s) => html`<div class="item">
                  ${renderSwitch(s.enabled, () => this._toggle(s), s.name || s.time)}
                  <div class="grow">
                    <div class="title">${s.time}${s.name ? ` · ${s.name}` : ""}</div>
                    <div class="sub">${this._summary(s)}</div>
                  </div>
                  <button class="icon-button" title=${this.t("run_now")} @click=${() => this._run(s)}>${icon(mdiPlayCircleOutline)}</button>
                  <button class="icon-button" title=${this.t("edit")} @click=${() => this._edit(s)}>${icon(mdiPencil)}</button>
                  <button class="icon-button" title=${this.t("delete")} @click=${() => this._delete(s)}>${icon(mdiDelete)}</button>
                </div>`,
              )}
            </div>`
          : html`<div class="hint center">${this.t("no_schedule")}</div>`}
      <button class="btn outline" @click=${() => this._edit()}>${icon(mdiPlus, 18)} ${this.t("new_schedule")}</button>
      <div class="hint">${this.t("schedules_hint")}</div>
    `;
  }

  private _renderEditor(d: Schedule) {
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
      ${!d.days.length ? html`<div class="hint">${this.t("once_hint")}</div>` : nothing}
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
            d.suction ?? null,
            (suction) => this._patch({ suction }),
          )
        : nothing}
      <label class="check">
        ${renderSwitch(d.only_when_away, () => this._patch({ only_when_away: !d.only_when_away }))} ${this.t("only_when_away")}
      </label>
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy || (d.mode === "rooms" && !this._rooms.size) || (d.mode === "zone" && !this._zones.length)}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${() => (this._draft = undefined)}>${this.t("cancel")}</button>
      </div>
    `;
  }

  render() {
    return html`
      ${this._draft ? this._renderEditor(this._draft) : this._renderList()}
      ${this._message?.text ? html`<div class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>` : nothing}
    `;
  }

  static styles = sectionStyles;
}
