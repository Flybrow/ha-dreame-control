// <dc-notifications-card> : notifications téléphone, liste « À faire » et
// rappel des commandes vocales Assist.

import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { DOMAIN, errorText, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { sectionStyles } from "./styles";
import { renderSwitch } from "./widgets";

interface NotifySettings {
  notify_targets: string[];
  notify_finished: boolean;
  notify_error: boolean;
  notify_consumable: boolean;
  todo_entity: string | null;
  consumable_threshold: number;
}

interface Payload {
  settings: NotifySettings;
  notify_services: string[];
  todo_entities: string[];
}

@customElement("dc-notifications-card")
export class DcNotificationsCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _data?: Payload;
  @state() private _error?: string;

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.hass || !this.device) return;
    this.hass
      .callWS<Payload>({ type: `${DOMAIN}/settings/get`, entry_id: this.device.entry_id })
      .then((d) => (this._data = d))
      .catch((err) => (this._error = errorText(err)));
  }

  private async _set(patch: Partial<NotifySettings>): Promise<void> {
    if (!this._data || !this.hass || !this.device) return;
    const settings = { ...this._data.settings, ...patch };
    this._data = { ...this._data, settings };
    try {
      await this.hass.callWS({ type: `${DOMAIN}/settings/set`, entry_id: this.device.entry_id, settings });
      this._error = undefined;
    } catch (err) {
      this._error = errorText(err);
    }
  }

  private _toggleTarget(target: string): void {
    const list = this._data!.settings.notify_targets;
    this._set({ notify_targets: list.includes(target) ? list.filter((t) => t !== target) : [...list, target] });
  }

  private _friendly(entityId: string): string {
    return this.hass?.states[entityId]?.attributes.friendly_name ?? entityId;
  }

  render() {
    const d = this._data;
    if (!d) return this._error ? html`<div class="message error">${this._error}</div>` : nothing;
    const s = d.settings;
    const toggle = (key: "notify_finished" | "notify_error" | "notify_consumable", label: StringKey) =>
      html`<div class="item"><div class="grow title">${this._t(label)}</div>${renderSwitch(s[key], () => this._set({ [key]: !s[key] }))}</div>`;
    return html`
      <div class="row-label group">${this._t("notifications_title")}</div>
      ${d.notify_services.length
        ? html`<div class="hint">${this._t("notify_targets")}</div>
            <div class="list">
              ${d.notify_services.map(
                (n) => html`<div class="item">
                  <div class="grow title">${n.replace(/^mobile_app_/, "").replace(/_/g, " ")}</div>
                  ${renderSwitch(s.notify_targets.includes(n), () => this._toggleTarget(n))}
                </div>`,
              )}
            </div>`
        : html`<div class="hint">${this._t("notify_none")}</div>`}
      ${s.notify_targets.length
        ? html`<div class="list">
            ${toggle("notify_finished", "notify_finished")} ${toggle("notify_error", "notify_error")}
            ${toggle("notify_consumable", "notify_consumable")}
          </div>`
        : nothing}
      <div class="item">
        <div class="grow title">${this._t("todo_list")}</div>
        <select @change=${(e: Event) => this._set({ todo_entity: (e.target as HTMLSelectElement).value || null })}>
          <option value="" ?selected=${!s.todo_entity}>${this._t("todo_none")}</option>
          ${d.todo_entities.map((id) => html`<option value=${id} ?selected=${s.todo_entity === id}>${this._friendly(id)}</option>`)}
        </select>
      </div>
      <div class="item">
        <div class="grow title">${this._t("wear_threshold")}</div>
        <select @change=${(e: Event) => this._set({ consumable_threshold: Number((e.target as HTMLSelectElement).value) })}>
          ${[5, 10, 15, 20, 30].map((v) => html`<option value=${v} ?selected=${s.consumable_threshold === v}>${v} %</option>`)}
        </select>
      </div>
      ${this._error ? html`<div class="message error">${this._error}</div>` : nothing}

      <div class="row-label group">${this._t("assist_title")}</div>
      <div class="hint">${this._t("assist_hint")}</div>
    `;
  }

  static styles = sectionStyles;
}
