// Contrôle générique d'une entité de réglage (switch, select, number, time, button).
// Les libellés et valeurs viennent des traductions de l'intégration (HA).

import { html, nothing } from "lit";
import type { HassEntity, HomeAssistant } from "../ha-types";
import { renderSwitch } from "./widgets";

/** Libellé d'une entité sans le nom de l'appareil en préfixe. */
/**
 * Refus de HA : le champ reprend la valeur réelle (Lit ne réécrit pas une valeur
 * inchangée, le select ou le curseur garderait sinon la valeur refusée).
 */
const revertOnError = (e: Event, actual: string, call: Promise<unknown>): void => {
  const el = e.target as HTMLInputElement | HTMLSelectElement;
  call.catch(() => {
    el.value = actual;
  });
};

/** Refus d'une action : Home Assistant l'affiche déjà ; pas de rejet non géré en plus. */
const quiet = (call: Promise<unknown>): void => {
  call.catch(() => undefined);
};

export const entityLabel = (obj: HassEntity, deviceName?: string): string => {
  const name: string = obj.attributes.friendly_name ?? obj.entity_id;
  if (deviceName && name.startsWith(`${deviceName} `)) {
    const rest = name.slice(deviceName.length + 1);
    return rest.charAt(0).toUpperCase() + rest.slice(1);
  }
  return name;
};

/** Entité utilisable : disponible, et pour une liste, au moins deux choix. */
export const isUsable = (obj?: HassEntity): obj is HassEntity =>
  !!obj && obj.state !== "unavailable" && !(Array.isArray(obj.attributes.options) && obj.attributes.options.length < 2);

const format = (hass: HomeAssistant, obj: HassEntity, state?: string) =>
  hass.formatEntityState?.(obj, state) ?? state ?? obj.state;

/** Seuil au-delà duquel une liste de choix passe en menu déroulant. */
const MAX_SEGMENTS = 4;

export const renderEntityControl = (
  hass: HomeAssistant,
  obj: HassEntity,
  label: string,
  confirmText?: (label: string) => string,
) => {
  const domain = obj.entity_id.split(".")[0];
  const id = obj.entity_id;
  switch (domain) {
    case "switch":
      return html`<div class="item">
        <div class="grow title">${label}</div>
        ${renderSwitch(obj.state === "on", () => quiet(hass.callService("switch", "toggle", { entity_id: id })), label)}
      </div>`;
    case "select": {
      const options: string[] = obj.attributes.options ?? [];
      const pick = (option: string) => hass.callService("select", "select_option", { entity_id: id, option });
      if (options.length <= MAX_SEGMENTS) {
        return html`<div class="row">
          <span class="row-label">${label}</span>
          <div class="segmented" role="group" aria-label=${label}>
            ${options.map(
              (o) =>
                html`<button class=${obj.state === o ? "on" : ""} aria-pressed=${obj.state === o ? "true" : "false"} @click=${() => quiet(pick(o))}>
                  ${format(hass, obj, o)}
                </button>`,
            )}
          </div>
        </div>`;
      }
      return html`<div class="item">
        <div class="grow title">${label}</div>
        <select aria-label=${label} @change=${(e: Event) => revertOnError(e, obj.state, pick((e.target as HTMLSelectElement).value))}>
          ${
            // État inconnu ou hors des options : sans option vide, la première paraîtrait
            // choisie et la sélectionner ne changerait rien.
            options.includes(obj.state) ? nothing : html`<option value="" disabled selected>—</option>`
          }
          ${options.map((o) => html`<option value=${o} ?selected=${obj.state === o}>${format(hass, obj, o)}</option>`)}
        </select>
      </div>`;
    }
    case "number": {
      const a = obj.attributes;
      const unit = a.unit_of_measurement ? ` ${a.unit_of_measurement}` : "";
      return html`<div class="row">
        <span class="row-label">${label} · <b>${obj.state}${unit}</b></span>
        <input
          type="range"
          min=${a.min ?? 0}
          max=${a.max ?? 100}
          step=${a.step ?? 1}
          aria-label=${label}
          .value=${obj.state}
          @change=${(e: Event) =>
            revertOnError(e, obj.state, hass.callService("number", "set_value", { entity_id: id, value: Number((e.target as HTMLInputElement).value) }))}
        />
      </div>`;
    }
    case "time":
      return html`<div class="item">
        <div class="grow title">${label}</div>
        <input
          type="time"
          aria-label=${label}
          .value=${obj.state.slice(0, 5)}
          @change=${(e: Event) =>
            revertOnError(e, obj.state.slice(0, 5), hass.callService("time", "set_value", { entity_id: id, time: `${(e.target as HTMLInputElement).value}:00` }))}
        />
      </div>`;
    case "button":
      return html`<button
        class="btn outline"
        @click=${() => {
          if (!confirmText || confirm(confirmText(label))) quiet(hass.callService("button", "press", { entity_id: id }));
        }}
      >
        ${label}
      </button>`;
    default:
      return nothing;
  }
};
