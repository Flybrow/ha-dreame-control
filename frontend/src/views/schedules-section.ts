// <dc-schedules-section> : programmations = automatisations Home Assistant.
// Liste de toutes les automatisations du robot ; éditeur simple pour celles
// qui suivent le modèle Dreame Control, éditeur HA pour les autres.
// En dessous, celles enregistrées dans le robot (<dc-robot-schedules>).
// Résumés : schedule-summary.ts ; blocs de l'éditeur : schedule-editor-blocks.ts et
// schedule-editor-parts.ts.

import { html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { errorText, isAdmin, vacuumEntityOf } from "../api";
import { icon, mdiDelete, mdiFan, mdiOpenInNew, mdiPencil, mdiPlayCircleOutline, mdiPlus, mdiRepeat } from "../icons";
import type { MapTapDetail } from "../map/map-view";
import { zonesOf } from "../map/local-map";
import { newShapeId, normalized, rectAround, type Shape } from "../map/shapes";
import {
  allRoomsPasses,
  usesMap,
  buildConfig,
  defaultScheduleName,
  deleteAutomation,
  editableName,
  scheduleRobotName,
  listRobotAutomations,
  mergeConfig,
  isValidTime,
  newAutomationId,
  newSchedule,
  notifySchedulesChanged,
  SCHEDULES_CHANGED,
  openInHa,
  ORGANISE_ENTITY_NOT_FOUND,
  saveAutomation,
  knownFloorsOf,
  scheduleFloor,
  targetsOf,
  type ForeignParts,
  type RobotAutomation,
  type SimpleSchedule,
} from "./automations";
import { DEFAULT_ZONE_SIZE, MAX_ZONES } from "./clean-section";

import { EMPTY_SELECTION, SectionBase, type MapState } from "./section";
import { renderChoice, renderFoldBody, renderFoldHeader, renderMessage, renderRepeats, renderRoomButtons, renderSwitch } from "./widgets";
import type { StringKey } from "../i18n";
import "./robot-schedules-block";
import { renderNamedZonePicker, renderScheduleSettings, type ScheduleEditorCtx } from "./schedule-editor-parts";
import { awayOnCustomPresence, renderConditionsBlock, renderWhenBlock } from "./schedule-editor-blocks";
import { advancedSummary, allRoomsOf, foreignSummary, scheduleSummary, type SummaryCtx } from "./schedule-summary";
import { schedulesStyles } from "./schedules-section.styles";
import { conditionValid, triggerValid } from "./schedule-rules";
import type { DcRobotSchedules } from "./robot-schedules-block";

const EMPTY_SHAPES: Shape[] = [];

/** Heures valides et toutes différentes (la même deux fois déclencherait deux fois). */
const fullTime = (t: string) => (t.length === 5 ? `${t}:00` : t);
const timesValid = (times: string[]) => times.every(isValidTime) && new Set(times.map(fullTime)).size === times.length;

interface Draft {
  schedule: SimpleSchedule;
  /**
   * Identifiant fixé à l'ouverture : un nouvel essai après une réponse perdue réécrit la
   * même automatisation au lieu d'en créer une seconde.
   */
  id: string;
  /** Automatisation modifiée (absente pour une nouvelle). */
  source?: RobotAutomation;
  /** Déclencheurs et conditions ajoutés dans HA : affichés, gardés tels quels à l'enregistrement. */
  foreign?: ForeignParts;
}

@customElement("dc-schedules-section")
export class DcSchedulesSection extends SectionBase {
  @state() private _items?: RobotAutomation[];
  @state() private _draft?: Draft;
  @state() private _zones: Shape[] = EMPTY_SHAPES;
  @state() private _rooms: ReadonlySet<number> = EMPTY_SELECTION;
  /** Carte sur laquelle les pièces / zones du brouillon ont été choisies. */
  private _mapId?: number;
  /** Réglages du robot dépliés à l'ouverture de la programmation. */
  private _settingsOpen = false;
  /** Une programmation du robot est ouverte : la carte et la place lui reviennent. */
  @state() private _robotEditing = false;
  /** Liste des programmations Home Assistant dépliée (repliée à chaque ouverture de l'onglet). */
  @state() private _listOpen = false;

  /** Programmations modifiées ailleurs (Agenda, autre onglet) : liste relue. */
  private _onSchedulesChanged = () => {
    if (this.hass && this.device) this._reload();
  };

  connectedCallback(): void {
    super.connectedCallback();
    this._listOpen = false;
    // Retour de l'éditeur de HA (même élément remis en place) : la liste est relue, sinon une
    // version périmée, enregistrée de nouveau, effacerait ce qui vient d'être ajouté dans HA.
    this._loadedFor = undefined;
    this.requestUpdate();
    window.addEventListener(SCHEDULES_CHANGED, this._onSchedulesChanged);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener(SCHEDULES_CHANGED, this._onSchedulesChanged);
  }
  @query("dc-robot-schedules") private _robot?: DcRobotSchedules;
  /** Présentation en cartes (attribut posé par la vue) : suivie pour le bloc du robot. */
  @property({ type: Boolean, attribute: "console" }) consoleLook = false;

  protected willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate?.(changed);
    if (this.hass && this.device && this._loadedFor !== this.device.entry_id) {
      // Liste de l'ancien robot : jamais affichée pour le nouveau (même robot : gardée le temps de la relire).
      if (this._itemsFor !== this.device.entry_id) this._items = undefined;
      this._loadedFor = this._itemsFor = this.device.entry_id;
      this._reload();
    }
    // Étage = carte enregistrée (floorId), pas la carte en direct dont l'identifiant change.
    const mapId = this.model?.floorId;
    if (!changed.has("model") || mapId === undefined) return;
    // Autre étage pendant l'édition : les pièces et zones choisies n'y existent pas.
    if (this._mapId !== undefined && mapId !== this._mapId) {
      this._rooms = EMPTY_SELECTION;
      this._zones = EMPTY_SHAPES;
    }
    this._mapId = mapId;
  }
  /** Le brouillon ouvert a été modifié (avertissement avant de changer d'onglet). */
  private _changed = false;

  private _loadedFor?: string;
  /** Robot de la liste affichée. */
  private _itemsFor?: string;
  /** Liste illisible : pas de nombre dans le titre (« 0 » serait faux). */
  @state() private _listFailed = false;

  isDirty(): boolean {
    return (!!this._draft && this._changed) || (this._robotEditing && !!this._robot?.isDirty());
  }

  /** État réel de l'automatisation (basculée ailleurs dans HA aussi). */
  private _enabled(item: RobotAutomation): boolean {
    const state = this.hass?.states[item.entityId];
    return state ? state.state === "on" : item.enabled;
  }


  private _reloadSeq = 0;

  private async _reload(): Promise<void> {
    // Plusieurs relectures peuvent se croiser (enregistrement puis bascule) : seule la
    // dernière compte, une réponse plus ancienne n'écrase pas la liste.
    const seq = ++this._reloadSeq;
    try {
      const items = await listRobotAutomations(this.hass!, this.device!);
      if (seq === this._reloadSeq) {
        this._items = items;
        this._listFailed = false;
      }
    } catch (err) {
      if (seq !== this._reloadSeq) return;
      this._items = [];
      this._listFailed = true;
      this._message = { text: this.t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    }
  }

  /** Étages connus du robot : une ancienne valeur (carte en direct) n'est réinterprétée que hors de cette liste. */
  private get _floors(): number[] {
    return knownFloorsOf(this.vacuum);
  }

  /** Étage sélectionné sur le robot (attribut de l'aspirateur, sinon carte affichée). */
  private _selectedFloor(): number | undefined {
    const attr = Number(this.vacuum?.attributes.selected_map_id);
    return Number.isFinite(attr) && this.vacuum?.attributes.selected_map_id != null ? attr : this.model?.floorId;
  }

  /**
   * Programmation d'un autre étage que celui affiché : ses pièces et zones n'existent
   * pas sur cette carte ; seules l'heure, les jours et les options restent modifiables.
   */
  private _locked(d?: SimpleSchedule): boolean {
    const floor = d ? scheduleFloor(d.mapId, this.model, this._floors) : null;
    return !!d && usesMap(d) && floor != null && this.model?.floorId !== undefined && floor !== this.model.floorId;
  }

  mapState(): MapState {
    if (this._robotEditing && this._robot) return this._robot.mapState();
    if (this._locked(this._draft?.schedule)) return { shapes: EMPTY_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false };
    const mode = this._draft?.schedule.mode;
    if (mode === "rooms") return { shapes: EMPTY_SHAPES, selected: this._rooms, hideRestrictions: false };
    if (mode === "zone") return { shapes: this._zones, selected: EMPTY_SELECTION, hideRestrictions: false };
    return { shapes: EMPTY_SHAPES, selected: EMPTY_SELECTION, hideRestrictions: false };
  }

  onMapTap(detail: MapTapDetail): void {
    if (this._robotEditing) {
      this._robot?.onMapTap(detail);
      return;
    }
    if (this._draft?.schedule.mode !== "rooms" || !detail.room || this._locked(this._draft.schedule)) return;
    const next = new Set(this._rooms);
    next.has(detail.room) ? next.delete(detail.room) : next.add(detail.room);
    this._rooms = next;
    this._changed = true;
  }

  onShapeChange(shape: Shape): void {
    if (this._locked(this._draft?.schedule)) return;
    this._zones = this._zones.map((z) => (z.id === shape.id ? shape : z));
    this._changed = true;
  }

  onShapeDelete(shape: Shape): void {
    if (this._locked(this._draft?.schedule)) return;
    this._zones = this._zones.filter((z) => z.id !== shape.id);
    this._changed = true;
  }

  // --- Édition ------------------------------------------------------------

  private _edit(item?: RobotAutomation): void {
    this._message = undefined;
    // Nom par défaut (« Aspirateur 10:00 ») non repris : il suivra l'heure à l'enregistrement.
    // Complétée dans HA : ses bases, les ajouts HA à part (gardés tels quels).
    const base = item?.simple ?? item?.editable?.schedule;
    const schedule = base
      ? {
          ...base,
          name: this._editableName(base),
          days: [...base.days],
          extraTimes: [...base.extraTimes],
          triggers: base.triggers.map((t) => ({ ...t })),
          conditions: base.conditions.map((c) => ({ ...c })),
        }
      : newSchedule();
    this._draft = { schedule, source: item, id: item?.id ?? newAutomationId(), foreign: item?.editable?.foreign };
    this._settingsOpen = Object.keys(schedule.settings).length > 0;
    this._changed = false;
    this._rooms = new Set(schedule.rooms);
    this._zones = schedule.zones.map(
      (p): Shape => ({ id: newShapeId(), kind: "rect", style: "zone", points: p.slice(0, 4) as Shape["points"] }),
    );
  }

  /** Moment du nom par défaut : l'heure, ou sans heure fixe le premier déclencheur. */
  private _defaultWhen(s: SimpleSchedule): string {
    return s.timeEnabled ? s.time : `· ${this.t(`trigger_kind_${s.triggers[0]?.kind ?? "time"}` as StringKey)}`;
  }

  /** Nom à proposer : vide si c'est un nom par défaut (il suivra l'heure ou le déclencheur). */
  private _editableName(s: SimpleSchedule): string {
    const robots = [scheduleRobotName(this.device, this.t("robot_name")), this.t("robot_name")];
    if (!editableName(s, robots)) return "";
    return robots.some((r) => s.name === defaultScheduleName(r, this._defaultWhen(s))) ? "" : s.name;
  }

  /** Pièces de l'étage affiché, dans leur ordre de nettoyage (masquées exclues). */
  private _allRooms(): number[] {
    return allRoomsOf(this.model);
  }

  private _close(): void {
    this._draft = undefined;
    this._changed = false;
    this._zones = EMPTY_SHAPES;
    this._rooms = EMPTY_SELECTION;
  }

  /** Contexte des rendus de l'éditeur (schedule-editor-parts.ts). */
  private _editorCtx(): ScheduleEditorCtx {
    return {
      hass: this.hass!,
      device: this.device,
      t: (key, vars) => this.t(key, vars),
      format: (obj, state) => this.format(obj, state),
      entity: (platform, key) => this.entity(platform, key),
      patch: (patch) => this._patch(patch),
    };
  }

  private _patch(patch: Partial<SimpleSchedule>): void {
    if (!this._draft) return;
    this._draft = { ...this._draft, schedule: { ...this._draft.schedule, ...patch } };
    this._changed = true;
  }

  private _addZone(): void {
    if (!this.mapView || this._zones.length >= MAX_ZONES) return;
    const [x, y] = this.mapView.centerMm();
    const shift = this._zones.length * 300;
    this._zones = [...this._zones, rectAround(x + shift, y - shift, DEFAULT_ZONE_SIZE, "zone")];
    this._changed = true;
  }

  /** @param openInEditor puis ouvrir l'automatisation dans l'éditeur de HA (« Plus de … »). */
  private async _save(openInEditor = false): Promise<void> {
    const draft = this._draft;
    const vacuum = this.device && vacuumEntityOf(this.device);
    if (!draft || !this.hass || !this.device || !vacuum) return;
    // Autre étage : pièces, zones et carte d'origine conservées telles quelles.
    const schedule: SimpleSchedule = this._locked(draft.schedule)
      ? { ...draft.schedule, mapId: scheduleFloor(draft.schedule.mapId, this.model, this._floors) }
      : {
          ...draft.schedule,
          // Nettoyage complet en plusieurs passages : toutes les pièces (non masquées) de l'étage.
          rooms: draft.schedule.mode === "rooms" ? [...this._rooms] : allRoomsPasses(draft.schedule) ? this._allRooms() : [],
          zones: draft.schedule.mode === "zone" ? this._zones.map(normalized) : [],
          namedZones: draft.schedule.mode === "named" ? draft.schedule.namedZones : [],
          mapId: usesMap(draft.schedule) ? (this.model?.floorId ?? draft.schedule.mapId) : null,
        };
    const id = draft.id;
    // Heures triées : la plus tôt est l'heure affichée (titre, tri de la liste).
    const times = [schedule.time, ...schedule.extraTimes].sort();
    schedule.time = times[0];
    schedule.extraTimes = times.slice(1);
    // Sans heure fixe : nom par défaut d'après le premier déclencheur (« Robot · Quand tout le monde part »).
    const built = buildConfig(schedule, targetsOf(this.device, vacuum), id, defaultScheduleName(scheduleRobotName(this.device, this.t("robot_name")), this._defaultWhen(schedule)));
    // Une programmation existante garde ce qui a été ajouté ou modifié dans l'éditeur de HA.
    const config = mergeConfig(draft.source?.config, built, schedule.presenceEntities === null);
    let warning: string | undefined;
    const ok = await this._act(async () => {
      warning = await saveAutomation(this.hass!, config, () => this.hass);
    }, this.t("saved_automation"));
    if (ok) {
      notifySchedulesChanged();
      this._close();
      // Rangement impossible (étiquette, catégorie) : message gardé à l'écran, pas de départ.
      // Entité pas encore apparue : départ quand même, le rangement se refera au prochain
      // enregistrement.
      if (openInEditor && typeof config.id === "string" && (!warning || warning === ORGANISE_ENTITY_NOT_FOUND)) {
        openInHa(config.id);
        return;
      }
      await this._reload();
      if (warning) {
        const detail = warning === ORGANISE_ENTITY_NOT_FOUND ? this.t("automation_not_found_yet") : warning;
        this._message = { text: this.t("category_not_applied", { error: detail }), error: true };
      }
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
    // Automatisation « avancée » : le lancement manuel saute toutes ses conditions.
    if (!item.simple && !confirm(this.t("run_advanced_confirm", { name: item.name }))) return;
    // Lancement manuel = conditions sautées : il ne doit pas nettoyer des pièces d'un autre étage.
    const base = item.simple ?? item.editable?.schedule;
    const mapId = base && usesMap(base) ? scheduleFloor(base.mapId, this.model, this._floors) : null;
    const floor = this._selectedFloor();
    if (mapId != null && floor !== undefined && mapId !== floor) {
      this._message = { text: this.t("schedule_run_other_map"), error: true };
      return;
    }
    await this._act(
      () => this.hass!.callService("automation", "trigger", { entity_id: item.entityId, skip_condition: true }),
      // L'attente « maison vide » est une action, pas une condition : même lancée à la main,
      // la programmation attend que personne ne soit là (jusqu'au délai) avant de nettoyer.
      base?.presence === "wait"
        ? this.t("schedule_started_wait", { hours: base.waitHours })
        : this.t("schedule_started"),
    );
  }

  // --- Rendu --------------------------------------------------------------

  /** Contexte des résumés (schedule-summary.ts). */
  private _summaryCtx(): SummaryCtx {
    return { hass: this.hass, t: (key, vars) => this.t(key, vars), format: (obj, state) => this.format(obj, state), model: this.model, floors: this._floors };
  }

  private _renderItem(item: RobotAutomation) {
    const s = item.simple ?? item.editable?.schedule;
    const admin = isAdmin(this.hass);
    const ctx = this._summaryCtx();
    return html`<div class="item">
      ${renderSwitch(this._enabled(item), () => this._toggle(item), item.name)}
      <div class="grow">
        <div class="title">${s?.timeEnabled ? `${s.time} · ` : ""}${item.name}</div>
        <div class="sub">${s ? [scheduleSummary(ctx, s), foreignSummary(ctx, item.editable?.foreign)].filter(Boolean).join(" · ") : advancedSummary(ctx, item)}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value", { label: this.t("run_now"), value: item.name })} @click=${() => this._run(item)}>${icon(mdiPlayCircleOutline)}</button>
      ${!admin
        ? nothing
        : s
        ? html`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value", { label: this.t("edit"), value: item.name })} @click=${() => this._edit(item)}>${icon(mdiPencil)}</button>`
        : item.id
          ? html`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value", { label: this.t("open_in_ha"), value: item.name })} @click=${() => openInHa(item.id)}>${icon(mdiOpenInNew)}</button>`
          : nothing}
    </div>`;
  }

  private _renderList() {
    const items = this._items;
    const open = this._listOpen;
    return html`
      ${renderFoldHeader(this.t("ha_schedules"), this._listFailed ? undefined : items?.length, this.t("ha_schedules_desc"), open, "dc-ha-schedules", () => (this._listOpen = !open))}
      ${renderFoldBody(
        open,
        "dc-ha-schedules",
        html`${items === undefined
            ? html`<div class="hint center">…</div>`
            : items.length
              ? html`<div class="list">${items.map((i) => this._renderItem(i))}</div>`
              : html`<div class="hint center">${this.t("no_schedule")}</div>`}
          ${isAdmin(this.hass)
            ? html`<button class="btn outline" @click=${() => this._edit()}>${icon(mdiPlus, 18)} ${this.t("new_schedule")}</button>`
            : html`<div class="hint">${this.t("admin_only_schedules")}</div>`}
          <div class="hint"><em>${this.t("schedules_hint_automations")}</em></div>`,
      )}
    `;
  }

  /** Programmation enregistrable (même règle pour « Enregistrer » et « Plus de … » dans HA). */
  private _canSave(d: SimpleSchedule, locked: boolean): boolean {
    return (
      !this._busy &&
      (d.timeEnabled ? timesValid([d.time, ...d.extraTimes]) : d.triggers.length > 0) &&
      d.triggers.every(triggerValid) &&
      d.conditions.every(conditionValid) &&
      !awayOnCustomPresence(d) &&
      d.days.length > 0 &&
      (locked || d.mode !== "rooms" || this._rooms.size > 0) &&
      (locked || d.mode !== "zone" || this._zones.length > 0) &&
      (locked || d.mode !== "named" || d.namedZones.length > 0) &&
      (locked || !allRoomsPasses(d) || this._allRooms().length > 0)
    );
  }

  /** « Plus de déclencheurs / conditions » : enregistre ce qui est saisi, puis l'éditeur de HA. */
  private _renderMoreInHa(label: string, d: SimpleSchedule, locked: boolean) {
    return html`<button class="btn outline" ?disabled=${!this._canSave(d, locked)} @click=${() => this._save(true)}>
      ${icon(mdiOpenInNew, 18)} ${label}
    </button>`;
  }

  private _renderEditor(draft: Draft) {
    const d = draft.schedule;
    const sel = this.entity("select", "suction_level");
    const suctions: string[] = sel?.attributes.options ?? [];
    const locked = this._locked(d);
    const ctx = this._editorCtx();
    return html`
      ${renderWhenBlock(ctx, d, draft.foreign)}
      ${locked
        ? html`<div class="hint">${scheduleSummary(this._summaryCtx(), d)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`
        : renderChoice(
            nothing,
            this.t("what"),
            [
              { value: "all" as const, label: this.t("mode_all") },
              { value: "rooms" as const, label: this.t("mode_rooms") },
              { value: "zone" as const, label: this.t("mode_zone") },
              // Zones de nettoyage nommées de l'étage (éditeur de carte) : proposées s'il y en a.
              ...(zonesOf(this.localFloor).length || d.mode === "named" ? [{ value: "named" as const, label: this.t("mode_named_zones") }] : []),
            ],
            d.mode,
            (mode) => this._patch({ mode }),
          )}
      ${d.mode === "rooms" && !locked
        ? html`<div class="hint">${this._rooms.size ? this.t("rooms_selected", { count: this._rooms.size }) : this.t("select_rooms")}</div>
            ${renderRoomButtons(this.model?.rooms ?? [], this._rooms, this.t("mode_rooms"), (detail) => this.onMapTap(detail))}`
        : nothing}
      ${d.mode === "zone" && !locked
        ? html`<button class="btn outline" ?disabled=${this._zones.length >= MAX_ZONES} @click=${this._addZone}>${icon(mdiPlus, 18)} ${this.t("add_zone")}</button>`
        : nothing}
      ${d.mode === "named" && !locked ? renderNamedZonePicker(ctx, d, this.localFloor) : nothing}
      ${renderRepeats(icon(mdiRepeat, 18), this.t("passes"), d.repeats, (repeats) => this._patch({ repeats }))}
      ${allRoomsPasses(d) && !locked ? html`<div class="hint">${this.t("passes_all_rooms")}</div>` : nothing}
      ${sel && suctions.length
        ? renderChoice(
            icon(mdiFan, 18),
            this.t("suction"),
            [{ value: null as string | null, label: this.t("unchanged") }, ...suctions.map((o) => ({ value: o as string | null, label: this.format(sel, o) }))],
            d.suction,
            (suction) => this._patch({ suction }),
          )
        : nothing}
      ${renderScheduleSettings(ctx, d, this._settingsOpen)}
      ${renderConditionsBlock(ctx, d, draft.foreign, draft.source?.simple ?? draft.source?.editable?.schedule)}
      ${this._renderMoreInHa(this.t("more_settings"), d, locked)}
      <div class="hint">${this.t("more_in_ha_hint")}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._canSave(d, locked)} @click=${() => this._save()}>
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
    `;
  }

  render() {
    return html`<div class="block" ?hidden=${this._robotEditing}>
        ${this._draft ? this._renderEditor(this._draft) : this._renderList()}
        ${renderMessage(this._message)}
      </div>
      ${this._draft
        ? nothing
        : html`<dc-robot-schedules
            ?console=${this.consoleLook}
            .hass=${this.hass}
            .device=${this.device}
            .model=${this.model}
            .mapView=${this.mapView}
            @robot-editing=${(e: CustomEvent<{ editing: boolean }>) => (this._robotEditing = e.detail.editing)}
          ></dc-robot-schedules>`}`;
  }

  static styles = schedulesStyles;
}
