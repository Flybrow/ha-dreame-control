// Base commune des sections (Nettoyage, Carte, Programmes).
//
// La vue principale possède la carte ; chaque section décrit ce que la carte
// doit afficher (formes, pièces sélectionnées) et reçoit les gestes de l'utilisateur.

import { LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { type DeviceInfo, entityOf, errorText, vacuumOf } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import type { DcMapView, MapTapDetail } from "../map/map-view";
import type { MapModel } from "../map/model";
import type { Shape } from "../map/shapes";
import { EMPTY_FLOOR, type Background, type LocalFloor } from "../map/local-map";
import type { Message } from "./widgets";

export interface MapState {
  shapes: Shape[];
  selected: ReadonlySet<number>;
  /** Masque les zones et murs enregistrés (l'éditeur les affiche en formes). */
  hideRestrictions: boolean;
  /** Carte affichée à la place du direct (ex. un nettoyage passé). */
  override?: { model: MapModel; label: string };
  /** Rangs affichés sur les pièces à la place de ceux du robot (ordre en cours de choix). */
  order?: ReadonlyMap<number, number>;
  /** Image de fond en cours de réglage (à la place de celle enregistrée). */
  background?: Background;
}

export const EMPTY_SELECTION: ReadonlySet<number> = new Set();
export const DEFAULT_MAP_STATE: MapState = { shapes: [], selected: EMPTY_SELECTION, hideRestrictions: false };

/** Mêmes formes (les sections recréent parfois le tableau à chaque rendu). */
const sameShapes = (a: Shape[], b: Shape[]) => a === b || (a.length === b.length && a.every((s, i) => s === b[i]));

export abstract class SectionBase extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  @property({ attribute: false }) model?: MapModel;
  @property({ attribute: false }) mapView?: DcMapView;
  /** Ajouts gardés par HA pour l'étage affiché (image de fond, meubles). */
  @property({ attribute: false }) localFloor: LocalFloor = EMPTY_FLOOR;

  private _lastState?: MapState;

  /** Action en cours : boutons bloqués. */
  @state() protected _busy = false;
  /** Résultat de la dernière action (ou son erreur). */
  @state() protected _message?: Message;

  /**
   * Lance une action : boutons bloqués pendant, message `success` (s'il y en a un) ou
   * l'erreur ensuite. Renvoie vrai si elle a réussi.
   */
  protected async _act(action: () => Promise<unknown>, success?: string): Promise<boolean> {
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

  protected t(key: StringKey, vars?: Record<string, string | number>): string {
    return localize(this.hass, key, vars);
  }

  protected get vacuum(): HassEntity | undefined {
    return vacuumOf(this.hass, this.device);
  }

  protected entity(platform: string, key: string): HassEntity | undefined {
    const id = this.device && entityOf(this.device, platform, key);
    return id ? this.hass?.states[id] : undefined;
  }

  protected format(obj: HassEntity, state?: string): string {
    return this.hass?.formatEntityState?.(obj, state) ?? state ?? obj.state;
  }

  /** Modifications non enregistrées (avertissement avant de changer d'onglet). */
  isDirty(): boolean {
    return false;
  }

  /** Ce que la carte doit afficher pour cette section. */
  mapState(): MapState {
    return DEFAULT_MAP_STATE;
  }

  onMapTap(_detail: MapTapDetail): void {}
  onShapeChange(_shape: Shape): void {}
  onShapeDelete(_shape: Shape): void {}
  /** Forme touchée sans être déplacée (point touché en mm). */
  onShapeTap(_shape: Shape, _mm: [number, number]): void {}
  onOverrideClose(): void {}

  /**
   * État de carte stable : le même objet tant que rien n'a changé (formes, sélection…),
   * pour que la carte ne soit pas redessinée à chaque rendu de la vue.
   */
  stableMapState(): MapState {
    const state = this.mapState();
    const prev = this._lastState;
    if (prev && sameShapes(prev.shapes, state.shapes) && prev.selected === state.selected && prev.hideRestrictions === state.hideRestrictions && prev.override === state.override && prev.order === state.order && prev.background === state.background) {
      return prev;
    }
    this._lastState = state;
    return state;
  }

  /** Prévient la vue quand l'état de carte voulu change. */
  protected updated(): void {
    const prev = this._lastState;
    if (this.stableMapState() === prev) return;
    this.dispatchEvent(new CustomEvent("map-state-changed", { bubbles: true, composed: true }));
  }
}
