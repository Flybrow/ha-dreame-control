// Commun aux cartes de la colonne « Contrôle » de la console (état, agenda, entretien).

import { css } from "lit";
import { vacuumEntityOf, type DeviceInfo } from "../api";
import type { HassEntity, HomeAssistant } from "../ha-types";
import type { Section } from "./sections";

export const cardStyles = css`
  :host {
    display: block;
    padding: 16px;
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--ha-card-background, var(--card-background-color, #fff));
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    box-shadow: var(--ha-card-box-shadow, none);
    color: var(--primary-text-color);
  }
  h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
    font-size: 16px;
    font-weight: 500;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 10px 4px;
    border: none;
    border-top: 1px solid var(--divider-color);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .row:first-of-type {
    border-top: none;
  }
  .row .icon {
    color: var(--secondary-text-color);
    flex-shrink: 0;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .label {
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .value {
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const vacuumOf = (hass?: HomeAssistant, device?: DeviceInfo): HassEntity | undefined => {
  const id = device && vacuumEntityOf(device);
  return id ? hass?.states[id] : undefined;
};

export const openSection = (el: HTMLElement, section: Section) =>
  el.dispatchEvent(new CustomEvent("open-section", { detail: section, bubbles: true, composed: true }));
