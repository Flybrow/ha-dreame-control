// <dreame-control-card-editor> : configuration visuelle de la carte (formulaire natif HA).

import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { fetchDevices, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { SECTIONS } from "../views/sections";
import type { CardConfig } from "./card";

@customElement("dreame-control-card-editor")
export class DreameControlCardEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: CardConfig;
  @state() private _devices: DeviceInfo[] = [];
  private _loaded = false;

  protected willUpdate(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      fetchDevices(this.hass)
        .then((d) => (this._devices = d))
        .catch(() => undefined);
    }
  }

  setConfig(config: CardConfig): void {
    this._config = config;
  }

  private _t(key: StringKey) {
    return localize(this.hass, key);
  }

  /** Schéma gardé tant que robots, langue et variante sont les mêmes (sinon ha-form se redessine à chaque hass). */
  private _schemaCache?: { key: string; schema: unknown[] };

  private _schema() {
    const key = `${this._devices.map((d) => `${d.entry_id}:${d.name}`).join(",")}|${this.hass?.language}|${this._config?.variant ?? "full"}`;
    if (this._schemaCache?.key !== key) this._schemaCache = { key, schema: this._buildSchema() };
    return this._schemaCache.schema;
  }

  private _buildSchema() {
    return [
      ...(this._devices.length > 1
        ? [
            { name: "entry_id", selector: { select: { mode: "dropdown", options: this._devices.map((d) => ({ value: d.entry_id, label: d.name })) } } },
            { name: "selector", selector: { boolean: {} } },
          ]
        : []),
      {
        name: "variant",
        selector: {
          select: {
            mode: "list",
            options: [
              { value: "full", label: this._t("variant_full") },
              { value: "compact", label: this._t("variant_compact") },
              { value: "map", label: this._t("variant_map") },
            ],
          },
        },
      },
      ...((this._config?.variant ?? "full") === "full"
        ? [
            {
              name: "tabs",
              selector: { select: { multiple: true, mode: "list", options: SECTIONS.map((s) => ({ value: s.id, label: this._t(s.label) })) } },
            },
          ]
        : []),
      { name: "height", selector: { text: {} } },
    ];
  }

  private _labels = (field: { name: string }) =>
    ({ entry_id: this._t("editor_device"), selector: this._t("editor_selector"), variant: this._t("editor_variant"), tabs: this._t("editor_tabs"), height: this._t("editor_height") })[field.name] ?? field.name;

  private _helpers = (field: { name: string }) =>
    ({ tabs: this._t("editor_tabs_help"), height: this._t("editor_height_help"), selector: this._t("editor_selector_help") })[
      field.name as "tabs" | "height" | "selector"
    ];

  private _changed(ev: CustomEvent<{ value: CardConfig }>): void {
    const config = { ...ev.detail.value };
    // Valeurs vides retirées pour garder un YAML propre.
    for (const key of ["entry_id", "height"] as const) if (!config[key]) delete config[key];
    if (!config.tabs?.length || config.variant !== "full") delete config.tabs;
    if (config.selector !== false) delete config.selector;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  render() {
    if (!this.hass || !this._config) return nothing;
    return html`<ha-form
      .hass=${this.hass}
      .data=${{ variant: "full", selector: true, ...this._config }}
      .schema=${this._schema()}
      .computeLabel=${this._labels}
      .computeHelper=${this._helpers}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}
