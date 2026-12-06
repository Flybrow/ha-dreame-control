// Petits gabarits réutilisés par les sections (choix segmenté, passages, interrupteur).

import { html, type TemplateResult } from "lit";

export interface ChoiceOption<T> {
  value: T;
  label: string;
}

/** Ligne « libellé + contrôle segmenté ». */
export const renderChoice = <T,>(
  iconTpl: TemplateResult | unknown,
  label: string,
  options: ChoiceOption<T>[],
  current: T,
  onPick: (value: T) => unknown,
) => html`
  <div class="row">
    <span class="row-label">${iconTpl} ${label}</span>
    <div class="segmented">
      ${options.map(
        (o) => html`<button class=${o.value === current ? "on" : ""} @click=${() => onPick(o.value)}>${o.label}</button>`,
      )}
    </div>
  </div>
`;

export const renderRepeats = (iconTpl: unknown, label: string, current: number, onPick: (n: number) => unknown) =>
  renderChoice(
    iconTpl,
    label,
    [1, 2, 3].map((n) => ({ value: n, label: `${n}×` })),
    current,
    onPick,
  );

export const renderSwitch = (on: boolean, onToggle: () => unknown, label?: string) =>
  html`<button class="switch ${on ? "on" : ""}" role="switch" aria-checked=${on} aria-label=${label ?? ""} @click=${onToggle}></button>`;
