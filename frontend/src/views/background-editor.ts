// <dc-background-editor> : image de fond de l'étage affiché (Carte & zones › Image de fond).
// Choisir une image l'envoie à HA et la pose sur toute la carte ; « Régler » affiche un cadre
// à faire glisser (position) ou à tirer par un coin (taille), plus rotation et opacité.
// L'éditeur de carte transmet le cadre et ses déplacements (voir mapPart / onFrameChange).

import { LitElement, css, html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { deleteImage, errorText, setBackground, uploadImage, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { icon, mdiContentSave, mdiDelete, mdiFitToPageOutline, mdiImagePlus, mdiMinus, mdiPencil, mdiPlus, mdiRotateLeft, mdiRotateRight, mdiUndo } from "../icons";
import {
  EMPTY_FLOOR,
  backgroundShape,
  fitBackground,
  normalizeAngle,
  placementFromShape,
  rotateBackground,
  samePlacement,
  zoomBackground,
  type Background,
  type LocalFloor,
} from "../map/local-map";
import type { MapModel } from "../map/model";
import type { Shape } from "../map/shapes";
import { ImageTooLarge, UnreadableImage, prepareImage } from "./background-image";
import { sectionStyles } from "./styles";

/** L'étage affiché a changé pendant l'envoi de l'image : elle n'est pas posée sur l'autre. */
class FloorChanged extends Error {}

/** Pas des boutons de taille : 2 %. */
const ZOOM_STEP = 1.02;
const NO_SHAPES: Shape[] = [];

@customElement("dc-background-editor")
export class DcBackgroundEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;
  @property({ attribute: false }) model?: MapModel;
  @property({ attribute: false }) floor: LocalFloor = EMPTY_FLOOR;

  /** Placement affiché à la place de celui enregistré (réglage en cours, opacité qui glisse). */
  @state() private _draft?: Background;
  @state() private _aligning = false;
  @state() private _busy = false;
  @state() private _message?: { text: string; error?: boolean };
  @query("input[type=file]") private _file?: HTMLInputElement;
  /** Étage du réglage en cours : un autre étage a une autre image. */
  private _floorId?: number;
  /** Cadre affiché, même objet tant que le placement ne change pas (pas de redessin). */
  private _frame: { of?: Background; shapes: Shape[] } = { shapes: NO_SHAPES };

  private t(key: StringKey, vars?: Record<string, string | number>): string {
    return localize(this.hass, key, vars);
  }

  private get _saved(): Background | undefined {
    return this.floor.background;
  }

  isDirty(): boolean {
    return this._aligning && !samePlacement(this._draft, this._saved);
  }

  /** Ce que la carte doit montrer : l'image en cours de réglage et son cadre. */
  mapPart(): { shapes: Shape[]; background?: Background } {
    const draft = this._draft;
    if (!draft) return { shapes: NO_SHAPES };
    if (!this._aligning) return { shapes: NO_SHAPES, background: draft };
    if (this._frame.of !== draft) this._frame = { of: draft, shapes: [backgroundShape(draft)] };
    return { shapes: this._frame.shapes, background: draft };
  }

  /** Cadre déplacé ou redimensionné sur la carte. */
  onFrameChange(shape: Shape): void {
    if (this._aligning && this._draft) this._setDraft(placementFromShape(this._draft, shape));
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    const floorId = this.model?.floorId;
    if (changed.has("model") && floorId !== undefined && this._floorId !== undefined && floorId !== this._floorId) {
      // Autre étage : le réglage portait sur l'image de l'ancien.
      if (this.isDirty()) this._message = { text: this.t("edit_map_changed"), error: true };
      this._aligning = false;
      this._setDraft(undefined);
    }
    if (floorId !== undefined) this._floorId = floorId;
  }

  private _setDraft(draft: Background | undefined): void {
    if (draft === this._draft) return;
    this._draft = draft;
    // L'éditeur de carte redemande ce qu'il faut afficher.
    this.dispatchEvent(new CustomEvent("background-change", { bubbles: true, composed: true }));
  }

  private async _save(background: Background | null): Promise<boolean> {
    if (!this.hass || !this.device || this._floorId === undefined) return false;
    this._busy = true;
    this._message = undefined;
    try {
      await setBackground(this.hass, this.device.entry_id, this._floorId, background);
      return true;
    } catch (err) {
      this._message = { text: this.t("error_prefix", { error: errorText(err, this.hass) }), error: true };
      return false;
    } finally {
      this._busy = false;
    }
  }

  private async _pick(): Promise<void> {
    const input = this._file;
    const file = input?.files?.[0];
    if (input) input.value = "";
    const { hass, device, model } = this;
    // Étage et carte au moment du choix : l'envoi prend du temps, l'étage peut changer entre-temps.
    const floorId = this._floorId;
    if (!file || !hass || !device || !model || floorId === undefined) return;
    if (this.isDirty() && !confirm(this.t("bg_discard_confirm"))) return;
    this._busy = true;
    this._message = undefined;
    let imageId: string | undefined;
    try {
      const image = await prepareImage(file);
      imageId = await uploadImage(hass, image.blob, image.name);
      if (this._floorId !== floorId) throw new FloorChanged();
      const placement = fitBackground(model, imageId, image.width, image.height);
      await setBackground(hass, device.entry_id, floorId, placement);
      // Étage changé pendant l'enregistrement : l'image est posée sur le sien, pas de réglage ici.
      if (this._floorId !== floorId) return;
      // Posée sur toute la carte : reste à la caler.
      this._aligning = true;
      this._setDraft(placement);
      this._message = { text: this.t("bg_added") };
    } catch (err) {
      // Image envoyée mais pas enregistrée : retirée de HA (pas de fichier orphelin).
      if (imageId) deleteImage(hass, imageId).catch(() => undefined);
      const text =
        err instanceof FloorChanged
          ? this.t("edit_map_changed")
          : err instanceof UnreadableImage
            ? this.t("bg_unreadable")
            : err instanceof ImageTooLarge || (err as { code?: string }).code === "image_too_large"
              ? this.t("bg_too_large")
              : this.t("error_prefix", { error: errorText(err, hass) });
      this._message = { text, error: true };
    } finally {
      this._busy = false;
    }
  }

  private _startAligning(): void {
    if (!this._saved) return;
    this._aligning = true;
    this._message = undefined;
    this._setDraft({ ...this._saved });
  }

  private _cancel(): void {
    this._aligning = false;
    this._message = undefined;
    this._setDraft(undefined);
  }

  private async _confirmAlign(): Promise<void> {
    if (!this._draft) return;
    if (await this._save(this._draft)) {
      this._aligning = false;
      this._setDraft(undefined);
      this._message = { text: this.t("bg_saved") };
    }
  }

  private async _remove(): Promise<void> {
    if (!confirm(this.t("bg_remove_confirm"))) return;
    if (await this._save(null)) {
      this._aligning = false;
      this._setDraft(undefined);
      this._message = undefined;
    }
  }

  /** Opacité : suit le curseur en direct, enregistrée au relâchement (hors réglage). */
  private _opacity(ev: Event, commit: boolean): void {
    const base = this._draft ?? this._saved;
    if (!base) return;
    const next = { ...base, opacity: Number((ev.target as HTMLInputElement).value) / 100 };
    this._setDraft(next);
    if (!commit || this._aligning) return;
    void this._save(next).then(() => {
      // Pendant l'envoi, un nouveau glissement a pu remplacer le brouillon : on le garde.
      if (this._draft === next && !this._aligning) this._setDraft(undefined);
    });
  }

  private _adjust(change: (bg: Background) => Background): void {
    if (this._draft) this._setDraft(change(this._draft));
  }

  private _renderOpacity(bg: Background) {
    const value = Math.round(bg.opacity * 100);
    return html`<div class="row">
      <span class="row-label">${this.t("bg_opacity")} · <b>${value} %</b></span>
      <input
        type="range"
        min="5"
        max="100"
        step="5"
        aria-label=${this.t("bg_opacity")}
        .value=${String(value)}
        ?disabled=${this._busy}
        @input=${(e: Event) => this._opacity(e, false)}
        @change=${(e: Event) => this._opacity(e, true)}
      />
    </div>`;
  }

  private _renderAlign(bg: Background) {
    const button = (label: StringKey, path: string, change: (b: Background) => Background) =>
      html`<button class="btn icon-only" title=${this.t(label)} aria-label=${this.t(label)} @click=${() => this._adjust(change)}>${icon(path)}</button>`;
    return html`
      <div class="hint">${this.t("bg_align_hint")}</div>
      <div class="row">
        <span class="row-label">${this.t("bg_rotation")} · <b>${bg.angle}°</b></span>
        <div class="rotation">
          ${button("bg_rotate_left", mdiRotateLeft, (b) => rotateBackground(b, 90))}
          <input
            type="range"
            min="-180"
            max="180"
            step="0.5"
            aria-label=${this.t("bg_rotation")}
            .value=${String(bg.angle)}
            @input=${(e: Event) => this._adjust((b) => ({ ...b, angle: normalizeAngle(Number((e.target as HTMLInputElement).value)) }))}
          />
          ${button("bg_rotate_right", mdiRotateRight, (b) => rotateBackground(b, -90))}
        </div>
      </div>
      <div class="item">
        <div class="grow title">${this.t("bg_size")}</div>
        ${button("bg_smaller", mdiMinus, (b) => zoomBackground(b, 1 / ZOOM_STEP))}
        ${button("bg_larger", mdiPlus, (b) => zoomBackground(b, ZOOM_STEP))}
        <button
          class="btn outline"
          @click=${() => this.model && this._adjust((b) => ({ ...fitBackground(this.model!, b.image_id, b.width, b.height), opacity: b.opacity }))}
        >
          ${icon(mdiFitToPageOutline, 18)} ${this.t("bg_fit")}
        </button>
      </div>
      ${this._renderOpacity(bg)}
      <div class="actions">
        <button class="btn primary big" ?disabled=${this._busy || !this.isDirty()} @click=${this._confirmAlign}>${icon(mdiContentSave, 18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("cancel")} aria-label=${this.t("cancel")} ?disabled=${this._busy} @click=${this._cancel}>${icon(mdiUndo)}</button>
      </div>
    `;
  }

  render() {
    const saved = this._saved;
    const shown = this._draft ?? saved;
    const ready = !!this.model && !this.model.empty && !this._busy;
    return html`
      <input type="file" accept="image/*" hidden @change=${this._pick} />
      <div class="hint">${this.t("bg_intro")}</div>
      ${this._aligning && shown
        ? this._renderAlign(shown)
        : shown
          ? html`${this._renderOpacity(shown)}
              <div class="actions">
                <button class="btn outline" ?disabled=${!ready} @click=${this._startAligning}>${icon(mdiPencil, 18)} ${this.t("bg_adjust")}</button>
                <button class="btn outline" ?disabled=${!ready} @click=${() => this._file?.click()}>${icon(mdiImagePlus, 18)} ${this.t("bg_replace")}</button>
                <button class="btn icon-only" title=${this.t("bg_remove")} aria-label=${this.t("bg_remove")} ?disabled=${!ready} @click=${this._remove}>
                  ${icon(mdiDelete)}
                </button>
              </div>`
          : html`<div class="actions">
              <button class="btn primary" ?disabled=${!ready} @click=${() => this._file?.click()}>${icon(mdiImagePlus, 18)} ${this.t("bg_choose")}</button>
            </div>`}
      ${this._message?.text ? html`<div role="status" aria-live="polite" class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>` : nothing}
    `;
  }

  static styles = [
    sectionStyles,
    css`
      /* Quart de tour, réglage fin, quart de tour : sur une ligne. */
      .rotation {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .rotation input {
        flex: 1;
        min-width: 0;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "dc-background-editor": DcBackgroundEditor;
  }
}
