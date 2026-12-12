// <dc-editor-section> : édition de la carte du robot.
// - Zones interdites, zones sans serpillière, murs virtuels : formes éditables,
//   enregistrées en bloc (l'état précédent est sauvegardé dans HA).
// - Pièces : renommer, fusionner, diviser, ordre de nettoyage (editor-rooms.ts).

import { html, nothing } from "lit";
import { customElement, query, state } from "lit/decorators.js";
import {
  isDisplayedFloorSelected,
  errorText,
  isAdmin,
  listHistory,
  restoreSnapshot,
  saveMapObjects,
  saveRestrictions,
  saveRoomSetting,
  setCleaningZones,
  type MapObjects,
  type Restrictions,
  type RoomSetting,
  type Snapshot,
} from "../api";
import { icon, mdiContentSave, mdiEye, mdiEyeOff, mdiHistory, mdiPlus, mdiUndo } from "../icons";
import type { MapTapDetail } from "../map/map-view";
import type { CarpetInfo } from "../map/model";
import { MAX_ZONE_NAME, zoneKey, zonesOf } from "../map/local-map";
import { lineAround, newShapeId, rectAround, type Shape, type ShapeStyle } from "../map/shapes";
import {
  RESTRICTION_STYLES,
  extrasOf,
  restrictionsChanged,
  sameRestrictions,
  shapesFromModel,
  shapesFromRestrictions,
  toRestrictions,
  type Quad,
} from "./editor-rules";
import { entityLabel, isUsable, renderEntityControl } from "./entity-controls";
import type { DcMapsPanel, PreviewDetail } from "./maps-panel";
import type { DcBackgroundEditor } from "./background-editor";
import "./background-editor";
import "./maps-panel";
import { formatDateTime } from "./format";
import { EMPTY_SELECTION, SectionBase, type MapState } from "./section";
import { RoomsTool } from "./editor-rooms";
import { renderFoldBody, renderFoldHeader, renderMessage } from "./widgets";
import type { StringKey } from "../i18n";
import { sectionStyles } from "./styles";
import { FURNITURE_TYPES } from "../map/furniture-types";

type Tool = "no-go" | "no-mop" | "wall" | "carpet" | "threshold" | "furniture" | "cleaning-zone" | "curtain" | "rooms" | "maps" | "background";

/** Sections de l'onglet : zones dessinées (enregistrées ensemble), carte (pièces, cartes, image de fond). */
type Group = "zones" | "map";
const MAP_TOOLS: readonly Tool[] = ["rooms", "maps", "background"];
const groupOf = (tool: Tool): Group => (MAP_TOOLS.includes(tool) ? "map" : "zones");

/** Délai pendant lequel on attend que la carte reflète un enregistrement (ms). */
const SYNC_TIMEOUT = 20000;
const NO_SHAPES: Shape[] = [];


@customElement("dc-editor-section")
export class DcEditorSection extends SectionBase {
  @state() private _tool: Tool = "no-go";
  /** Section de l'outil ouvert repliée par son titre (les deux sont alors repliées). */
  @state() private _folded = false;
  /** Dernier outil de chaque section : rouvert quand on déplie la section. */
  private _lastTool: Record<Group, Tool> = { zones: "no-go", map: "rooms" };
  @query("dc-background-editor") private _background?: DcBackgroundEditor;
  @state() private _shapes: Shape[] = [];
  @state() private _dirty = false;
  @state() private _history?: Snapshot[];
  @state() private _preview?: PreviewDetail;
  /** Outil Pièces (sélection, actions, ordre, réglages par pièce). */
  private readonly _roomsTool = new RoomsTool(this, {
    t: (key, vars) => this.t(key, vars),
    act: (action, success) => this._act(action, success),
    busy: () => this._busy,
    message: (message) => (this._message = message),
    mapId: () => this._mapId,
    floorSelected: () => this._floorSelected(),
    onSelectedFloor: () => isDisplayedFloorSelected(this.model?.floorId, this.vacuum),
    settingCall: (setting) => this._settingCall(setting),
    cap: (name) => this._cap(name),
    control: (platform, key, label) => this._control(platform, key, label),
  });

  /** Dernier état envoyé, en attente d'apparaître sur la carte. */
  private _pending?: { data: Restrictions; until: number };
  /** Étage (carte enregistrée) sur lequel portent les formes et la sélection affichées. */
  private _mapId?: number;

  isDirty(): boolean {
    return this._dirty || !!this._background?.isDirty();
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
      this._roomsTool.floorChanged();
    }
    if (changed.has("model") && this.model) this._roomsTool.modelChanged(this.model);
    if (changed.has("model") && this.model) this._mapId = this.model.floorId;
    // Meubles gardés par HA changés (ici ou sur un autre écran) : la liste suit, comme la carte.
    if ((changed.has("model") || changed.has("localFloor")) && this.model && !this._dirty) {
      const fromModel = toRestrictions(this._modelShapes());
      if (this._pending && Date.now() < this._pending.until && !sameRestrictions(fromModel, this._pending.data)) return;
      this._pending = undefined;
      const same = sameRestrictions(fromModel, toRestrictions(this._shapes)) &&
        JSON.stringify(extrasOf(this._modelShapes(), this.model)) === JSON.stringify(extrasOf(this._shapes, this.model));
      if (!same) this._shapes = this._modelShapes();
    }
  }

  /** Formes de la carte affichée, meubles gardés par HA compris. */
  private _modelShapes(): Shape[] {
    return this.model ? shapesFromModel(this.model, zonesOf(this.localFloor)) : [];
  }

  private get _mopSupported(): boolean {
    return this.vacuum?.attributes.water_volume !== undefined;
  }

  mapState(): MapState {
    // Sections repliées : la carte montre ce qu'a le robot, sans rien de modifiable.
    if (this._folded) return { shapes: NO_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false };
    if (this._tool === "background") {
      const part = this._background?.mapPart();
      return { shapes: part?.shapes ?? NO_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false, background: part?.background };
    }
    if (this._tool === "maps") {
      return { shapes: NO_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false, override: this._preview };
    }
    if (this._tool === "rooms") return this._roomsTool.mapState();
    return { shapes: this._shapes, selected: EMPTY_SELECTION, hideRestrictions: true };
  }

  onMapTap(detail: MapTapDetail): void {
    if (this._folded || this._tool !== "rooms") return;
    this._roomsTool.onMapTap(detail);
  }

  onShapeChange(shape: Shape): void {
    if (this._folded) return;
    if (shape.style === "background") {
      this._background?.onFrameChange(shape);
      return;
    }
    if (shape.style === "split") {
      this._roomsTool.onSplitChange(shape);
      return;
    }
    this._shapes = this._shapes.map((s) => (s.id === shape.id ? shape : s));
    this._dirty = true;
  }

  onShapeDelete(shape: Shape): void {
    if (this._folded) return;
    if (shape.style === "split") {
      this._roomsTool.onSplitDelete();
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
    this._roomsTool.select(id);
  }

  private _setTool(tool: Tool): void {
    // Réglage de l'image de fond non enregistré : perdu en quittant l'outil, on demande.
    if (tool !== this._tool && this._background?.isDirty() && !confirm(this.t("bg_discard_confirm"))) return;
    this._tool = tool;
    this._lastTool[groupOf(tool)] = tool;
    // Outil choisi (aussi depuis le menu d'appui long) : sa section est dépliée.
    this._folded = false;
    this._preview = undefined;
    this._roomsTool.reset();
    this._message = undefined;
  }

  @state() private _furnitureType = 4;

  private _add(): void {
    if (!this.mapView) return;
    const [x, y] = this.mapView.centerMm();
    if (this._tool === "cleaning-zone") {
      const name = this._zoneName.trim();
      if (this._zoneNameProblem(name)) return;
      // Identifiant de la forme = celui de la zone (bouton HA) : lettres et chiffres seulement.
      this._shapes = [...this._shapes, { ...rectAround(x, y, 1200, "cleaning-zone"), label: name, meta: { angle: 0, show: 0 } }];
      this._zoneName = "";
      this._dirty = true;
      return;
    }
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
    if (this.model) this._shapes = this._modelShapes();
    this._dirty = false;
    this._message = undefined;
  }

  private async _save(): Promise<void> {
    if (!this.hass || !this.device) return;
    if (this.model && this._mapId !== this.model.floorId) {
      this._message = { text: this.t("edit_map_changed"), error: true };
      return;
    }
    // Étage fixé maintenant : la carte peut changer pendant les attentes (sauvegarde du robot).
    const mapId = this._mapId;
    const data = toRestrictions(this._shapes);
    // Zones, murs et zones sans serpillière envoyés seulement s'ils ont changé : modifier un
    // tapis ne réécrit pas les zones (ni ne redresse celles en biais sans raison).
    const zonesChanged = restrictionsChanged(this.model, data);
    // Le backend n'écrit que des zones droites : celles en biais seraient redressées.
    if (zonesChanged && this.model?.angledZones && !confirm(this.t("angled_zones_confirm"))) return;
    const before = this.model ? extrasOf(this._modelShapes(), this.model) : undefined;
    const extras = extrasOf(this._shapes, this.model);
    const changed = (k: keyof ReturnType<typeof extrasOf>) => !!before && JSON.stringify(before[k]) !== JSON.stringify(extras[k]);
    // Meubles et rideaux : fonction non testée sur un vrai robot, confirmation explicite.
    if ((changed("furnitures") || changed("curtains")) && !confirm(this.t("experimental_confirm"))) return;
    const objects: MapObjects = {
      ...(changed("furnitures") ? { furnitures: extras.furnitures } : {}),
      ...(changed("curtains") ? { curtains: extras.curtains } : {}),
      // Tapis ignorés renvoyés avec les tapis : le robot remplace toute la liste à chaque envoi.
      ...(changed("carpets") ? { carpets: extras.carpets, ...(this.model?.deletedCarpets ? { deleted_carpets: this.model.deletedCarpets } : {}) } : {}),
      ...(changed("thresholds") ? { virtual_thresholds: extras.thresholds } : {}),
    };
    this._busy = true;
    this._message = undefined;
    let zonesSaved = false;
    try {
      const res = zonesChanged ? await saveRestrictions(this.hass, this.device.entry_id, data, mapId) : undefined;
      zonesSaved = zonesChanged;
      if (Object.keys(objects).length) await this._saveObjects(objects, mapId);
        // Zones de nettoyage nommées : gardées par HA, rien n'est envoyé au robot.
      if (changed("cleaningZones") && mapId !== undefined) await setCleaningZones(this.hass, this.device.entry_id, mapId, extras.cleaningZones);
      // Zones envoyées sans retour du robot pour l'instant : ce n'est pas une erreur.
      this._message = { text: res?.confirmed === false ? this.t("saved_unconfirmed") : this.t("saved") };
      // Attente des zones sur la carte : seulement si c'est encore l'étage affiché.
      if (zonesChanged && this._mapId === mapId) this._pending = { data, until: Date.now() + SYNC_TIMEOUT };
      this._dirty = false;
      this._history = undefined;
    } catch (err) {
      const text = errorText(err, this.hass);
      // Écriture partielle : dire précisément ce qui est déjà sur le robot.
      this._message = { text: zonesSaved ? this.t("saved_partial", { error: text }) : this.t("error_prefix", { error: text }), error: true };
      if (zonesSaved && this._mapId === mapId) this._pending = { data, until: Date.now() + SYNC_TIMEOUT };
    } finally {
      this._busy = false;
    }
  }

  /** Tapis, seuils, meubles, rideaux ; sauvegarde du robot impossible : l'utilisateur décide. */
  private async _saveObjects(objects: MapObjects, mapId: number | undefined): Promise<void> {
    try {
      await saveMapObjects(this.hass!, this.device!.entry_id, objects, mapId);
    } catch (err) {
      if ((err as { code?: string }).code !== "backup_failed" || !confirm(this.t("backup_failed_confirm", { error: errorText(err) }))) throw err;
      await saveMapObjects(this.hass!, this.device!.entry_id, objects, mapId, true);
    }
  }

  private async _toggleHistory(): Promise<void> {
    if (this._history) {
      this._history = undefined;
      return;
    }
    if (!this.hass || !this.device) return;
    const ok = await this._act(async () => {
      this._history = await listHistory(this.hass!, this.device!.entry_id);
    }, "");
    if (ok) this._message = undefined;
  }

  private async _restore(snapshot: Snapshot): Promise<void> {
    if (!this.hass || !this.device) return;
    // Remplace toutes les zones et tous les murs du robot : toujours confirmé, comme une carte.
    if (!confirm(this.t(this._dirty ? "restore_discard_confirm" : "restore_zones_confirm"))) return;
    const mapId = this._mapId;
    let confirmed = true;
    const ok = await this._act(async () => {
      confirmed = (await restoreSnapshot(this.hass!, this.device!.entry_id, snapshot.id))?.confirmed !== false;
    }, this.t("restored"));
    // Autre étage affiché pendant l'attente : ces zones ne sont pas les siennes.
    if (ok && this._mapId !== mapId) return;
    if (ok) {
      // Zones envoyées mais sans accusé de réception du robot : le dire, pas « Restauré ».
      if (!confirmed) this._message = { text: this.t("saved_unconfirmed") };
      this._pending = { data: snapshot.data, until: Date.now() + SYNC_TIMEOUT };
      this._dirty = false;
      this._history = undefined;
      // Seuls zones et murs sont restaurés : tapis, seuils, meubles… restent ceux de la carte.
      const others = (this.model ? this._modelShapes() : this._shapes).filter((s) => !RESTRICTION_STYLES.includes(s.style));
      this._shapes = [...shapesFromRestrictions(snapshot.data), ...others];
    }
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

  /** Réglage de pièce ou de tapis par le serveur (verrou, robot joignable, étage affiché vérifié). */
  private async _settingCall(setting: RoomSetting): Promise<boolean> {
    if (!this.hass || !this.device) return false;
    return this._act(() => saveRoomSetting(this.hass!, this.device!.entry_id, setting, this.model?.floorId), this.t("room_sent"));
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
            <select aria-label=${this.t("furniture_type")} @change=${(e: Event) => (this._furnitureType = Number((e.target as HTMLSelectElement).value))}>
              ${FURNITURE_TYPES.map((f) => html`<option value=${f.type} ?selected=${f.type === this._furnitureType}>${this.t(f.label)}</option>`)}
            </select>
          </div>`
        : nothing}
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count", { count })}</span>
        <button class="btn outline" @click=${this._add}>${icon(mdiPlus, 18)} ${addLabel}</button>
      </div>
      ${this._renderSaveRow()}
      ${this._tool === "carpet" ? this._renderCarpets() : nothing}
    `;
  }

  /**
   * Enregistrer, annuler, historique : communs aux outils de la section des zones. Un nom de
   * zone de nettoyage à corriger bloque l'enregistrement depuis n'importe quel outil (tout est
   * enregistré ensemble : sinon les autres changements partiraient sans les zones).
   */
  private _renderSaveRow() {
    const problem = this._zonesProblem();
    return html`${problem ? html`<div class="hint" role="alert">${this.t(problem)}</div>` : nothing}
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty || this._busy || !!problem} @click=${this._save}>${icon(mdiContentSave, 18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${icon(mdiUndo)}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${icon(mdiHistory)}</button>
      </div>
      ${this._history ? this._renderHistory() : nothing}`;
  }

  // --- Zones de nettoyage nommées (gardées par HA) ------------------------------

  /** Nom proposé pour la prochaine zone. */
  @state() private _zoneName = "";

  /** Problème d'un nom de zone (vide, ou déjà pris par une autre zone de cet étage) ; le
   *  serveur vérifie aussi les autres étages. */
  private _zoneNameProblem(name: string, except?: string): StringKey | undefined {
    const key = zoneKey(name);
    if (!key) return "zone_name_empty";
    const taken = this._shapes.some((s) => s.style === "cleaning-zone" && s.id !== except && zoneKey(s.label ?? "") === key);
    return taken ? "zone_name_taken" : undefined;
  }

  /** Premier nom de zone à corriger (vide, ou pris par une autre zone de l'étage). */
  private _zonesProblem(): StringKey | undefined {
    return this._shapes
      .filter((s) => s.style === "cleaning-zone")
      .map((z) => this._zoneNameProblem(z.label ?? "", z.id))
      .find(Boolean);
  }

  private _updateZone(id: string, change: Partial<Shape>): void {
    this._shapes = this._shapes.map((s) => (s.id === id ? { ...s, ...change, meta: { ...s.meta, ...change.meta } } : s));
    this._dirty = true;
  }

  private _renderCleaningZones() {
    const zones = this._shapes.filter((s) => s.style === "cleaning-zone");
    const typed = this._zoneName.trim();
    const newProblem = typed ? this._zoneNameProblem(typed) : undefined;
    return html`
      <div class="hint">${this.t("cleaning_zone_hint")}</div>
      <div class="actions" style="align-items:center">
        <input
          type="text"
          style="flex:1;min-width:0"
          maxlength=${MAX_ZONE_NAME}
          aria-label=${this.t("zone_name")}
          placeholder=${this.t("zone_name")}
          .value=${this._zoneName}
          @input=${(e: Event) => (this._zoneName = (e.target as HTMLInputElement).value)}
          @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._add()}
        />
        <button class="btn outline" ?disabled=${!typed || !!newProblem} @click=${this._add}>${icon(mdiPlus, 18)} ${this.t("add_cleaning_zone")}</button>
      </div>
      ${newProblem ? html`<div class="hint" role="alert">${this.t(newProblem)}</div>` : nothing}
      ${zones.length
        ? html`<div class="list">
            ${zones.map((z) => {
              const shown = !!z.meta?.show;
              const label = this.t(shown ? "hide_zone_name" : "show_zone_name");
              return html`<div class="item">
                <input
                  type="text"
                  class="grow"
                  maxlength=${MAX_ZONE_NAME}
                  aria-label=${this.t("zone_name")}
                  .value=${z.label ?? ""}
                  @input=${(e: Event) => this._updateZone(z.id, { label: (e.target as HTMLInputElement).value })}
                />
                <button class="btn icon-only" title=${label} aria-label=${label} aria-pressed=${shown ? "true" : "false"} @click=${() => this._updateZone(z.id, { meta: { show: shown ? 0 : 1 } })}>
                  ${icon(shown ? mdiEye : mdiEyeOff)}
                </button>
              </div>`;
            })}
          </div>`
        : html`<div class="hint">${this.t("cleaning_zones_none")}</div>`}
      ${this._renderSaveRow()}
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

  /** Type ou nettoyage d'un tapis : seulement sur l'étage sélectionné du robot (comme les pièces). */
  private _carpetSetting(setting: "carpet_type" | "carpet_cleaning", c: CarpetInfo, value: number): boolean {
    if (!this._floorSelected()) return false;
    void this._settingCall({ setting, carpet_id: c.id, object_type: c.objectType, value });
    return true;
  }

  private _renderCarpets() {
    const carpets = this.model?.carpetInfo ?? [];
    const typed = this._cap("carpet_type");
    const cleaned = this._cap("carpet_recognition");
    if (!carpets.length || (!typed && !cleaned)) return nothing;
    const types = [5, 6, 7, ...(this._cap("floor_mats") ? [8] : [])];
    const cleanings = [0, 1, 2, 3, 4, 5, 6];
    // Choix refusé avant l'envoi (autre étage) : la liste revient à la valeur de la carte.
    const select = (label: string, options: number[], value: number | null, prefix: string, change: (v: number) => boolean) =>
      html`<label class="item">
        <span class="grow sub">${label}</span>
        <select
          ?disabled=${this._busy}
          @change=${(e: Event) => {
            const el = e.target as HTMLSelectElement;
            if (!change(Number(el.value))) el.value = value == null ? "" : String(value);
          }}
        >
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
            ? select(this.t("carpet_type_label"), types, c.type, "carpet_type_", (v) => this._carpetSetting("carpet_type", c, v))
            : nothing}
          ${cleaned
            ? select(this.t("carpet_cleaning_label"), cleanings, c.cleaning, "carpet_cleaning_", (v) => this._carpetSetting("carpet_cleaning", c, v))
            : nothing}
        </div>`,
      )}
    `;
  }

  private _renderHistory() {
    // Versions restaurables sur l'étage affiché, comme le vérifie le serveur : étage noté égal ;
    // anciennes versions (sans clé d'étage) : étage ou carte en direct de cet étage ; sans
    // étage noté : jamais (refusées, l'étage ne peut pas être vérifié).
    const items = (this._history ?? []).filter(
      (s) => s.map_id != null && (this._mapId === undefined || s.map_id === this._mapId || (!s.floor_key && s.map_id === this.model?.mapId)),
    );
    // Le serveur restaure sur l'étage sélectionné du robot : autre étage affiché, rien à proposer.
    const selected = isDisplayedFloorSelected(this.model?.floorId, this.vacuum);
    return html`
      <div class="row-label">${this.t("history_title")}</div>
      ${items.length && !selected ? html`<div class="hint">${this.t("floor_not_selected")}</div>` : nothing}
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
                <button class="btn" ?disabled=${this._busy || !selected} @click=${() => this._restore(s)}>${this.t("restore")}</button>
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
      // Meubles : seulement si le robot les gère (enregistrés dans le robot).
      ...(this.model?.furnituresSupported ? [["furniture", this.t("tool_furniture")] as [Tool, string]] : []),
      // Zones de nettoyage nommées : gardées par HA, pour tous les robots.
      ...(this.model ? [["cleaning-zone", this.t("tool_cleaning_zone")] as [Tool, string]] : []),
      ...(this.model?.curtains ? [["curtain", this.t("tool_curtain")] as [Tool, string]] : []),
      ["rooms", this.t("tool_rooms")],
      ["maps", this.t("tool_maps")],
      ["background", this.t("tool_background")],
    ];
    const open = this._folded ? undefined : groupOf(this._tool);
    // Une seule section dépliée : déplier l'une rouvre son dernier outil (et replie l'autre).
    // Replier garde l'outil en place (masqué) : rien n'est perdu, un brouillon reste en attente.
    const toggle = (group: Group) => (open === group ? (this._folded = true) : this._setTool(this._lastTool[group]));
    const section = (group: Group, title: StringKey, desc: StringKey) => {
      const own = tools.filter(([t]) => groupOf(t) === group);
      return html`<div class="block">
        ${renderFoldHeader(this.t(title), undefined, this.t(desc), open === group, `dc-edit-${group}`, () => toggle(group))}
        ${renderFoldBody(
          open === group,
          `dc-edit-${group}`,
          html`<div class="segmented">
              ${own.map(
                ([t, label]) =>
                  html`<button class=${this._tool === t ? "on" : ""} aria-pressed=${this._tool === t ? "true" : "false"} @click=${() => this._setTool(t)}>${label}</button>`,
              )}
            </div>
            ${
              // Outil de cette section, même repliée (son état reste) ; passer à l'autre section
              // change d'outil : seule sa rangée de boutons s'enroule alors.
              group === groupOf(this._tool) ? this._renderTool() : nothing
            }`,
        )}
        ${
          // Résultat de la dernière action de cette section : visible (et annoncé) même repliée.
          group === groupOf(this._tool) ? renderMessage(this._message) : nothing
        }
      </div>`;
    };
    return html`${section("zones", "zone_tools_title", "zone_tools_desc")} ${section("map", "map_tools_title", "map_tools_desc")}`;
  }

  /** Contenu de l'outil ouvert. */
  private _renderTool() {
    return html`${this._tool === "maps"
        ? html`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${(e: CustomEvent<PreviewDetail | undefined>) => (this._preview = e.detail)}
          ></dc-maps-panel>`
        : this._tool === "rooms"
          ? this._roomsTool.render()
          : this._tool === "background"
            ? html`<dc-background-editor
                .hass=${this.hass}
                .device=${this.device}
                .model=${this.model}
                .floor=${this.localFloor}
                @background-change=${() => this.requestUpdate()}
              ></dc-background-editor>`
            : this._tool === "cleaning-zone"
              ? this._renderCleaningZones()
              : this._renderRestrictions()}`;
  }

  static styles = sectionStyles;
}
