// Outil « Pièces » de l'éditeur de carte : renommer, diviser, fusionner, masquer, type de sol,
// réglages par pièce, ordre de nettoyage. Contrôleur de <dc-editor-section> (rendu dans son
// arbre : même DOM, mêmes styles) ; la section lui délègue la carte quand l'outil est ouvert.

import { html, nothing, type ReactiveController, type ReactiveControllerHost, type TemplateResult } from "lit";
import { editRooms, errorText, type DeviceInfo, type RoomEdit, type RoomSetting } from "../api";
import type { HomeAssistant } from "../ha-types";
import type { StringKey } from "../i18n";
import type { MapTapDetail } from "../map/map-view";
import type { MapModel } from "../map/model";
import { lineAround, normalized, type Shape } from "../map/shapes";
import { completeOrder, orderApplied, orderMap, togglePick } from "./order-rules";
import { EMPTY_SELECTION, type MapState } from "./section";
import type { Message } from "./widgets";
import { renderChoice, renderRoomButtons, renderSwitch } from "./widgets";

type RoomAction = "rename" | "split" | "merge" | undefined;

/**
 * Réglages par pièce : listes de choix room_N_<clé> de l'intégration, affichées si le
 * modèle les a. Clés vérifiées par tests/test_contract.py.
 */
export const ROOM_SELECTS = [
  "suction_level",
  "water_volume",
  "mop_pad_humidity",
  "cleaning_times",
  "cleaning_mode",
  "cleaning_route",
  "custom_mopping_route",
  "mop_pressure",
  "mop_temperature",
  "mop_type",
  "order",
];

/** Délai pendant lequel on attend que la carte reflète un enregistrement (ms). */
const SYNC_TIMEOUT = 20000;
const NO_SHAPES: Shape[] = [];

/** Pièces masquées et sols envoyés, en attente d'apparaître sur la carte. */
type RoomPending = { hidden: Set<number>; floors: Map<number, [number, number | null]>; until: number };

/** Ce que la section prête à l'outil (ses membres protégés, partagés avec les tapis). */
export interface RoomsDeps {
  t(key: StringKey, vars?: Record<string, string | number>): string;
  act(action: () => Promise<unknown>, success?: string): Promise<boolean>;
  busy(): boolean;
  message(message: Message | undefined): void;
  /** Étage sur lequel portent la sélection et les formes affichées. */
  mapId(): number | undefined;
  floorSelected(): boolean;
  /** Étage affiché = étage sélectionné sur le robot (sans message). */
  onSelectedFloor(): boolean;
  settingCall(setting: RoomSetting): Promise<boolean>;
  cap(name: string): boolean;
  control(platform: string, key: string, label?: string): TemplateResult | typeof nothing;
}

export interface RoomsHost extends ReactiveControllerHost {
  readonly hass?: HomeAssistant;
  readonly device?: DeviceInfo;
  readonly model?: MapModel;
}

interface RoomsState {
  rooms: ReadonlySet<number>;
  action: RoomAction;
  name: string;
  splitLine?: Shape;
  /** Ordre de nettoyage en cours de choix : pièces touchées, dans l'ordre. */
  ordering: boolean;
  picked: readonly number[];
  /** Ordre envoyé, affiché tant que la carte ne le reflète pas (comme les autres réglages). */
  orderPending?: { ids: number[]; until: number };
  /**
   * Pièces masquées et sols envoyés, le temps que la carte les reflète : deux clics rapides
   * partent de la dernière valeur envoyée, pas de la carte pas encore à jour.
   */
  roomPending?: RoomPending;
}

const initial = (): RoomsState => ({ rooms: EMPTY_SELECTION, action: undefined, name: "", ordering: false, picked: [] });

export class RoomsTool implements ReactiveController {
  /** État de l'outil : chaque changement redessine la section (comme un @state). */
  private _s: RoomsState = initial();
  /** Rangs et sélection d'une liste, mêmes objets tant que la liste ne change pas (carte non redessinée). */
  private _orderMemo: { ids?: readonly number[]; map: ReadonlyMap<number, number>; set: ReadonlySet<number> } = {
    map: new Map(),
    set: EMPTY_SELECTION,
  };
  /** Tableau de formes stable tant que la ligne de division ne change pas (pas de redessin à chaque hass). */
  private _splitShapes: { line?: Shape; shapes: Shape[] } = { shapes: [] };

  constructor(
    private readonly _host: RoomsHost,
    private readonly _deps: RoomsDeps,
  ) {
    _host.addController(this);
  }

  hostConnected(): void {}

  private _set(patch: Partial<RoomsState>): void {
    this._s = { ...this._s, ...patch };
    this._host.requestUpdate();
  }

  private get _rooms() {
    return this._s.rooms;
  }
  private set _rooms(v) {
    this._set({ rooms: v });
  }
  private get _roomAction() {
    return this._s.action;
  }
  private set _roomAction(v) {
    this._set({ action: v });
  }
  private get _name() {
    return this._s.name;
  }
  private set _name(v) {
    this._set({ name: v });
  }
  private get _splitLine() {
    return this._s.splitLine;
  }
  private set _splitLine(v) {
    this._set({ splitLine: v });
  }
  private get _ordering() {
    return this._s.ordering;
  }
  private set _ordering(v) {
    this._set({ ordering: v });
  }
  private get _picked() {
    return this._s.picked;
  }
  private set _picked(v) {
    this._set({ picked: v });
  }
  private get _orderPending() {
    return this._s.orderPending;
  }
  private set _orderPending(v) {
    this._set({ orderPending: v });
  }
  private get _roomPending() {
    return this._s.roomPending;
  }
  private set _roomPending(v) {
    this._set({ roomPending: v });
  }

  // --- Appelé par la section ------------------------------------------------

  /** Outil quitté ou repris : sélection, action et ordre en cours abandonnés. */
  reset(): void {
    this._set({ rooms: EMPTY_SELECTION, action: undefined, splitLine: undefined, ordering: false, picked: [] });
  }

  /** Autre étage affiché : rien de ce qui portait sur l'ancien ne doit s'appliquer à celui-ci. */
  floorChanged(): void {
    // Tout explicitement (initial() n'a pas les clés facultatives : _set les garderait).
    this._set({ ...initial(), name: this._s.name, splitLine: undefined, orderPending: undefined, roomPending: undefined });
  }

  /** Nouvelle carte : l'ordre envoyé y apparaît, il n'est plus affiché d'avance. */
  modelChanged(model: MapModel): void {
    if (this._s.orderPending && orderApplied(this._s.orderPending.ids, model.rooms)) this._s = { ...this._s, orderPending: undefined };
  }

  /** Depuis le menu de la carte : cette pièce sélectionnée. */
  select(id: number): void {
    this._rooms = new Set([id]);
  }

  mapState(): MapState {
    if (this._ordering) {
      const memo = this._memo(this._picked);
      return { shapes: NO_SHAPES, selected: memo.set, hideRestrictions: false, order: memo.map };
    }
    const line = this._splitLine;
    if (this._splitShapes.line !== line) this._splitShapes = { line, shapes: line ? [line] : NO_SHAPES };
    const pending = this._orderPending && Date.now() < this._orderPending.until ? this._memo(this._orderPending.ids).map : undefined;
    return { shapes: this._splitShapes.shapes, selected: this._rooms, hideRestrictions: false, order: pending };
  }

  private _memo(ids: readonly number[]) {
    if (this._orderMemo.ids !== ids) this._orderMemo = { ids, map: orderMap(ids), set: new Set(ids) };
    return this._orderMemo;
  }

  onMapTap(detail: MapTapDetail): void {
    if (!detail.room) return;
    if (this._ordering) {
      // Pièce masquée : sans rang (l'intégration l'exclut de l'ordre).
      if (!this._room(detail.room)?.hidden) this._picked = togglePick(this._picked, detail.room);
      return;
    }
    if (this._roomAction === "split") return;
    const next = new Set(this._rooms);
    if (next.has(detail.room)) next.delete(detail.room);
    else {
      next.add(detail.room);
      // Deux pièces au plus (fusion) : la plus ancienne sélection sort.
      if (next.size > 2) next.delete(next.values().next().value as number);
    }
    this._set({ rooms: next, action: undefined });
  }

  /** Ligne de division déplacée sur la carte. */
  onSplitChange(shape: Shape): void {
    this._splitLine = shape;
  }

  /** Ligne de division supprimée : division abandonnée. */
  onSplitDelete(): void {
    this._set({ splitLine: undefined, action: undefined });
  }

  // --- Pièces -------------------------------------------------------------

  private _room(id: number) {
    return this._host.model?.rooms.find((r) => r.id === id);
  }

  private _startAction(action: RoomAction): void {
    this._roomAction = action;
    this._deps.message(undefined);
    const [id] = [...this._rooms];
    if (action === "rename") this._name = this._room(id)?.name ?? "";
    if (action === "split") {
      const room = this._room(id);
      if (room) this._splitLine = { ...lineAround(room.x, room.y, 2000, "split"), style: "split" };
    } else {
      this._splitLine = undefined;
    }
  }

  private async _applyRoom(): Promise<void> {
    if (!this._host.hass || !this._host.device) return;
    const ids = [...this._rooms];
    let edit: RoomEdit | undefined;
    if (this._roomAction === "rename" && this._name.trim()) edit = { op: "rename", segment: ids[0], name: this._name.trim() };
    if (this._roomAction === "merge" && ids.length === 2) edit = { op: "merge", segments: ids };
    if (this._roomAction === "split" && this._splitLine) edit = { op: "split", segment: ids[0], line: normalized(this._splitLine) };
    if (!edit) return;
    // Étage fixé maintenant : la carte peut changer pendant l'attente de la sauvegarde.
    const mapId = this._deps.mapId();
    let confirmed = true;
    const ok = await this._deps.act(async () => {
      let res;
      try {
        res = await editRooms(this._host.hass!, this._host.device!.entry_id, edit!, false, mapId);
      } catch (err) {
        // Sauvegarde du robot impossible : l'utilisateur décide de continuer ou non.
        if ((err as { code?: string }).code !== "backup_failed" || !confirm(this._deps.t("backup_failed_confirm", { error: errorText(err) }))) throw err;
        res = await editRooms(this._host.hass!, this._host.device!.entry_id, edit!, true, mapId);
      }
      // Nom : envoi asynchrone, confirmé seulement par l'accusé de réception du robot.
      confirmed = res?.confirmed !== false;
    }, this._deps.t("room_sent"));
    if (ok && !confirmed) this._deps.message({ text: this._deps.t("saved_unconfirmed") });
    if (ok) {
      this._roomAction = undefined;
      this._splitLine = undefined;
      this._rooms = EMPTY_SELECTION;
    }
  }

  // --- Ordre de nettoyage -------------------------------------------------

  /** Modèle qui gère un ordre de pièces (bascule « Ordre de nettoyage » ou rang par pièce). */
  private get _orderSupported(): boolean {
    const entities = this._host.device?.entities;
    return !!entities?.switch?.cleaning_sequence || Object.keys(entities?.select ?? {}).some((k) => /^room_\d+_order$/.test(k));
  }

  private _startOrdering(): void {
    if (!this._deps.floorSelected()) return;
    this._ordering = true;
    this._picked = [];
    this._rooms = EMPTY_SELECTION;
    this._roomAction = undefined;
    this._splitLine = undefined;
    this._deps.message(undefined);
  }

  private _cancelOrdering(): void {
    this._ordering = false;
    this._picked = [];
  }

  /** Toutes les pièces envoyées : celles touchées d'abord, les autres ensuite dans leur ordre actuel. */
  private async _saveOrder(): Promise<void> {
    if (!this._host.model || !this._picked.length || !this._deps.floorSelected()) return;
    const ids = completeOrder(this._picked, this._host.model.rooms);
    if (!(await this._deps.settingCall({ setting: "cleaning_sequence", segments: ids }))) return;
    this._deps.message({ text: this._deps.t("order_saved") });
    this._orderPending = { ids, until: Date.now() + SYNC_TIMEOUT };
    this._ordering = false;
    this._picked = [];
  }

  private _orderNames(ids: readonly number[]): string {
    return ids.map((id, i) => `${i + 1}. ${this._room(id)?.name ?? `#${id}`}`).join(" → ");
  }

  private _renderOrdering() {
    return html`
      <div class="hint">${this._deps.t("order_hint")}</div>
      ${renderRoomButtons(this._host.model?.rooms ?? [], this._memo(this._picked).set, this._deps.t("order_title"), (detail) => this.onMapTap(detail))}
      <div class="title" role="status" aria-live="polite">${this._picked.length ? this._orderNames(this._picked) : nothing}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${this._deps.busy() || !this._picked.length} @click=${() => this._saveOrder()}>${this._deps.t("save")}</button>
        <button class="btn" @click=${() => this._cancelOrdering()}>${this._deps.t("cancel")}</button>
      </div>
    `;
  }

  /** Ordre actuel du robot (rangs de la carte) et bouton pour le changer. */
  private _renderOrderSummary() {
    const ranked = (this._host.model?.rooms ?? []).filter((r) => r.order > 0).sort((a, b) => a.order - b.order);
    return html`<div class="row-label group">${this._deps.t("order_title")}</div>
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${ranked.length ? this._orderNames(ranked.map((r) => r.id)) : this._deps.t("order_none")}</span>
        <button class="btn outline" ?disabled=${this._deps.busy()} @click=${() => this._startOrdering()}>${this._deps.t("order_set")}</button>
      </div>
      ${this._host.device?.entities.switch?.cleaning_sequence ? html`<div class="list">${this._deps.control("switch", "cleaning_sequence")}</div>` : nothing}`;
  }

  /** Contenu de l'outil Pièces. */
  render() {
    if (this._ordering) return this._renderOrdering();
    const ids = [...this._rooms];
    const names = ids.map((id) => this._room(id)?.name ?? `#${id}`).join(" + ");
    const action = this._roomAction;
    return html`
      <div class="hint">${ids.length ? names : this._deps.t("rooms_hint")}</div>
      ${action === "split" ? nothing : renderRoomButtons(this._host.model?.rooms ?? [], this._rooms, this._deps.t("tool_rooms"), (detail) => this.onMapTap(detail))}
      ${ids.length
        ? html`<div class="actions">
            ${ids.length === 1
              ? html`<button class="btn ${action === "rename" ? "primary" : ""}" @click=${() => this._startAction("rename")}>${this._deps.t("rename")}</button>
                  <button class="btn ${action === "split" ? "primary" : ""}" @click=${() => this._startAction("split")}>${this._deps.t("split")}</button>`
              : html`<button class="btn ${action === "merge" ? "primary" : ""}" @click=${() => this._startAction("merge")}>${this._deps.t("merge")}</button>`}
          </div>`
        : nothing}
      ${action === "rename"
        ? html`<input type="text" aria-label=${this._deps.t("rename")} .value=${this._name} @input=${(e: Event) => (this._name = (e.target as HTMLInputElement).value)} />`
        : nothing}
      ${action === "split" ? html`<div class="hint">${this._deps.t("split_hint")}</div>` : nothing}
      ${action === "merge" ? html`<div class="hint">${this._deps.t("merge_hint", { rooms: names })}</div>` : nothing}
      ${action
        ? html`<div class="actions">
            <button class="btn primary big" ?disabled=${this._deps.busy() || (action === "rename" && (!this._name.trim() || this._name.trim() === this._room(ids[0])?.name))} @click=${() => this._applyRoom()}>${this._deps.t("apply")}</button>
            <button class="btn" @click=${() => this._startAction(undefined)}>${this._deps.t("cancel")}</button>
          </div>`
        : nothing}
      ${ids.length === 1 && !action
        ? // Réglages par pièce : entités room_N du robot, qui suivent l'étage SÉLECTIONNÉ sur le
          // robot ; sur un autre étage, elles viseraient la pièce de même numéro de celui-ci.
          this._deps.onSelectedFloor()
          ? this._renderRoomSettings(ids[0])
          : html`<div class="hint">${this._deps.t("floor_not_selected")}</div>`
        : nothing}
      ${!action ? this._renderHiddenRooms() : nothing}
      ${!ids.length ? this._renderRoomOptions() : nothing}
      <div class="hint">${this._deps.t("rooms_safety")}</div>
    `;
  }

  /** Envoi d'un réglage de pièce : refusé, la valeur gardée en attente est abandonnée
   *  (sinon l'interface afficherait la valeur refusée et un clic suivant repartirait d'elle). */
  private _sendRoomSetting(pending: RoomPending, setting: RoomSetting): void {
    this._roomPending = pending;
    this._deps.settingCall(setting).then((ok) => {
      if (!ok && this._roomPending === pending) this._roomPending = undefined;
    });
  }

  /** Valeurs de départ : dernières envoyées si la carte ne les reflète pas encore, sinon la carte. */
  private _roomState() {
    const p = this._roomPending;
    if (p && Date.now() < p.until) return p;
    const rooms = this._host.model?.rooms ?? [];
    return {
      hidden: new Set(rooms.filter((r) => r.hidden).map((r) => r.id)),
      floors: new Map(rooms.map((r) => [r.id, [r.floorMaterial, r.floorDirection] as [number, number | null]])),
      until: 0,
    };
  }

  /** Masquer / afficher une pièce (liste complète des pièces masquées envoyée). */
  private _toggleHidden(room: number): void {
    if (!this._deps.floorSelected()) return;
    const state = this._roomState();
    const hidden = new Set(state.hidden);
    hidden.has(room) ? hidden.delete(room) : hidden.add(room);
    this._sendRoomSetting({ ...state, hidden, until: Date.now() + SYNC_TIMEOUT }, { setting: "hidden_segments", segments: [...hidden] });
  }

  /** Type de sol d'une pièce ; les autres pièces gardent le leur. */
  private _setFloor(room: number, material: number, direction: number | null): void {
    if (!this._deps.floorSelected()) return;
    const state = this._roomState();
    const floors = new Map(state.floors);
    floors.set(room, [material, direction]);
    const map: Record<string, number[]> = {};
    for (const [id, [m, d]] of floors) if (m) map[String(id)] = [m, d ?? 0];
    this._sendRoomSetting({ ...state, floors, until: Date.now() + SYNC_TIMEOUT }, { setting: "floor_material", material: map });
  }

  /**
   * Pièces masquées : absentes de la carte et des boutons de pièces, donc impossibles à
   * sélectionner ; cette liste est le seul moyen de les ré-afficher depuis l'interface.
   */
  private _renderHiddenRooms() {
    if (!this._deps.cap("segment_visibility")) return nothing;
    const hidden = this._roomState().hidden;
    const rooms = (this._host.model?.rooms ?? []).filter((r) => hidden.has(r.id));
    if (!rooms.length) return nothing;
    return html`<div class="row-label group">${this._deps.t("hidden_rooms")}</div>
      <div class="actions">
        ${rooms.map(
          (r) =>
            html`<button class="btn outline" ?disabled=${this._deps.busy()} @click=${() => this._toggleHidden(r.id)}>
              ${this._deps.t("show_room", { room: r.name || `#${r.id}` })}
            </button>`,
        )}
      </div>`;
  }

  private _renderRoomExtras(room: number) {
    const r = this._host.model?.rooms.find((x) => x.id === room);
    if (!r) return nothing;
    // Valeurs affichées = dernières envoyées tant que la carte ne les reflète pas.
    const state = this._roomState();
    const hidden = state.hidden.has(room);
    const [floorMaterial, floorDirection] = state.floors.get(room) ?? [r.floorMaterial, r.floorDirection];
    const floors: Array<[number, StringKey]> = [
      [0, "floor_none"],
      [1, "floor_wood"],
      [2, "floor_tile"],
    ];
    return html`
      <div class="list">
        ${this._deps.control("select", `room_${room}_name`, this._deps.t("room_type"))}
        ${this._deps.cap("segment_visibility")
          ? html`<div class="item">
              <div class="grow title">${this._deps.t("hide_room")}</div>
              ${renderSwitch(hidden, () => this._toggleHidden(room), this._deps.t("hide_room"))}
            </div>`
          : nothing}
      </div>
      ${this._deps.cap("floor_material")
        ? html`${renderChoice(
            nothing,
            this._deps.t("floor_type"),
            floors.map(([v, k]) => ({ value: v, label: this._deps.t(k) })),
            floorMaterial,
            (m) => this._setFloor(room, m, floorDirection),
          )}
          ${floorMaterial === 1 && this._deps.cap("floor_direction_cleaning")
            ? renderChoice(
                nothing,
                this._deps.t("floor_direction"),
                [
                  { value: 0, label: this._deps.t("floor_horizontal") },
                  { value: 90, label: this._deps.t("floor_vertical") },
                ],
                floorDirection ?? 0,
                (d) => this._setFloor(room, 1, d),
              )
            : nothing}`
        : nothing}
    `;
  }

  /** Réglages propres à une pièce (mode personnalisé de l'appareil). */
  private _renderRoomSettings(room: number) {
    // Réglages présents selon le modèle (serpillière, lavage…) : affichés seulement s'ils existent.
    const controls = ROOM_SELECTS.map((k) => this._deps.control("select", `room_${room}_${k}`)).filter((c) => c !== nothing);
    return html`
      ${this._renderRoomExtras(room)}
      <div class="row-label group">${this._deps.t("room_settings")}</div>
      ${controls.length ? html`<div class="list">${controls}</div>` : html`<div class="hint">${this._deps.t("room_settings_off")}</div>`}
      <div class="list">${this._deps.control("switch", "customized_cleaning")}</div>
    `;
  }

  /** Options générales des pièces : réglages personnalisés, ordre, étages. */
  private _renderRoomOptions() {
    // La bascule « Ordre de nettoyage » est rangée avec l'ordre (elle suffit à le rendre disponible).
    return html`${this._orderSupported ? this._renderOrderSummary() : nothing}<div class="list">
      ${this._deps.control("switch", "customized_cleaning")}
      ${this._deps.control("select", "selected_map")}
    </div>`;
  }
}
