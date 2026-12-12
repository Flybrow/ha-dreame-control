// Versions précédentes des zones et murs (sauvegardées par HA avant chaque modification),
// restaurables depuis l'éditeur.

import { html, nothing } from "lit";
import { isDisplayedFloorSelected, type Snapshot } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import type { StringKey } from "../i18n";
import type { MapModel } from "../map/model";
import { formatDateTime } from "./format";

export interface SnapshotsCtx {
  t(key: StringKey, vars?: Record<string, string | number>): string;
  hass?: HomeAssistant;
  model?: MapModel;
  vacuum?: HassEntity;
  /** Étage (carte enregistrée) en cours d'édition. */
  mapId?: number;
  history: readonly Snapshot[];
  busy: boolean;
  restore(snapshot: Snapshot): void;
}

export function renderSnapshots(ctx: SnapshotsCtx) {
  const { t, model, mapId } = ctx;
  // Versions restaurables sur l'étage affiché, comme le vérifie le serveur : étage noté égal ;
  // anciennes versions (sans clé d'étage) : étage ou carte en direct de cet étage ; sans
  // étage noté : jamais (refusées, l'étage ne peut pas être vérifié).
  const items = ctx.history.filter((s) => s.map_id != null && (mapId === undefined || s.map_id === mapId || (!s.floor_key && s.map_id === model?.mapId)));
  // Le serveur restaure sur l'étage sélectionné du robot : autre étage affiché, rien à proposer.
  const selected = isDisplayedFloorSelected(model?.floorId, ctx.vacuum);
  return html`
    <div class="row-label">${t("history_title")}</div>
    ${items.length && !selected ? html`<div class="hint">${t("floor_not_selected")}</div>` : nothing}
    ${items.length
      ? html`<div class="list">
          ${items.map(
            (s) => html`<div class="item">
              <div class="grow">
                <div class="title">${formatDateTime(ctx.hass, s.ts, { dateStyle: "medium", timeStyle: "short" })}</div>
                <div class="sub">${t("history_counts", { no_go: s.data.zones.length, no_mop: s.data.no_mops.length, walls: s.data.walls.length })}</div>
              </div>
              <button class="btn" ?disabled=${ctx.busy || !selected} @click=${() => ctx.restore(s)}>${t("restore")}</button>
            </div>`,
          )}
        </div>`
      : html`<div class="hint">${t("history_empty")}</div>`}
  `;
}
