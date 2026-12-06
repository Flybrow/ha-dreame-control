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
    <div class="segmented" role="group" aria-label=${label}>
      ${options.map(
        (o) =>
          html`<button class=${o.value === current ? "on" : ""} aria-pressed=${o.value === current ? "true" : "false"} @click=${() => onPick(o.value)}>
            ${o.label}
          </button>`,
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
  html`<button class="switch ${on ? "on" : ""}" role="switch" aria-checked=${on ? "true" : "false"} aria-label=${label ?? ""} @click=${onToggle}></button>`;

/**
 * Ligne cliquable (div) au clavier : à poser avec role="button" tabindex="0"
 * et @keydown=${onActivateKey(action)} (Entrée ou Espace = clic).
 */
export const onActivateKey = (action: () => unknown) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    action();
  }
};
