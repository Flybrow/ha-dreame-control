// Menu de l'appui long sur la carte : actions sur la pièce touchée (nettoyer, ajouter à la
// sélection, réglages) et sur le point (aller ici, nettoyer autour, placer le routeur).
// Contrôleur de la vue : l'appui en cours reste à la vue (focus, fermeture au changement d'étage).

import { html, nothing, type ReactiveController, type ReactiveControllerHost } from "lit";
import { callDreame, isAdmin, type DeviceInfo } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import type { StringKey } from "../i18n";
import { icon, mdiBroom, mdiBullseye, mdiCog, mdiMapMarker, mdiPlus, mdiRouterWireless } from "../icons";
import type { MapHoldDetail } from "../map/map-view";
import type { MapModel } from "../map/model";
import type { SectionBase } from "./section";
import type { Section } from "./sections";
import { isAvailable, replacesTask } from "./vacuum-actions";

export type HoldAction = "clean" | "select" | "settings" | "goto" | "spot" | "router";

export interface HoldHost extends ReactiveControllerHost {
  readonly hass?: HomeAssistant;
  readonly device?: DeviceInfo;
  readonly renderRoot: HTMLElement | DocumentFragment;
}

export interface HoldDeps {
  t(key: StringKey, vars?: Record<string, string | number>): string;
  vacuum(): HassEntity | undefined;
  /** Appui en cours (état de la vue). */
  current(): MapHoldDetail | undefined;
  close(): void;
  /** Carte touchée : aperçu (récupération, historique, Wi-Fi) ou carte en direct. */
  preview(): MapModel | undefined;
  live(): MapModel | undefined;
  /** Onglet proposé par la vue (« ajouter à la sélection », « réglages »). */
  hasSection(section: Section): boolean;
  /** Ouvre un onglet puis agit sur sa section. */
  withSection(section: Section, action: (el: SectionBase) => void): void;
  /** Taille de la carte (le menu n'en dépasse pas). */
  mapSize(): { width: number; height: number } | undefined;
}

export class HoldMenu implements ReactiveController {
  constructor(
    private readonly _host: HoldHost,
    private readonly _deps: HoldDeps,
  ) {
    _host.addController(this);
  }

  hostConnected(): void {}

  run(kind: HoldAction): void {
    const t = this._deps.t;
    const hold = this._deps.current();
    const vac = this._deps.vacuum();
    const hass = this._host.hass;
    this._deps.close();
    if (!hold || !vac || !hass) return;
    const [x, y] = hold.mm;
    const done = (p: Promise<unknown>) => p.catch(() => undefined);
    // Nettoyer la pièce, aller ici, nettoyer autour : remplacent la tâche en cours.
    if ((kind === "clean" || kind === "goto" || kind === "spot") && replacesTask(vac) && !confirm(t("replace_task_confirm"))) return;
    switch (kind) {
      case "clean":
        done(callDreame(hass, "vacuum_clean_segment", vac.entity_id, { segments: [hold.room] }));
        break;
      case "goto":
        done(callDreame(hass, "vacuum_goto", vac.entity_id, { x, y }));
        break;
      case "spot":
        done(callDreame(hass, "vacuum_clean_spot", vac.entity_id, { points: [[x, y]], repeats: 1 }));
        break;
      case "router":
        // Position du routeur pour la carte Wi-Fi (refusée par le robot pendant un nettoyage).
        done(callDreame(hass, "vacuum_set_router_position", vac.entity_id, { x, y }));
        break;
      case "select":
        this._deps.withSection("clean", (el) => (el as SectionBase & { selectRoom?(id: number): void }).selectRoom?.(hold.room));
        break;
      case "settings":
        this._deps.withSection("edit", (el) => (el as SectionBase & { openRoom?(id: number): void }).openRoom?.(hold.room));
        break;
    }
  }

  render(hold: MapHoldDetail) {
    const t = this._deps.t;
    const preview = this._deps.preview();
    const wifiPreview = !!preview?.wifi;
    const shown = preview ?? this._deps.live();
    const room = wifiPreview ? undefined : shown?.rooms.find((r) => r.id === hold.room && !r.hidden);
    const router = this._host.device?.capabilities?.wifi_map && isAdmin(this._host.hass);
    if (wifiPreview && !router) return nothing;
    const ready = isAvailable(this._deps.vacuum());
    const size = this._deps.mapSize();
    const w = size?.width ?? 300;
    const h = size?.height ?? 300;
    // Placé au doigt, sans dépasser de la carte.
    const left = Math.max(8, Math.min(hold.x - 110, w - 228));
    const top = hold.y + 230 > h ? Math.max(8, hold.y - 230) : hold.y + 12;
    const item = (kind: HoldAction, path: string, label: string) =>
      html`<button role="menuitem" ?disabled=${!ready} @click=${() => this.run(kind)}>${icon(path, 18)}<span>${label}</span></button>`;
    return html`
      <div class="hold-backdrop" @click=${() => this._deps.close()} @contextmenu=${(e: Event) => e.preventDefault()}></div>
      <div class="hold-menu" role="menu" style="left:${left}px;top:${top}px" @keydown=${this._onKey}>
        ${room
          ? html`<div class="hold-title">${room.name}</div>
              ${item("clean", mdiBroom, t("clean_this_room"))}
              ${this._deps.hasSection("clean") ? item("select", mdiPlus, t("add_to_selection")) : nothing}
              ${this._deps.hasSection("edit") ? item("settings", mdiCog, t("room_menu_settings")) : nothing}
              <div class="hold-sep"></div>`
          : nothing}
        ${wifiPreview ? nothing : html`${item("goto", mdiMapMarker, t("go_here"))} ${item("spot", mdiBullseye, t("clean_spot"))}`}
        ${router ? item("router", mdiRouterWireless, t("router_here")) : nothing}
      </div>
    `;
  }

  /** Au clavier : Échap ferme, flèches haut / bas passent d'une action à l'autre. */
  private _onKey = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      this._deps.close();
      return;
    }
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    ev.preventDefault();
    const root = this._host.renderRoot;
    const items = [...root.querySelectorAll<HTMLButtonElement>(".hold-menu button:not([disabled])")];
    const index = items.indexOf((root as ShadowRoot).activeElement as HTMLButtonElement);
    const next = (index + (ev.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };
}
