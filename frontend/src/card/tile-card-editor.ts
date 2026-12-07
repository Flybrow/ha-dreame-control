// <dreame-control-tile-card-editor> : configuration visuelle de la tuile.

import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { EditorDevices } from "./editor-devices";
import type { HomeAssistant } from "../ha-types";
import { languageGate, localize, type StringKey } from "../i18n";
import { TILE_BUTTONS, type TileConfig } from "./tile-config";

@customElement("dreame-control-tile-card-editor")
export class DreameControlTileCardEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: TileConfig;
  /** Robots proposés (nouvel essai si HA ne répond pas encore). */
  private _list = new EditorDevices(this);

  private get _devices() {
    return this._list.devices;
  }

  setConfig(config: TileConfig): void {
    this._config = config;
  }

  protected willUpdate(): void {
    this._list.ensure(this.hass);
  }

  private _t(key: StringKey) {
    return localize(this.hass, key);
  }

  /** Schéma gardé tant que robots, langue et variante sont les mêmes (sinon ha-form se redessine à chaque hass). */
  private _schemaCache?: { key: string; schema: unknown[] };

  private _schema() {
    const key = `${this._devices.map((d) => `${d.entry_id}:${d.name}`).join(",")}|${this.hass?.language}|`;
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
      { name: "name", selector: { text: {} } },
      {
        name: "buttons",
        selector: { select: { multiple: true, mode: "list", options: TILE_BUTTONS.map((b) => ({ value: b.id, label: this._t(b.label) })) } },
      },
    ];
  }

  private _labels = (f: { name: string }) =>
    ({ entry_id: this._t("editor_device"), selector: this._t("editor_selector"), name: this._t("editor_name"), buttons: this._t("editor_buttons") })[f.name] ?? f.name;

  private _changed(ev: CustomEvent<{ value: TileConfig }>): void {
    const config = { ...ev.detail.value };
    if (!config.entry_id) delete config.entry_id;
    if (!config.name) delete config.name;
    if (config.selector !== false) delete config.selector;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  render() {
    if (!this.hass || !this._config || !languageGate(this, this.hass)) return nothing;
    return html`<ha-form
      .hass=${this.hass}
      .data=${{ buttons: ["start_pause", "stop", "dock", "locate"], selector: true, ...this._config }}
      .schema=${this._schema()}
      .computeLabel=${this._labels}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}
