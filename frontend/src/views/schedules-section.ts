// <dc-schedules-section> : programmations = automatisations Home Assistant.
// Liste de toutes les automatisations du robot ; éditeur simple pour celles
// qui suivent le modèle Dreame Control, éditeur HA pour les autres.
// En dessous, celles enregistrées dans le robot (<dc-robot-schedules>).

import { css, html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { errorText, isAdmin, vacuumEntityOf } from "../api";
import { icon, mdiClose, mdiDelete, mdiFan, mdiOpenInNew, mdiPencil, mdiPlayCircleOutline, mdiPlus, mdiRepeat } from "../icons";
import type { MapTapDetail } from "../map/map-view";
import { zoneKey, zonesOf } from "../map/local-map";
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
  presencePatch,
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
  type Presence,
  type RobotAutomation,
  type SimpleSchedule,
  type ForeignParts,
} from "./automations";
import { DEFAULT_ZONE_SIZE, MAX_ZONES } from "./clean-section";
import { serverTimeZoneHint, weekdayNames } from "./format";
import { presenceCandidates, presentNow } from "./presence-rules";
import { EMPTY_SELECTION, SectionBase, type MapState } from "./section";
import { sectionStyles } from "./styles";
import { renderChoice, renderDayPicker, renderFoldBody, renderFoldHeader, renderMessage, renderRepeats, renderRoomButtons, renderSwitch } from "./widgets";
import { SCHEDULE_SELECTS, SCHEDULE_SWITCHES } from "./clean-settings";
import { entityLabel } from "./entity-controls";
import type { HassEntity } from "../ha-types";
import type { StringKey } from "../i18n";
import "./robot-schedules-block";
import { describeAutomation, describeCondition, describeTrigger, type DescribeContext } from "./automation-describe";
import { buildConditions, buildTriggers, conditionValid, triggerValid } from "./schedule-rules";
import { renderCondition, renderEntityLists, renderTrigger, type ExtrasContext } from "./schedule-extras";
import type { DcRobotSchedules } from "./robot-schedules-block";

const EMPTY_SHAPES: Shape[] = [];

/** Heures valides et toutes différentes (la même deux fois déclencherait deux fois). */
const fullTime = (t: string) => (t.length === 5 ? `${t}:00` : t);
const timesValid = (times: string[]) => times.every(isValidTime) && new Set(times.map(fullTime)).size === times.length;

/**
 * « Tout le monde part » sur une présence modifiée dans HA (remise par le choix de présence
 * après l'ajout) : l'éditeur ne saurait pas l'écrire, la programmation deviendrait « avancée ».
 */
const awayOnCustomPresence = (d: SimpleSchedule) => d.presenceEntities === null && d.triggers.some((t) => t.kind === "away");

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
    return [...(this.model?.rooms ?? [])].filter((r) => !r.hidden).sort((a, b) => a.order - b.order || a.id - b.id).map((r) => r.id);
  }

  private _close(): void {
    this._draft = undefined;
    this._changed = false;
    this._zones = EMPTY_SHAPES;
    this._rooms = EMPTY_SELECTION;
  }

  /** Sur quoi se base « maison vide », ce qui l'empêche maintenant, et le choix des entités. */
  private _renderPresenceBasis(d: SimpleSchedule) {
    const hass = this.hass!;
    const chosen = d.presenceEntities;
    if (chosen === null) {
      return html`<div class="presence">
        <div class="hint">${this.t("presence_custom")}</div>
        <button class="btn" @click=${() => this._patch({ presenceEntities: [] })}>${this.t("presence_reset")}</button>
      </div>`;
    }
    const present = presentNow(hass, chosen);
    const candidates = presenceCandidates(hass).filter((c) => !chosen.includes(c.id));
    const nameOf = (id: string) => String(hass.states[id]?.attributes.friendly_name ?? id);
    return html`<div class="presence">
      <div class="hint">${this.t(chosen.length ? "presence_basis_entities" : "presence_basis_zone")}</div>
      <div class="hint now">${present.length ? this.t("presence_now_present", { names: present.join(", ") }) : this.t("presence_now_empty")}</div>
      ${chosen.length
        ? html`<div class="chips">
            ${chosen.map(
              (id) => html`<span class="chip">
                ${nameOf(id)}
                <button
                  class="icon-button"
                  title=${this.t("delete")}
                  aria-label=${this.t("label_value", { label: this.t("delete"), value: nameOf(id) })}
                  @click=${() => this._patch({ presenceEntities: chosen.filter((e) => e !== id) })}
                >
                  ${icon(mdiClose, 16)}
                </button>
              </span>`,
            )}
          </div>`
        : nothing}
      ${candidates.length
        ? html`<select
            aria-label=${this.t("presence_add")}
            @change=${(e: Event) => {
              const select = e.target as HTMLSelectElement;
              if (select.value) this._patch({ presenceEntities: [...chosen, select.value] });
              select.value = "";
            }}
          >
            <option value="" selected>${this.t(chosen.length ? "presence_add" : "presence_choose")}</option>
            ${candidates.map((c) => html`<option value=${c.id}>${c.name} (${c.id})</option>`)}
          </select>`
        : nothing}
    </div>`;
  }

  /**
   * Réglages du robot que la programmation applique avant de nettoyer : ceux que ce modèle
   * propose (au moins deux choix). « Ne pas changer » par défaut ; un réglage enregistré
   * reste visible même si son entité est indisponible maintenant (serpillière retirée…).
   */
  private _renderSettings(d: SimpleSchedule) {
    const keep = this.t("keep_setting");
    const set = (key: string, value: string | boolean | null) => {
      const settings = { ...d.settings };
      if (value === null) delete settings[key];
      else settings[key] = value;
      this._patch({ settings });
    };
    const rows = [
      ...SCHEDULE_SELECTS.map((key) => {
        const sel = this.entity("select", key);
        const saved = d.settings[key];
        // Liste de l'entité même indisponible maintenant (CleanGenius actif, serpillière retirée…) :
        // la programmation peut la régler plus tard ; HA garde les choix possibles.
        const options = (Array.isArray(sel?.attributes.options) ? (sel!.attributes.options as unknown[]) : []).filter(
          (o): o is string => typeof o === "string" && o !== "unavailable",
        );
        const choices = typeof saved === "string" && !options.includes(saved) ? [...options, saved] : options;
        if ((!sel && saved === undefined) || (choices.length < 2 && saved === undefined)) return nothing;
        return renderChoice(
          nothing,
          sel ? entityLabel(sel, this.device?.name) : key,
          [{ value: null as string | null, label: keep }, ...choices.map((o) => ({ value: o as string | null, label: sel ? this.format(sel, o) : o }))],
          typeof saved === "string" ? saved : null,
          (value) => set(key, value),
        );
      }),
      ...SCHEDULE_SWITCHES.map((key) => {
        const sw: HassEntity | undefined = this.entity("switch", key);
        const saved = d.settings[key];
        if (!sw && saved === undefined) return nothing;
        return renderChoice(
          nothing,
          sw ? entityLabel(sw, this.device?.name) : key,
          [
            { value: null as boolean | null, label: keep },
            { value: true as boolean | null, label: sw ? this.format(sw, "on") : "on" },
            { value: false as boolean | null, label: sw ? this.format(sw, "off") : "off" },
          ],
          typeof saved === "boolean" ? saved : null,
          (value) => set(key, value),
        );
      }),
    ].filter((r) => r !== nothing);
    if (!rows.length) return nothing;
    // Ouverte d'office si la programmation a des réglages (fixé à l'ouverture : remettre le dernier
    // à « Ne pas changer » ne la referme pas pendant qu'on s'en sert).
    return html`<details class="settings" ?open=${this._settingsOpen}>
      <summary>${this.t("schedule_settings")}</summary>
      <div class="hint">${this.t("schedule_settings_hint")}</div>
      ${rows}
    </details>`;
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

  /** Contexte du résumé lisible des déclencheurs et conditions. */
  private _describeCtx(): DescribeContext {
    const hass = this.hass;
    return {
      t: (key, vars) => this.t(key, vars),
      name: (id) => String(hass?.states[id]?.attributes.friendly_name ?? id),
      state: (id, value) => (hass?.states[id] ? this.format(hass.states[id], value) : value),
      dayNames: weekdayNames(this.hass),
    };
  }

  /** Déclencheurs et conditions ajoutés, en clair (« ou quand … », « si … »). */
  private _extrasSummary(s: SimpleSchedule): string[] {
    const ctx = this._describeCtx();
    return [
      ...(s.timeEnabled && s.extraTimes.length ? [this.t("desc_at", { times: s.extraTimes.join(", ") })] : []),
      // Désactivés dans HA : sans effet, pas résumés (comme pour les automatisations personnalisées).
      ...buildTriggers(s.triggers, s.presenceEntities ?? []).filter((t) => t.enabled !== false).map((t) => describeTrigger(t, ctx)),
      ...buildConditions(s.conditions).filter((c) => c.enabled !== false).map((c) => describeCondition(c, ctx)),
    ];
  }

  private _summary(s: SimpleSchedule): string {
    const names = weekdayNames(this.hass);
    const days = s.days.length === 7 ? this.t("every_day") : s.days.map((d) => names[d]).join(", ");
    // Pièces ou zones d'un autre étage : la programmation ne part que sur cette carte-là.
    const floor = scheduleFloor(s.mapId, this.model, this._floors);
    const otherFloor = usesMap(s) && floor != null && !!this.model && floor !== this.model.floorId;
    const otherMap = otherFloor ? this.t("schedule_other_map") : "";
    const what =
      s.mode === "rooms"
        ? // Autre étage : les numéros de pièce y désignent d'autres pièces, pas de noms trompeurs.
          s.rooms.map((id) => (otherFloor ? undefined : this.model?.rooms.find((r) => r.id === id)?.name) ?? `#${id}`).join(", ")
        : s.mode === "zone"
          ? this.t("zones_count", { count: s.zones.length })
          : s.mode === "named"
            ? s.namedZones.join(", ")
            : this.t("mode_all");
    const settings = Object.keys(s.settings).length + (s.suction ? 1 : 0);
    // Complet en plusieurs passages : pièces prises à l'enregistrement ; carte modifiée depuis
    // (pièce divisée, fusionnée, ajoutée) = à réenregistrer.
    const current = !otherFloor && allRoomsPasses(s) && this.model ? this._allRooms() : undefined;
    const outdated = !!current && (current.length !== s.rooms.length || current.some((id) => !s.rooms.includes(id)));
    const extra = [
      outdated ? this.t("schedule_rooms_outdated") : "",
      s.repeats > 1 ? this.t("passes_count", { count: s.repeats }) : "",
      settings ? this.t("settings_count", { count: settings }) : "",
      s.presence === "skip" ? this.t("cond_away") : s.presence === "wait" ? this.t("cond_wait") : "", s.notToday ? this.t("cond_not_today") : "", otherMap,
      ...this._extrasSummary(s)]
      .filter(Boolean)
      .join(" · ");
    return [days, what, extra].filter(Boolean).join(" · ");
  }

  private _renderItem(item: RobotAutomation) {
    const s = item.simple ?? item.editable?.schedule;
    const admin = isAdmin(this.hass);
    return html`<div class="item">
      ${renderSwitch(this._enabled(item), () => this._toggle(item), item.name)}
      <div class="grow">
        <div class="title">${s?.timeEnabled ? `${s.time} · ` : ""}${item.name}</div>
        <div class="sub">${s ? [this._summary(s), this._foreignSummary(item.editable?.foreign)].filter(Boolean).join(" · ") : this._advancedSummary(item)}</div>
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

  /** Ajouts faits dans HA, en clair (« Ajouté dans HA : Conditions : … »). */
  private _foreignSummary(foreign: ForeignParts | undefined): string {
    const described = foreign ? describeAutomation({ triggers: foreign.triggers, conditions: foreign.conditions }, this._describeCtx()) : "";
    return described ? this.t("added_in_ha", { list: described }) : "";
  }

  /** Ajouts faits dans HA, dans l'éditeur : une ligne par élément, à modifier dans HA. */
  private _renderForeign(items: Record<string, any>[] | undefined, describe: (raw: Record<string, any>, ctx: DescribeContext) => string) {
    const ctx = this._describeCtx();
    // Désactivé dans HA : dit tel quel (sans effet), comme dans les autres vues.
    return (items ?? []).map(
      (raw) =>
        html`<div class="hint foreign">${this.t("added_in_ha", { list: describe(raw, ctx) })}${raw.enabled === false ? ` · ${this.t("extra_off")}` : ""}</div>`,
    );
  }

  /** Automatisation personnalisée : ses déclencheurs et conditions en clair (lecture seule). */
  private _advancedSummary(item: RobotAutomation): string {
    const described = describeAutomation(item.config, this._describeCtx());
    return described ? `${this.t("custom_short")} · ${described}` : this.t("advanced_automation");
  }

  private _extrasCtx(): ExtrasContext {
    return { hass: this.hass!, t: (key, vars) => this.t(key, vars), format: (obj, state) => this.format(obj, state), uid: "dc-sched" };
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

  /**
   * Choix des zones nommées de l'étage (5 au plus). Un nom gardé par la programmation mais
   * absent de l'étage (zone renommée ou supprimée) reste affiché, pour pouvoir le retirer :
   * le serveur refuserait sinon le nettoyage.
   */
  private _renderNamedZones(d: SimpleSchedule) {
    const floor = zonesOf(this.localFloor).map((z) => z.name);
    const known = new Set(floor.map(zoneKey));
    const missing = d.namedZones.filter((n) => !known.has(zoneKey(n)));
    const chosen = new Set(d.namedZones.map(zoneKey));
    const toggle = (name: string) =>
      this._patch({ namedZones: chosen.has(zoneKey(name)) ? d.namedZones.filter((n) => zoneKey(n) !== zoneKey(name)) : [...d.namedZones, name] });
    const full = d.namedZones.length >= MAX_ZONES;
    return html`<div class="hint">${this.t("select_named_zones")}</div>
      <div class="actions" role="group" aria-label=${this.t("mode_named_zones")}>
        ${[...floor, ...missing].map((name) => {
          const on = chosen.has(zoneKey(name));
          return html`<button class="btn ${on ? "primary" : "outline"}" aria-pressed=${on ? "true" : "false"} ?disabled=${!on && full} @click=${() => toggle(name)}>${name}</button>`;
        })}
      </div>
      ${missing.map((name) => html`<div class="message">${this.t("named_zone_missing", { zone: name })}</div>`)}`;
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
    const names = weekdayNames(this.hass);
    const sel = this.entity("select", "suction_level");
    const suctions: string[] = sel?.attributes.options ?? [];
    const locked = this._locked(d);
    const extras = this._extrasCtx();
    return html`
      ${renderEntityLists(extras)}
      <input
        type="text"
        placeholder=${this.t("schedule_name")}
        aria-label=${this.t("schedule_name")}
        .value=${d.name}
        @input=${(e: Event) => this._patch({ name: (e.target as HTMLInputElement).value })}
      />
      <div class="group">${this.t("triggers_title")}</div>
      ${
        // Couper l'heure fixe n'a de sens qu'avec un autre déclencheur (on n'en ajoute plus ici).
        d.triggers.length || !d.timeEnabled
          ? html`<label class="check">${renderSwitch(d.timeEnabled, () => this._patch({ timeEnabled: !d.timeEnabled }), this.t("fixed_time"))} ${this.t("fixed_time")}</label>`
          : nothing
      }
      ${d.timeEnabled
        ? html`<div class="actions times">
            <input type="time" aria-label=${this.t("schedule_time")} .value=${d.time} @change=${(e: Event) => this._patch({ time: (e.target as HTMLInputElement).value })} />
            ${d.extraTimes.map(
              (time, i) => html`<span class="extra-time">
                <input
                  type="time"
                  aria-label=${this.t("schedule_time")}
                  .value=${time}
                  @change=${(e: Event) => this._patch({ extraTimes: d.extraTimes.map((x, j) => (j === i ? (e.target as HTMLInputElement).value : x)) })}
                />
                <button
                  class="icon-button"
                  title=${this.t("delete")}
                  aria-label=${this.t("label_value", { label: this.t("delete"), value: time })}
                  @click=${() => this._patch({ extraTimes: d.extraTimes.filter((_, j) => j !== i) })}
                >
                  ${icon(mdiClose, 16)}
                </button>
              </span>`,
            )}
          </div>`
        : nothing}
      ${serverTimeZoneHint(this.hass) ? html`<div class="hint">${this.t("schedule_time_server", { zone: serverTimeZoneHint(this.hass)! })}</div>` : nothing}
      ${renderDayPicker(names, d.days, this.t("days"), (days) => this._patch({ days }))}
      ${d.triggers.length && d.days.length < 7 ? html`<div class="hint">${this.t("days_condition_hint")}</div>` : nothing}
      ${d.triggers.map((tr, i) =>
        renderTrigger(extras, tr, i, triggerValid(tr), (next) =>
          this._patch({ triggers: next ? d.triggers.map((x, j) => (j === i ? next : x)) : d.triggers.filter((_, j) => j !== i) }),
        ),
      )}
      ${this._renderForeign(draft.foreign?.triggers, describeTrigger)}
      ${!d.timeEnabled && !d.triggers.length ? html`<div class="message">${this.t("no_trigger")}</div>` : nothing}
      ${awayOnCustomPresence(d) ? html`<div class="message">${this.t("away_custom_presence")}</div>` : nothing}
      ${locked
        ? html`<div class="hint">${this._summary(d)}</div>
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
      ${d.mode === "named" && !locked ? this._renderNamedZones(d) : nothing}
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
      ${this._renderSettings(d)}
      <div class="group">${this.t("conditions_title")}</div>
      ${renderChoice(
        nothing,
        this.t("presence"),
        [
          { value: "any" as Presence, label: this.t("presence_any") },
          { value: "skip" as Presence, label: this.t("presence_skip") },
          { value: "wait" as Presence, label: this.t("presence_wait") },
        ],
        d.presence,
        // Condition modifiée dans HA : gardée dans son mode, zone Maison dans un autre.
        (presence) => {
          const patch = presencePatch(d, presence, draft.source?.simple ?? draft.source?.editable?.schedule);
          if (patch) this._patch(patch);
        },
      )}
      ${d.presence !== "any" || d.triggers.some((t) => t.kind === "away") ? this._renderPresenceBasis(d) : nothing}
      ${d.presence === "wait"
        ? html`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${(e: Event) => this._patch({ waitHours: Number((e.target as HTMLSelectElement).value) })}>
              ${[...new Set([1, 2, 3, 4, 6, 8, 12, d.waitHours])].sort((a, b) => a - b).map((h) => html`<option value=${h} ?selected=${d.waitHours === h}>${this.t("hours_short", { count: h })}</option>`)}
            </select>
          </label>`
        : nothing}
      ${this.device?.entities.sensor?.cleaning_history
        ? html`<label class="check">${renderSwitch(d.notToday, () => this._patch({ notToday: !d.notToday }), this.t("not_today"))} ${this.t("not_today")}</label>`
        : nothing}
      ${d.conditions.map((c, i) =>
        renderCondition(extras, c, i, conditionValid(c), (next) =>
          this._patch({ conditions: next ? d.conditions.map((x, j) => (j === i ? next : x)) : d.conditions.filter((_, j) => j !== i) }),
        ),
      )}
      ${this._renderForeign(draft.foreign?.conditions, describeCondition)}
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

  static styles = [
    sectionStyles,
    css`
      .presence {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .presence .now {
        font-style: italic;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 2px 2px 2px 10px;
        border-radius: 16px;
        font-size: 13px;
        background: rgba(3, 169, 244, 0.14);
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
      }
      .presence select {
        max-width: 100%;
      }
      .compare {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .extra {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--divider-color);
      }
      .extra.invalid {
        border-color: var(--warning-color, #ffa600);
      }
      .extra-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: 500;
      }
      .extra-body {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 13px;
        color: var(--secondary-text-color);
        min-width: 0;
        flex: 1;
      }
      .field input,
      .field select {
        color: var(--primary-text-color);
      }
      .inline {
        display: flex;
        gap: 8px;
        align-items: flex-end;
      }
      .inline > input {
        flex: 1;
        min-width: 0;
      }
      .times {
        align-items: center;
        flex-wrap: wrap;
      }
      .extra-time {
        display: inline-flex;
        align-items: center;
      }
      .hint.warn {
        color: var(--warning-color, #ffa600);
      }
      details.settings {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      details.settings > summary {
        cursor: pointer;
        font-weight: 500;
        padding: 4px 0;
      }
      details.settings[open] > summary {
        margin-bottom: 8px;
      }
      details.settings > :not(summary) + :not(summary) {
        margin-top: 8px;
      }
    `,
  ];
}
