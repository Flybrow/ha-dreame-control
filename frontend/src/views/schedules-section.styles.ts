// Styles de <dc-schedules-section> (Planning).

import { css } from "lit";
import { sectionStyles } from "./styles";

export const schedulesStyles = [
  sectionStyles,
  css`
    .presence {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .presence .now {
      font-style: italic;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 2px 2px 2px 10px;
      border-radius: 16px;
      font-size: 13px;
      background: rgba(3, 169, 244, 0.14);
      background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    }
    .presence select {
      max-width: 100%;
    }
    .compare {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .extra {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
    }
    .extra.invalid {
      border-color: var(--warning-color, #ffa600);
    }
    .extra-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 500;
    }
    .extra-body {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 13px;
      color: var(--secondary-text-color);
      min-width: 0;
      flex: 1;
    }
    .field input,
    .field select {
      color: var(--primary-text-color);
    }
    .inline {
      display: flex;
      gap: 8px;
      align-items: flex-end;
    }
    .inline > input {
      flex: 1;
      min-width: 0;
    }
    .times {
      align-items: center;
      flex-wrap: wrap;
    }
    .extra-time {
      display: inline-flex;
      align-items: center;
    }
    .hint.warn {
      color: var(--warning-color, #ffa600);
    }
    details.settings {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    details.settings > summary {
      cursor: pointer;
      font-weight: 500;
      padding: 4px 0;
    }
    details.settings[open] > summary {
      margin-bottom: 8px;
    }
    details.settings > :not(summary) + :not(summary) {
      margin-top: 8px;
    }
  `,
];
