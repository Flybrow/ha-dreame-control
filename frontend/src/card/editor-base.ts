// Base des éditeurs visuels des cartes Lovelace (carte complète, tuile) : formulaire natif HA,
// choix du robot, schéma gardé tant que rien ne change, configuration nettoyée avant envoi.

import { LitElement, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { HomeAssistant } from "../ha-types";
import { languageGate, localize, type StringKey } from "../i18n";
import { EditorDevices } from "./editor-devices";

/** Champs communs aux cartes : robot choisi et menu de choix du robot. */
export interface RobotCardConfig {
  entry_id?: string;
  selector?: boolean;
}

export abstract class CardEditorBase<C extends RobotCardConfig> extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() protected _config?: C;
  /** Robots proposés (nouvel essai si HA ne répond pas encore). */
  private _list = new EditorDevices(this);

  /** Valeurs affichées quand la configuration ne les précise pas. */
  protected abstract readonly defaults: Partial<C>;
  /** Champs propres à la carte, après le choix du robot. */
  protected abstract fields(): unknown[];
  /** Libellés des champs propres à la carte. */
  protected abstract labels(): Record<string, string>;
  /** Aides des champs (facultatif). */
  protected helpers(): Record<string, string> {
    return {};
  }
  /** Ce qui change le schéma, en plus des robots et de la langue. */
  protected schemaKey(): string {
    return "";
  }
  /** Valeurs vides ou par défaut retirées (YAML propre), en plus de celles du robot. */
  protected abstract clean(config: C): void;

  setConfig(config: C): void {
    this._config = config;
  }

  protected willUpdate(): void {
    this._list.ensure(this.hass);
  }

  protected _t(key: StringKey) {
    return localize(this.hass, key);
  }

  /** Schéma gardé tant que robots, langue et variante sont les mêmes (sinon ha-form se redessine à chaque hass). */
  private _schemaCache?: { key: string; schema: unknown[] };

  private _schema() {
    const devices = this._list.devices;
    const key = `${devices.map((d) => `${d.entry_id}:${d.name}`).join(",")}|${this.hass?.language}|${this.schemaKey()}`;
    if (this._schemaCache?.key !== key) {
      const robot =
        devices.length > 1
          ? [
              { name: "entry_id", selector: { select: { mode: "dropdown", options: devices.map((d) => ({ value: d.entry_id, label: d.name })) } } },
              { name: "selector", selector: { boolean: {} } },
            ]
          : [];
      this._schemaCache = { key, schema: [...robot, ...this.fields()] };
    }
    return this._schemaCache.schema;
  }

  private _label = (field: { name: string }) =>
    ({ entry_id: this._t("editor_device"), selector: this._t("editor_selector"), ...this.labels() })[field.name] ?? field.name;

  private _helper = (field: { name: string }) => this.helpers()[field.name];

  private _changed(ev: CustomEvent<{ value: C }>): void {
    const config = { ...ev.detail.value };
    if (!config.entry_id) delete config.entry_id;
    if (config.selector !== false) delete config.selector;
    this.clean(config);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  render() {
    if (!this.hass || !this._config || !languageGate(this, this.hass)) return nothing;
    return html`<ha-form
      .hass=${this.hass}
      .data=${{ selector: true, ...this.defaults, ...this._config }}
      .schema=${this._schema()}
      .computeLabel=${this._label}
      .computeHelper=${this._helper}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}
