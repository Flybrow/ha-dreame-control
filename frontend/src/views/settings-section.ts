// <dc-settings-section> : réglages de l'appareil, regroupés par thème.
// Générique : toute entité de réglage connue de l'intégration apparaît, les
// clés inconnues tombent dans « Autres » (nouveaux modèles compris).

import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { isAdmin } from "../api";
import type { StringKey } from "../i18n";
import { entityLabel, isUsable, renderEntityControl } from "./entity-controls";
import { SectionBase } from "./section";
import { sectionStyles } from "./styles";
import { renderDeviceInfo } from "./device-info";
import "./migration-card";
import "./backup-card";
import "./notifications-card";

interface Group {
  title: StringKey;
  match: RegExp;
}

// Ordre d'affichage ; la première règle qui correspond l'emporte.
const GROUPS: Group[] = [
  { title: "group_dnd", match: /^dnd/ },
  { title: "group_station", match: /(auto_empty|dust_collect|self_clean|drying|auto_water|auto_add_detergent|auto_mount|station|washing|drainage|hot_water|wash)/ },
  { title: "group_carpet", match: /carpet/ },
  { title: "group_cleaning", match: /(suction|water_volume|cleaning_mode|cleaning_route|mop|wetness|resume_cleaning|cleangenius|tight_mopping|cleaning_times|side_reach|intensive|edge|collision|obstacle|pet|stain)/ },
  { title: "group_sound", match: /(volume|voice|sound|audio)/ },
  { title: "group_map", match: /(multi_floor|map_rotation|mapping|map_)/ },
  { title: "group_security", match: /(child_lock|camera|light|led)/ },
  { title: "group_other", match: /./ },
];

/** Clés gérées ailleurs (onglets Nettoyage, Carte, Entretien) ou internes. */
const EXCLUDED = /^(room_\d+_|selected_map$|reset_|clear_warning$|customized_cleaning$|cleaning_sequence$|start_mapping$|start_fast_mapping$|shortcut_\d+$)/;
const SETTING_PLATFORMS = ["switch", "select", "number", "time", "button"];
/** Actions à confirmer : vidange, vidage du réservoir, auto-réparation de la base, sauvegarde de carte. */
const DANGEROUS = /^(water_tank_draining|empty_water_tank|base_station_self_repair|backup_saved_map)$/;

/** Texte comparable : sans accents ni majuscules. */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();

@customElement("dc-settings-section")
export class DcSettingsSection extends SectionBase {
  /** Recherche : seuls les réglages dont le libellé (ou le groupe) contient ce texte. */
  @state() private _query = "";

  render() {
    const hass = this.hass;
    const device = this.device;
    if (!hass || !device) return nothing;
    const query = fold(this._query);

    const grouped = new Map<StringKey, Array<{ key: string; id: string }>>();
    for (const platform of SETTING_PLATFORMS) {
      for (const [key, id] of Object.entries(device.entities[platform] ?? {})) {
        if (EXCLUDED.test(key) || !isUsable(hass.states[id])) continue;
        const group = GROUPS.find((g) => g.match.test(key))!.title;
        if (query && !fold(`${entityLabel(hass.states[id], device.name)} ${this.t(group)}`).includes(query)) continue;
        if (!grouped.has(group)) grouped.set(group, []);
        grouped.get(group)!.push({ key, id });
      }
    }

    return html`
      <div class="block">
        <input
          class="search"
          type="search"
          .value=${this._query}
          placeholder=${this.t("settings_search")}
          aria-label=${this.t("settings_search")}
          @input=${(e: Event) => (this._query = (e.target as HTMLInputElement).value)}
        />
        ${query && !grouped.size ? html`<div class="hint">${this.t("settings_no_match", { text: this._query.trim() })}</div>` : nothing}
      </div>
      <dc-migration-card class="block" ?console=${this.hasAttribute("console")} .hass=${hass} .device=${device}></dc-migration-card>
      ${GROUPS.filter((g) => grouped.has(g.title)).map(
        (g) => html`
          <div class="block">
          <h3 class="block-title">${this.t(g.title)}</h3>
          <div class="list">
            ${grouped.get(g.title)!.map(({ key, id }) => {
              const obj = hass.states[id];
              return renderEntityControl(
                hass,
                obj,
                entityLabel(obj, device.name),
                DANGEROUS.test(key) ? (label) => this.t("confirm_action", { action: label }) : undefined,
              );
            })}
          </div>
          </div>
        `,
      )}
      ${query ? nothing : renderDeviceInfo(device, this.vacuum, (key) => this.t(key))}
      ${isAdmin(hass)
        ? html`<div class="block"><dc-notifications-card ?console=${this.hasAttribute("console")} .hass=${hass} .device=${device}></dc-notifications-card></div>
            <div class="block"><dc-backup-card ?console=${this.hasAttribute("console")} .hass=${hass} .device=${device} .model=${this.model}></dc-backup-card></div>`
        : html`<div class="block"><div class="hint">${this.t("admin_only_settings")}</div></div>`}
    `;
  }

  static styles = sectionStyles;
}
