// Outil « Tapis » de l'éditeur : type et nettoyage de chaque tapis (modèles qui les reconnaissent).

import { html, nothing } from "lit";
import type { RoomSetting } from "../api";
import type { StringKey } from "../i18n";
import type { CarpetInfo, MapModel } from "../map/model";

export interface CarpetsCtx {
  t(key: StringKey, vars?: Record<string, string | number>): string;
  model?: MapModel;
  busy: boolean;
  cap(name: string): boolean;
  /** Étage affiché = celui du robot ; sinon message, et faux. */
  floorSelected(): boolean;
  settingCall(setting: RoomSetting): Promise<boolean>;
}

/** Pièce où se trouve le tapis : repère pour le retrouver sur la carte. */
const carpetRoom = (model: MapModel | undefined, c: CarpetInfo): string => {
  if (!model) return "";
  const [sx, sy] = model.toScreen(c.x, c.y);
  const room = model.rooms.find((r) => r.id === model.roomAt(sx, sy));
  return room ? ` · ${room.name}` : "";
};

export function renderCarpets(ctx: CarpetsCtx) {
  const { t } = ctx;
  const carpets = ctx.model?.carpetInfo ?? [];
  const typed = ctx.cap("carpet_type");
  const cleaned = ctx.cap("carpet_recognition");
  if (!carpets.length || (!typed && !cleaned)) return nothing;
  const types = [5, 6, 7, ...(ctx.cap("floor_mats") ? [8] : [])];
  const cleanings = [0, 1, 2, 3, 4, 5, 6];
  /** Type ou nettoyage d'un tapis : seulement sur l'étage sélectionné du robot (comme les pièces). */
  const send = (setting: "carpet_type" | "carpet_cleaning", c: CarpetInfo, value: number): boolean => {
    if (!ctx.floorSelected()) return false;
    void ctx.settingCall({ setting, carpet_id: c.id, object_type: c.objectType, value });
    return true;
  };
  // Choix refusé avant l'envoi (autre étage) : la liste revient à la valeur de la carte.
  const select = (label: string, options: number[], value: number | null, prefix: string, change: (v: number) => boolean) =>
    html`<label class="item">
      <span class="grow sub">${label}</span>
      <select
        ?disabled=${ctx.busy}
        @change=${(e: Event) => {
          const el = e.target as HTMLSelectElement;
          if (!change(Number(el.value))) el.value = value == null ? "" : String(value);
        }}
      >
        ${value == null || !options.includes(value) ? html`<option value="" selected disabled>—</option>` : nothing}
        ${options.map((o) => html`<option value=${o} ?selected=${o === value}>${t(`${prefix}${o}` as StringKey)}</option>`)}
      </select>
    </label>`;
  return html`
    <div class="row-label group">${t("carpets_title")}</div>
    ${carpets.map(
      (c: CarpetInfo, i) => html`<div class="list">
        <div class="item">
          <div class="grow title">${t("carpet_n", { n: i + 1 })}${carpetRoom(ctx.model, c)}${c.objectType === 0 ? html` <span class="sub">(${t("carpet_detected")})</span>` : nothing}</div>
        </div>
        ${typed ? select(t("carpet_type_label"), types, c.type, "carpet_type_", (v) => send("carpet_type", c, v)) : nothing}
        ${cleaned ? select(t("carpet_cleaning_label"), cleanings, c.cleaning, "carpet_cleaning_", (v) => send("carpet_cleaning", c, v)) : nothing}
      </div>`,
    )}
  `;
}
