// <dc-editor-section> : édition de la carte du robot.
// - Zones interdites, zones sans serpillière, murs virtuels : formes éditables,
//   enregistrées en bloc (l'état précédent est sauvegardé dans HA).
// - Pièces : renommer, fusionner, diviser.

import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import {
  callDreame,
  isDisplayedFloorSelected,
  editRooms,
  errorText,
  isAdmin,
  listHistory,
  restoreSnapshot,
  saveMapObjects,
  saveRestrictions,
  type MapObjects,
  type Restrictions,
  type RoomEdit,
  type Snapshot,
} from "../api";
import { icon, mdiContentSave, mdiHistory, mdiPlus, mdiUndo } from "../icons";
import type { MapTapDetail } from "../map/map-view";
import type { CarpetInfo, MapModel, Polygon } from "../map/model";
import { lineAround, newShapeId, normalized, rectAround, type Shape, type ShapeStyle } from "../map/shapes";
import { entityLabel, isUsable, renderEntityControl } from "./entity-controls";
import type { DcMapsPanel, PreviewDetail } from "./maps-panel";
import "./maps-panel";
import { formatDateTime } from "./format";
import { EMPTY_SELECTION, SectionBase, type MapState } from "./section";
import { renderChoice, renderSwitch } from "./widgets";
import type { StringKey } from "../i18n";
import { sectionStyles } from "./styles";

type Tool = "no-go" | "no-mop" | "wall" | "carpet" | "threshold" | "furniture" | "curtain" | "rooms" | "maps";

/** Types de meubles proposés à l'ajout, avec une taille par défaut (mm). */
const FURNITURE_TYPES: Array<{ type: number; label: StringKey; w: number; h: number }> = [
  { type: 1, label: "fur_single_bed", w: 900, h: 2000 },
  { type: 2, label: "fur_double_bed", w: 1600, h: 2000 },
  { type: 3, label: "fur_armchair", w: 800, h: 800 },
  { type: 4, label: "fur_sofa2", w: 1500, h: 900 },
  { type: 5, label: "fur_sofa3", w: 2100, h: 900 },
  { type: 6, label: "fur_dining_table", w: 1600, h: 900 },
  { type: 8, label: "fur_coffee_table", w: 1100, h: 600 },
  { type: 9, label: "fur_toilet", w: 400, h: 700 },
  { type: 11, label: "fur_pet_bed", w: 700, h: 600 },
  { type: 12, label: "fur_food_bowl", w: 300, h: 300 },
  { type: 14, label: "fur_fridge", w: 700, h: 700 },
  { type: 15, label: "fur_washing_machine", w: 600, h: 600 },
  { type: 18, label: "fur_tv_cabinet", w: 1800, h: 450 },
  { type: 21, label: "fur_wardrobe", w: 1500, h: 600 },
  { type: 26, label: "fur_table", w: 1200, h: 700 },
];
type RoomAction = "rename" | "split" | "merge" | undefined;

/** Délai pendant lequel on attend que la carte reflète un enregistrement (ms). */
const SYNC_TIMEOUT = 20000;
const NO_SHAPES: Shape[] = [];

const bbox = (poly: Polygon): [number, number, number, number] => {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

type Quad = [number, number, number, number];

const shapesFromRestrictions = (r: Restrictions): Shape[] => [
  ...r.zones.map((p): Shape => ({ id: newShapeId(), kind: "rect", style: "no-go", points: p.slice(0, 4) as Quad })),
  ...r.no_mops.map((p): Shape => ({ id: newShapeId(), kind: "rect", style: "no-mop", points: p.slice(0, 4) as Quad })),
  ...r.walls.map((p): Shape => ({ id: newShapeId(), kind: "line", style: "wall", points: p.slice(0, 4) as Quad })),
];

const shapesFromModel = (model: MapModel): Shape[] => [
  ...shapesFromRestrictions({ zones: model.noGo.map(bbox), no_mops: model.noMop.map(bbox), walls: model.walls }),
  ...(model.carpets ?? []).map((p): Shape => ({ id: newShapeId(), kind: "rect", style: "carpet", points: bbox(p) })),
  ...(model.virtualThresholds ?? []).map((l): Shape => ({ id: newShapeId(), kind: "line", style: "threshold", points: l.slice(0, 4) as Quad })),
  ...(model.curtains ?? []).map((l): Shape => ({ id: newShapeId(), kind: "line", style: "curtain", points: l.slice(0, 4) as Quad })),
  ...model.furnitures.map(
    (f): Shape => ({
      id: newShapeId(),
      kind: "rect",
      style: "furniture",
      points: [f.x - f.width / 2, f.y - f.height / 2, f.x + f.width / 2, f.y + f.height / 2].map(Math.round) as Quad,
      meta: { type: f.type, angle: f.angle, scale: f.scale, segmentId: f.segmentId, furnitureId: f.furnitureId, editType: f.editType },
    }),
  ),
];

/** Meubles au format du service vacuum_set_furniture (expérimental). */
const furnituresOf = (shapes: Shape[]) =>
  shapes
    .filter((s) => s.style === "furniture")
    .map((s) => {
      const [x0, y0, x1, y1] = normalized(s);
      const m = s.meta ?? {};
      return [m.furnitureId ?? -1, m.type ?? 4, m.segmentId ?? 0, x1 - x0, y1 - y0, Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), m.angle ?? 0, m.scale ?? 1, m.editType ?? 0, 1];
    });

/** Tapis et seuils : envoyés par les services dédiés (modèles compatibles). */
const extrasOf = (shapes: Shape[]) => ({
  carpets: shapes.filter((s) => s.style === "carpet").map(normalized),
  thresholds: shapes.filter((s) => s.style === "threshold").map(normalized),
  curtains: shapes.filter((s) => s.style === "curtain").map(normalized),
  furnitures: furnituresOf(shapes),
});

const toRestrictions = (shapes: Shape[]): Restrictions => {
  const of = (style: ShapeStyle) => shapes.filter((s) => s.style === style).map(normalized);
  return { walls: of("wall"), zones: of("no-go"), no_mops: of("no-mop") };
};

const RESTRICTION_STYLES: ShapeStyle[] = ["no-go", "no-mop", "wall"];

const sameRestrictions = (a: Restrictions, b: Restrictions) => JSON.stringify(a) === JSON.stringify(b);

@customElement("dc-editor-section")
export class DcEditorSection extends SectionBase {
  @state() private _tool: Tool = "no-go";
  @state() private _shapes: Shape[] = [];
  @state() private _dirty = false;
  @state() private _busy = false;
  @state() private _message?: { text: string; error?: boolean };
  @state() private _history?: Snapshot[];
  @state() private _rooms: ReadonlySet<number> = EMPTY_SELECTION;
  @state() private _roomAction: RoomAction;
  @state() private _name = "";
  @state() private _splitLine?: Shape;
  @state() private _preview?: PreviewDetail;

  /** Dernier état envoyé, en attente d'apparaître sur la carte. */
  private _pending?: { data: Restrictions; until: number };
  /** Étage (carte enregistrée) sur lequel portent les formes et la sélection affichées. */
  private _mapId?: number;
  /**
   * Pièces masquées et sols envoyés, le temps que la carte les reflète : deux clics rapides
   * partent de la dernière valeur envoyée, pas de la carte pas encore à jour.
   */
  private _roomPending?: { hidden: Set<number>; floors: Map<number, [number, number | null]>; until: number };

  isDirty(): boolean {
    return this._dirty;
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("model") && this.model && this._mapId !== undefined && this.model.floorId !== this._mapId) {
      // Autre étage (changé, carte choisie) : les modifications et la sélection en cours
      // portaient sur l'ancien, elles ne doivent pas être appliquées à celui-ci.
      if (this._dirty) this._message = { text: this.t("edit_map_changed"), error: true };
      this._dirty = false;
      this._pending = undefined;
      this._history = undefined;
      this._shapes = [];
      this._rooms = EMPTY_SELECTION;
      this._roomAction = undefined;
      this._splitLine = undefined;
      this._roomPending = undefined;
    }
    if (changed.has("model") && this.model) this._mapId = this.model.floorId;
    if (changed.has("model") && this.model && !this._dirty) {
      const fromModel = toRestrictions(shapesFromModel(this.model));
      if (this._pending && Date.now() < this._pending.until && !sameRestrictions(fromModel, this._pending.data)) return;
      this._pending = undefined;
      const same = sameRestrictions(fromModel, toRestrictions(this._shapes)) &&
        JSON.stringify(extrasOf(shapesFromModel(this.model))) === JSON.stringify(extrasOf(this._shapes));
      if (!same) this._shapes = shapesFromModel(this.model);
    }
  }

  private get _mopSupported(): boolean {
    return this.vacuum?.attributes.water_volume !== undefined;
  }

  /** Tableau de formes stable tant que la ligne de division ne change pas (pas de redessin à chaque hass). */
  private _splitShapes: { line?: Shape; shapes: Shape[] } = { shapes: [] };

  mapState(): MapState {
    if (this._tool === "maps") {
      return { shapes: NO_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false, override: this._preview };
    }
    if (this._tool === "rooms") {
      const line = this._splitLine;
      if (this._splitShapes.line !== line) this._splitShapes = { line, shapes: line ? [line] : NO_SHAPES };
      return { shapes: this._splitShapes.shapes, selected: this._rooms, hideRestrictions: false };
    }
    return { shapes: this._shapes, selected: EMPTY_SELECTION, hideRestrictions: true };
  }

  onMapTap(detail: MapTapDetail): void {
    if (this._tool !== "rooms" || !detail.room || this._roomAction === "split") return;
    const next = new Set(this._rooms);
    if (next.has(detail.room)) next.delete(detail.room);
    else {
      next.add(detail.room);
      // Deux pièces au plus (fusion) : la plus ancienne sélection sort.
      if (next.size > 2) next.delete(next.values().next().value as number);
    }
    this._rooms = next;
    this._roomAction = undefined;
  }

  onShapeChange(shape: Shape): void {
    if (shape.style === "split") {
      this._splitLine = shape;
      return;
    }
    this._shapes = this._shapes.map((s) => (s.id === shape.id ? shape : s));
    this._dirty = true;
  }

  onShapeDelete(shape: Shape): void {
    if (shape.style === "split") {
      this._splitLine = undefined;
      this._roomAction = undefined;
      return;
    }
    this._shapes = this._shapes.filter((s) => s.id !== shape.id);
    this._dirty = true;
  }

  onOverrideClose(): void {
    this.renderRoot.querySelector<DcMapsPanel>("dc-maps-panel")?.clearPreview();
    this._preview = undefined;
  }

  /** Depuis le menu de la carte : outil Pièces avec cette pièce sélectionnée. */
  openRoom(id: number): void {
    this._setTool("rooms");
    this._rooms = new Set([id]);
  }

  private _setTool(tool: Tool): void {
    this._tool = tool;
    this._preview = undefined;
    this._rooms = EMPTY_SELECTION;
    this._roomAction = undefined;
    this._splitLine = undefined;
    this._message = undefined;
  }

  @state() private _furnitureType = 4;

  private _add(): void {
    if (!this.mapView) return;
    const [x, y] = this.mapView.centerMm();
    if (this._tool === "furniture") {
      const def = FURNITURE_TYPES.find((f) => f.type === this._furnitureType)!;
      const [sx, sy] = this.model ? this.model.toScreen(x, y) : [0, 0];
      const segmentId = this.model?.roomAt(sx, sy) ?? 0;
      this._shapes = [
        ...this._shapes,
        {
          id: newShapeId(),
          kind: "rect",
          style: "furniture",
          points: [x - def.w / 2, y - def.h / 2, x + def.w / 2, y + def.h / 2].map(Math.round) as Quad,
          meta: { type: def.type, angle: 0, scale: 1, segmentId, furnitureId: -1, editType: 0 },
        },
      ];
      this._dirty = true;
      return;
    }
    const line = this._tool === "wall" || this._tool === "threshold" || this._tool === "curtain";
    const shape = line ? lineAround(x, y, 1000, this._tool as ShapeStyle) : rectAround(x, y, 1000, this._tool as ShapeStyle);
    this._shapes = [...this._shapes, shape];
    this._dirty = true;
  }

  private _discard(): void {
    if (this.model) this._shapes = shapesFromModel(this.model);
    this._dirty = false;
    this._message = undefined;
  }

  private async _run(action: () => Promise<unknown>, success: string): Promise<boolean> {
    this._busy = true;
    this._message = undefined;
    try {
      await action();
      this._message = { text: success };
      return true;
    } catch (err) {
      this._message = { text: this.t("error_prefix", { error: errorText(err, this.hass) }), error: true };
      return false;
    } finally {
      this._busy = false;
    }
  }

  private async _save(): Promise<void> {
    if (!this.hass || !this.device) return;
    if (this.model && this._mapId !== this.model.floorId) {
      this._message = { text: this.t("edit_map_changed"), error: true };
      return;
    }
    // Le backend n'écrit que des zones droites : celles en biais seraient redressées.
    if (this.model?.angledZones && !confirm(this.t("angled_zones_confirm"))) return;
    const data = toRestrictions(this._shapes);
    const before = this.model ? extrasOf(shapesFromModel(this.model)) : undefined;
    const extras = extrasOf(this._shapes);
    const changed = (k: keyof ReturnType<typeof extrasOf>) => !!before && JSON.stringify(before[k]) !== JSON.stringify(extras[k]);
    // Meubles et rideaux : fonction non testée sur un vrai robot, confirmation explicite.
    if ((changed("furnitures") || changed("curtains")) && !confirm(this.t("experimental_confirm"))) return;
    const objects: MapObjects = {
      ...(changed("furnitures") ? { furnitures: extras.furnitures } : {}),
      ...(changed("curtains") ? { curtains: extras.curtains } : {}),
      ...(changed("carpets") ? { carpets: extras.carpets } : {}),
      ...(changed("thresholds") ? { virtual_thresholds: extras.thresholds } : {}),
    };
    this._busy = true;
    this._message = undefined;
    let zonesSaved = false;
    try {
      const res = await saveRestrictions(this.hass, this.device.entry_id, data, this._mapId);
      zonesSaved = true;
      if (Object.keys(objects).length) await this._saveObjects(objects);
      // Zones envoyées sans retour du robot pour l'instant : ce n'est pas une erreur.
      this._message = { text: res?.confirmed === false ? this.t("saved_unconfirmed") : this.t("saved") };
      this._pending = { data, until: Date.now() + SYNC_TIMEOUT };
      this._dirty = false;
      this._history = undefined;
    } catch (err) {
      const text = errorText(err, this.hass);
      // Écriture partielle : dire précisément ce qui est déjà sur le robot.
      this._message = { text: zonesSaved ? this.t("saved_partial", { error: text }) : this.t("error_prefix", { error: text }), error: true };
      if (zonesSaved) this._pending = { data, until: Date.now() + SYNC_TIMEOUT };
    } finally {
      this._busy = false;
    }
  }

  /** Tapis, seuils, meubles, rideaux ; sauvegarde du robot impossible : l'utilisateur décide. */
  private async _saveObjects(objects: MapObjects): Promise<void> {
    try {
      await saveMapObjects(this.hass!, this.device!.entry_id, objects, this._mapId);
    } catch (err) {
      if ((err as { code?: string }).code !== "backup_failed" || !confirm(this.t("backup_failed_confirm", { error: errorText(err) }))) throw err;
      await saveMapObjects(this.hass!, this.device!.entry_id, objects, this._mapId, true);
    }
  }

  private async _toggleHistory(): Promise<void> {
    if (this._history) {
      this._history = undefined;
      return;
    }
    if (!this.hass || !this.device) return;
    const ok = await this._run(async () => {
      this._history = await listHistory(this.hass!, this.device!.entry_id);
    }, "");
    if (ok) this._message = undefined;
  }

  private async _restore(snapshot: Snapshot): Promise<void> {
    if (!this.hass || !this.device) return;
    if (this._dirty && !confirm(this.t("restore_discard_confirm"))) return;
    let confirmed = true;
    const ok = await this._run(async () => {
      confirmed = (await restoreSnapshot(this.hass!, this.device!.entry_id, snapshot.id))?.confirmed !== false;
    }, this.t("restored"));
    if (ok) {
      // Zones envoyées mais sans accusé de réception du robot : le dire, pas « Restauré ».
      if (!confirmed) this._message = { text: this.t("saved_unconfirmed") };
      this._pending = { data: snapshot.data, until: Date.now() + SYNC_TIMEOUT };
      this._dirty = false;
      this._history = undefined;
      // Seuls zones et murs sont restaurés : tapis, seuils, meubles… restent ceux de la carte.
      const others = (this.model ? shapesFromModel(this.model) : this._shapes).filter((s) => !RESTRICTION_STYLES.includes(s.style));
      this._shapes = [...shapesFromRestrictions(snapshot.data), ...others];
    }
  }

  // --- Pièces -------------------------------------------------------------

  private _room(id: number) {
    return this.model?.rooms.find((r) => r.id === id);
  }

  private _startAction(action: RoomAction): void {
    this._roomAction = action;
    this._message = undefined;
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
    if (!this.hass || !this.device) return;
    const ids = [...this._rooms];
    let edit: RoomEdit | undefined;
    if (this._roomAction === "rename" && this._name.trim()) edit = { op: "rename", segment: ids[0], name: this._name.trim() };
    if (this._roomAction === "merge" && ids.length === 2) edit = { op: "merge", segments: ids };
    if (this._roomAction === "split" && this._splitLine) edit = { op: "split", segment: ids[0], line: normalized(this._splitLine) };
    if (!edit) return;
    const ok = await this._run(async () => {
      try {
        await editRooms(this.hass!, this.device!.entry_id, edit!, false, this._mapId);
      } catch (err) {
        // Sauvegarde du robot impossible : l'utilisateur décide de continuer ou non.
        if ((err as { code?: string }).code !== "backup_failed" || !confirm(this.t("backup_failed_confirm", { error: errorText(err) }))) throw err;
        await editRooms(this.hass!, this.device!.entry_id, edit!, true, this._mapId);
      }
    }, this.t("room_sent"));
    if (ok) {
      this._roomAction = undefined;
      this._splitLine = undefined;
      this._rooms = EMPTY_SELECTION;
    }
  }

  private _renderRooms() {
    const ids = [...this._rooms];
    const names = ids.map((id) => this._room(id)?.name ?? `#${id}`).join(" + ");
    const action = this._roomAction;
    return html`
      <div class="hint">${ids.length ? names : this.t("rooms_hint")}</div>
      ${ids.length
        ? html`<div class="actions">
            ${ids.length === 1
              ? html`<button class="btn ${action === "rename" ? "primary" : ""}" @click=${() => this._startAction("rename")}>${this.t("rename")}</button>
                  <button class="btn ${action === "split" ? "primary" : ""}" @click=${() => this._startAction("split")}>${this.t("split")}</button>`
              : html`<button class="btn ${action === "merge" ? "primary" : ""}" @click=${() => this._startAction("merge")}>${this.t("merge")}</button>`}
          </div>`
        : nothing}
      ${action === "rename"
        ? html`<input type="text" aria-label=${this.t("rename")} .value=${this._name} @input=${(e: Event) => (this._name = (e.target as HTMLInputElement).value)} />`
        : nothing}
      ${action === "split" ? html`<div class="hint">${this.t("split_hint")}</div>` : nothing}
      ${action === "merge" ? html`<div class="hint">${this.t("merge_hint", { rooms: names })}</div>` : nothing}
      ${action
        ? html`<div class="actions">
            <button class="btn primary big" ?disabled=${this._busy} @click=${this._applyRoom}>${this.t("apply")}</button>
            <button class="btn" @click=${() => this._startAction(undefined)}>${this.t("cancel")}</button>
          </div>`
        : nothing}
      ${ids.length === 1 && !action ? this._renderRoomSettings(ids[0]) : nothing}
      ${!ids.length ? this._renderRoomOptions() : nothing}
      <div class="hint">${this.t("rooms_safety")}</div>
    `;
  }

  /** Contrôle d'une entité de l'appareil par clé, si elle est utilisable. */
  private _control(platform: string, key: string, label?: string) {
    const id = this.device?.entities[platform]?.[key];
    const obj = id ? this.hass?.states[id] : undefined;
    if (!this.hass || !isUsable(obj)) return nothing;
    return renderEntityControl(this.hass, obj, label ?? entityLabel(obj, this.device?.name));
  }

  private _cap(name: string): boolean {
    return !!this.device?.capabilities?.[name];
  }

  private async _vacuumCall(service: string, data: Record<string, unknown>): Promise<boolean> {
    const vac = this.vacuum?.entity_id;
    if (!vac || !this.hass) return false;
    return this._run(() => callDreame(this.hass!, service, vac, data), this.t("room_sent"));
  }

  /** Envoi d'un réglage de pièce : refusé, la valeur gardée en attente est abandonnée
   *  (sinon l'interface afficherait la valeur refusée et un clic suivant repartirait d'elle). */
  private _sendRoomSetting(pending: NonNullable<DcEditorSection["_roomPending"]>, service: string, data: Record<string, unknown>): void {
    this._roomPending = pending;
    this._vacuumCall(service, data).then((ok) => {
      if (!ok && this._roomPending === pending) this._roomPending = undefined;
    });
  }

  /** Valeurs de départ : dernières envoyées si la carte ne les reflète pas encore, sinon la carte. */
  private _roomState() {
    const p = this._roomPending;
    if (p && Date.now() < p.until) return p;
    const rooms = this.model?.rooms ?? [];
    return {
      hidden: new Set(rooms.filter((r) => r.hidden).map((r) => r.id)),
      floors: new Map(rooms.map((r) => [r.id, [r.floorMaterial, r.floorDirection] as [number, number | null]])),
      until: 0,
    };
  }

  /**
   * Réglage de pièce possible seulement si l'étage affiché est celui sélectionné sur le
   * robot : les actions amont s'appliquent à l'étage sélectionné (et un map_id différent
   * ferait basculer le robot d'étage). Sinon, message et rien n'est envoyé.
   */
  private _floorSelected(): boolean {
    if (isDisplayedFloorSelected(this.model?.floorId, this.vacuum)) return true;
    this._message = { text: this.t("floor_not_selected"), error: true };
    return false;
  }

  /** Masquer / afficher une pièce (liste complète des pièces masquées envoyée). */
  private _toggleHidden(room: number): void {
    if (!this._floorSelected()) return;
    const state = this._roomState();
    const hidden = new Set(state.hidden);
    hidden.has(room) ? hidden.delete(room) : hidden.add(room);
    this._sendRoomSetting({ ...state, hidden, until: Date.now() + SYNC_TIMEOUT }, "vacuum_set_hidden_segments", { segments: [...hidden] });
  }

  /** Type de sol d'une pièce ; les autres pièces gardent le leur. */
  private _setFloor(room: number, material: number, direction: number | null): void {
    if (!this._floorSelected()) return;
    const state = this._roomState();
    const floors = new Map(state.floors);
    floors.set(room, [material, direction]);
    const map: Record<string, number[]> = {};
    for (const [id, [m, d]] of floors) if (m) map[String(id)] = [m, d ?? 0];
    this._sendRoomSetting({ ...state, floors, until: Date.now() + SYNC_TIMEOUT }, "vacuum_set_floor_material", { material: map });
  }

  private _renderRoomExtras(room: number) {
    const r = this.model?.rooms.find((x) => x.id === room);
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
        ${this._control("select", `room_${room}_name`, this.t("room_type"))}
        ${this._cap("segment_visibility")
          ? html`<div class="item">
              <div class="grow title">${this.t("hide_room")}</div>
              ${renderSwitch(hidden, () => this._toggleHidden(room), this.t("hide_room"))}
            </div>`
          : nothing}
      </div>
      ${this._cap("floor_material")
        ? html`${renderChoice(
            nothing,
            this.t("floor_type"),
            floors.map(([v, k]) => ({ value: v, label: this.t(k) })),
            floorMaterial,
            (m) => this._setFloor(room, m, floorDirection),
          )}
          ${floorMaterial === 1 && this._cap("floor_direction_cleaning")
            ? renderChoice(
                nothing,
                this.t("floor_direction"),
                [
                  { value: 0, label: this.t("floor_horizontal") },
                  { value: 90, label: this.t("floor_vertical") },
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
    const keys = [
      "suction_level",
      "water_volume",
      "mop_pad_humidity",
      "cleaning_times",
      "cleaning_mode",
      "cleaning_route",
      "custom_mopping_route",
      "mop_pressure",
      "mop_temperature",
      "order",
    ];
    const controls = keys.map((k) => this._control("select", `room_${room}_${k}`)).filter((c) => c !== nothing);
    return html`
      ${this._renderRoomExtras(room)}
      <div class="row-label group">${this.t("room_settings")}</div>
      ${controls.length ? html`<div class="list">${controls}</div>` : html`<div class="hint">${this.t("room_settings_off")}</div>`}
      <div class="list">${this._control("switch", "customized_cleaning")}</div>
    `;
  }

  /** Options générales des pièces : réglages personnalisés, ordre, étages. */
  private _renderRoomOptions() {
    return html`<div class="list">
      ${this._control("switch", "customized_cleaning")} ${this._control("switch", "cleaning_sequence")}
      ${this._control("select", "selected_map")}
    </div>`;
  }

  // --- Zones et murs ------------------------------------------------------

  private _renderRestrictions() {
    const count = this._shapes.filter((s) => s.style === this._tool).length;
    const addLabels: Partial<Record<Tool, string>> = {
      wall: this.t("add_wall"),
      "no-mop": this.t("add_no_mop"),
      carpet: this.t("add_carpet"),
      threshold: this.t("add_threshold"),
      curtain: this.t("add_curtain"),
      furniture: this.t("add_furniture"),
    };
    const addLabel = addLabels[this._tool] ?? this.t("add_no_go");
    const experimental = this._tool === "furniture" || this._tool === "curtain";
    return html`
      ${experimental ? html`<div class="message">${this.t("experimental_hint")}</div>` : nothing}
      ${this._tool === "furniture"
        ? html`<div class="item">
            <div class="grow title">${this.t("furniture_type")}</div>
            <select @change=${(e: Event) => (this._furnitureType = Number((e.target as HTMLSelectElement).value))}>
              ${FURNITURE_TYPES.map((f) => html`<option value=${f.type} ?selected=${f.type === this._furnitureType}>${this.t(f.label)}</option>`)}
            </select>
          </div>`
        : nothing}
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count", { count })}</span>
        <button class="btn outline" @click=${this._add}>${icon(mdiPlus, 18)} ${addLabel}</button>
      </div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty || this._busy} @click=${this._save}>${icon(mdiContentSave, 18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${icon(mdiUndo)}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${icon(mdiHistory)}</button>
      </div>
      ${this._history ? this._renderHistory() : nothing}
      ${this._tool === "carpet" ? this._renderCarpets() : nothing}
    `;
  }

  // --- Tapis : type et nettoyage (modèles qui les reconnaissent) ----------------

  /** Pièce où se trouve le tapis : repère pour le retrouver sur la carte. */
  private _carpetRoom(c: CarpetInfo): string {
    const model = this.model;
    if (!model) return "";
    const [sx, sy] = model.toScreen(c.x, c.y);
    const room = model.rooms.find((r) => r.id === model.roomAt(sx, sy));
    return room ? ` · ${room.name}` : "";
  }

  private _renderCarpets() {
    const carpets = this.model?.carpetInfo ?? [];
    const typed = this._cap("carpet_type");
    const cleaned = this._cap("carpet_recognition");
    if (!carpets.length || (!typed && !cleaned)) return nothing;
    const types = [5, 6, 7, ...(this._cap("floor_mats") ? [8] : [])];
    const cleanings = [0, 1, 2, 3, 4, 5, 6];
    const select = (label: string, options: number[], value: number | null, prefix: string, change: (v: number) => void) =>
      html`<label class="item">
        <span class="grow sub">${label}</span>
        <select ?disabled=${this._busy} @change=${(e: Event) => change(Number((e.target as HTMLSelectElement).value))}>
          ${value == null || !options.includes(value) ? html`<option value="" selected disabled>—</option>` : nothing}
          ${options.map((o) => html`<option value=${o} ?selected=${o === value}>${this.t(`${prefix}${o}` as StringKey)}</option>`)}
        </select>
      </label>`;
    return html`
      <div class="row-label group">${this.t("carpets_title")}</div>
      ${carpets.map(
        (c: CarpetInfo, i) => html`<div class="list">
          <div class="item">
            <div class="grow title">${this.t("carpet_n", { n: i + 1 })}${this._carpetRoom(c)}${c.objectType === 0 ? html` <span class="sub">(${this.t("carpet_detected")})</span>` : nothing}</div>
          </div>
          ${typed
            ? select(this.t("carpet_type_label"), types, c.type, "carpet_type_", (v) =>
                this._vacuumCall("vacuum_set_carpet_type", { id: c.id, object_type: c.objectType, carpet_type: v }),
              )
            : nothing}
          ${cleaned
            ? select(this.t("carpet_cleaning_label"), cleanings, c.cleaning, "carpet_cleaning_", (v) =>
                this._vacuumCall("vacuum_set_custom_carpet_cleaning", { id: c.id, object_type: c.objectType, carpet_cleaning: v }),
              )
            : nothing}
        </div>`,
      )}
    `;
  }

  private _renderHistory() {
    const items = this._history ?? [];
    return html`
      <div class="row-label">${this.t("history_title")}</div>
      ${items.length
        ? html`<div class="list">
            ${items.map(
              (s) => html`<div class="item">
                <div class="grow">
                  <div class="title">${formatDateTime(this.hass, s.ts, { dateStyle: "medium", timeStyle: "short" })}</div>
                  <div class="sub">
                    ${this.t("history_counts", { no_go: s.data.zones.length, no_mop: s.data.no_mops.length, walls: s.data.walls.length })}
                  </div>
                </div>
                <button class="btn" ?disabled=${this._busy} @click=${() => this._restore(s)}>${this.t("restore")}</button>
              </div>`,
            )}
          </div>`
        : html`<div class="hint">${this.t("history_empty")}</div>`}
    `;
  }

  render() {
    // Modifier la carte est réservé aux administrateurs (refusé par le serveur sinon).
    if (!isAdmin(this.hass)) return html`<div class="hint center">${this.t("admin_only")}</div>`;
    const tools: Array<[Tool, string]> = [
      ["no-go", this.t("tool_no_go")],
      ...(this._mopSupported ? [["no-mop", this.t("tool_no_mop")] as [Tool, string]] : []),
      ["wall", this.t("tool_wall")],
      ...(this.model?.carpets ? [["carpet", this.t("tool_carpet")] as [Tool, string]] : []),
      ...(this.model?.virtualThresholds ? [["threshold", this.t("tool_threshold")] as [Tool, string]] : []),
      ...(this.model?.furnituresSupported ? [["furniture", this.t("tool_furniture")] as [Tool, string]] : []),
      ...(this.model?.curtains ? [["curtain", this.t("tool_curtain")] as [Tool, string]] : []),
      ["rooms", this.t("tool_rooms")],
      ["maps", this.t("tool_maps")],
    ];
    return html`<div class="block">
      <div class="segmented">
        ${tools.map(
          ([t, label]) =>
            html`<button class=${this._tool === t ? "on" : ""} aria-pressed=${this._tool === t ? "true" : "false"} @click=${() => this._setTool(t)}>${label}</button>`,
        )}
      </div>
      ${this._tool === "maps"
        ? html`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${(e: CustomEvent<PreviewDetail | undefined>) => (this._preview = e.detail)}
          ></dc-maps-panel>`
        : this._tool === "rooms"
          ? this._renderRooms()
          : this._renderRestrictions()}
      ${this._message?.text ? html`<div role="status" aria-live="polite" class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>` : nothing}
    </div>`;
  }

  static styles = sectionStyles;
}
