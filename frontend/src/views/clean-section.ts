// <dc-clean-section> : nettoyage complet, par pièces ou par zones.

import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { callDreame, callVacuum } from "../api";
import { icon, mdiFan, mdiGamepad, mdiHomeImportOutline, mdiPause, mdiPlay, mdiPlus, mdiRepeat, mdiStop } from "../icons";
import type { MapTapDetail } from "../map/map-view";
import { normalized, rectAround, type Shape } from "../map/shapes";
import { EMPTY_SELECTION, SectionBase, type MapState } from "./section";
import { sectionStyles } from "./styles";
import { renderChoice, renderRepeats } from "./widgets";
import { entityLabel, isUsable } from "./entity-controls";
import "./remote-control";

type Mode = "all" | "rooms" | "zone";

/** Nombre maximal de zones d'un nettoyage, comme dans l'appli. */
export const MAX_ZONES = 5;
export const DEFAULT_ZONE_SIZE = 1500;

@customElement("dc-clean-section")
export class DcCleanSection extends SectionBase {
  @state() private _mode: Mode = "all";
  @state() private _selected: ReadonlySet<number> = EMPTY_SELECTION;
  @state() private _zones: Shape[] = [];
  @state() private _repeats = 1;
  @state() private _remote = false;

  mapState(): MapState {
    return { shapes: this._zones, selected: this._selected, hideRestrictions: false };
  }

  onMapTap(detail: MapTapDetail): void {
    if (this._mode !== "rooms" || !detail.room) return;
    const next = new Set(this._selected);
    next.has(detail.room) ? next.delete(detail.room) : next.add(detail.room);
    this._selected = next;
  }

  onShapeChange(shape: Shape): void {
    this._zones = this._zones.map((z) => (z.id === shape.id ? shape : z));
  }

  onShapeDelete(shape: Shape): void {
    this._zones = this._zones.filter((z) => z.id !== shape.id);
  }

  private _setMode(mode: Mode): void {
    this._mode = mode;
    if (mode !== "rooms") this._selected = EMPTY_SELECTION;
    if (mode !== "zone") this._zones = [];
    if (mode === "zone" && !this._zones.length) this._addZone();
  }

  private _addZone(): void {
    if (!this.mapView || this._zones.length >= MAX_ZONES) return;
    const [x, y] = this.mapView.centerMm();
    // Décalage léger pour ne pas empiler les zones exactement.
    const shift = this._zones.length * 300;
    this._zones = [...this._zones, rectAround(x + shift, y - shift, DEFAULT_ZONE_SIZE, "zone")];
  }

  private async _start(): Promise<void> {
    const vac = this.vacuum;
    if (!vac || !this.hass) return;
    if (vac.state === "paused" || this._mode === "all") {
      await callVacuum(this.hass, "start", vac.entity_id);
    } else if (this._mode === "zone" && this._zones.length) {
      await callDreame(this.hass, "vacuum_clean_zone", vac.entity_id, {
        zone: this._zones.map(normalized),
        repeats: this._repeats,
      });
    } else if (this._mode === "rooms" && this._selected.size) {
      // Ordre de nettoyage = ordre de sélection.
      await callDreame(this.hass, "vacuum_clean_segment", vac.entity_id, {
        segments: [...this._selected],
        repeats: this._repeats,
      });
    }
  }

  private _call(service: string): void {
    const vac = this.vacuum;
    if (vac && this.hass) callVacuum(this.hass, service, vac.entity_id);
  }

  private _renderSuction() {
    const sel = this.entity("select", "suction_level");
    const options: string[] = sel?.attributes.options ?? [];
    if (!sel || !options.length) return nothing;
    return renderChoice(
      icon(mdiFan, 18),
      this.t("suction"),
      options.map((o) => ({ value: o, label: this.format(sel, o) })),
      sel.state,
      (option) => this.hass?.callService("select", "select_option", { entity_id: sel.entity_id, option }),
    );
  }

  /** Raccourcis enregistrés dans l'appli (boutons « shortcut_N » des modèles compatibles). */
  private _renderShortcuts() {
    const buttons = Object.entries(this.device?.entities.button ?? {})
      .filter(([key]) => /^shortcut_\d+$/.test(key))
      .map(([, id]) => this.hass?.states[id])
      .filter(isUsable);
    if (!buttons.length) return nothing;
    return html`
      <div class="row-label">${this.t("shortcuts")}</div>
      <div class="actions">
        ${buttons.map(
          (b) => html`<button class="btn outline" @click=${() => this.hass?.callService("button", "press", { entity_id: b.entity_id })}>
            ${entityLabel(b, this.device?.name)}
          </button>`,
        )}
      </div>
    `;
  }

  private _renderRemote() {
    const vac = this.vacuum;
    return html`
      <button class="btn ${this._remote ? "primary" : ""}" @click=${() => (this._remote = !this._remote)}>
        ${icon(mdiGamepad, 18)} ${this.t("remote_control")}
      </button>
      ${this._remote && vac
        ? html`<div class="hint center">${this.t("remote_hint")}</div>
            <dc-remote .hass=${this.hass} .entityId=${vac.entity_id}></dc-remote>`
        : nothing}
    `;
  }

  render() {
    const vac = this.vacuum;
    if (!vac) return nothing;
    const cleaning = vac.state === "cleaning";
    const paused = vac.state === "paused";
    const count = this._mode === "zone" ? this._zones.length : this._selected.size;
    const ready = paused || this._mode === "all" || count > 0;
    const startLabel = paused
      ? this.t("resume")
      : this._mode === "rooms" && count
        ? this.t("clean_rooms", { count })
        : this._mode === "zone" && count
          ? this.t("clean_zones", { count })
          : this.t("start");
    const modes: Array<[Mode, string]> = [
      ["all", this.t("mode_all")],
      ["rooms", this.t("mode_rooms")],
      ["zone", this.t("mode_zone")],
    ];
    return html`
      <div class="segmented">
        ${modes.map(([m, label]) => html`<button class=${this._mode === m ? "on" : ""} @click=${() => this._setMode(m)}>${label}</button>`)}
      </div>
      ${this._mode === "rooms" && !count ? html`<div class="hint center">${this.t("select_rooms")}</div>` : nothing}
      ${this._mode === "zone"
        ? html`<div class="actions" style="align-items:center;justify-content:space-between;flex-wrap:nowrap">
            <span class="hint">${this.t("zone_hint")}</span>
            <button class="btn outline" ?disabled=${this._zones.length >= MAX_ZONES} @click=${this._addZone}>
              ${icon(mdiPlus, 18)} ${this.t("add_zone")}
            </button>
          </div>`
        : nothing}
      ${this._mode !== "all" ? renderRepeats(icon(mdiRepeat, 18), this.t("passes"), this._repeats, (n) => (this._repeats = n)) : nothing}
      <div class="actions" style="flex-wrap:nowrap">
        ${cleaning
          ? html`<button class="btn primary big" @click=${() => this._call("pause")}>${icon(mdiPause)} ${this.t("pause")}</button>`
          : html`<button class="btn primary big" ?disabled=${!ready} @click=${this._start}>${icon(mdiPlay)} ${startLabel}</button>`}
        <button class="btn icon-only" title=${this.t("stop")} @click=${() => this._call("stop")}>${icon(mdiStop)}</button>
        <button class="btn icon-only" title=${this.t("dock")} @click=${() => this._call("return_to_base")}>${icon(mdiHomeImportOutline)}</button>
      </div>
      ${this._renderSuction()} ${this._renderShortcuts()} ${this._renderRemote()}
    `;
  }

  static styles = sectionStyles;
}
