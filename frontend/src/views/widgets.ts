// Petits gabarits réutilisés par les sections (choix segmenté, passages, interrupteur).

import { html, nothing, type TemplateResult } from "lit";
import { icon, mdiChevronDown } from "../icons";

/**
 * Pièces en boutons (bascule) : sélection au clavier et aux lecteurs d'écran, pas seulement
 * en touchant la carte. `onToggle` reçoit la pièce comme un appui sur la carte.
 */
export const renderRoomButtons = (
  rooms: ReadonlyArray<{ id: number; name: string; x: number; y: number; hidden?: boolean }>,
  selected: ReadonlySet<number>,
  label: string,
  onToggle: (detail: { room: number; mm: [number, number] }) => void,
) => {
  const visible = rooms.filter((r) => !r.hidden);
  if (!visible.length) return "";
  return html`<div class="actions" role="group" aria-label=${label}>
    ${visible.map((r) => {
      const on = selected.has(r.id);
      return html`<button class="btn ${on ? "primary" : "outline"}" aria-pressed=${on ? "true" : "false"} @click=${() => onToggle({ room: r.id, mm: [r.x, r.y] })}>
        ${r.name}
      </button>`;
    })}
  </div>`;
};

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
    ${renderSegmented(options, current, onPick, label)}
  </div>
`;

/** Boutons à choix unique (un seul « on »), groupe nommé pour les lecteurs d'écran. */
export const renderSegmented = <T>(options: ChoiceOption<T>[], current: T, onPick: (value: T) => unknown, label?: string) =>
  html`<div class="segmented" role="group" aria-label=${label ?? nothing}>
    ${options.map(
      (o) =>
        html`<button class=${o.value === current ? "on" : ""} aria-pressed=${o.value === current ? "true" : "false"} @click=${() => onPick(o.value)}>
          ${o.label}
        </button>`,
    )}
  </div>`;

export const renderRepeats = (iconTpl: unknown, label: string, current: number, onPick: (n: number) => unknown) =>
  renderChoice(
    iconTpl,
    label,
    [1, 2, 3].map((n) => ({ value: n, label: `${n}×` })),
    current,
    onPick,
  );

/**
 * Titre d'une section repliable : « Titre (nombre) » et un chevron, puis sa description, toujours
 * visible. Le contenu (affiché par l'appelant quand `open`) est désigné par `contentId`.
 */
export const renderFoldHeader = (title: string, count: number | undefined, description: string, open: boolean, contentId: string, onToggle: () => unknown) =>
  html`<h3 class="block-title fold-title">
      <button class="fold" aria-expanded=${open ? "true" : "false"} aria-controls=${contentId} @click=${onToggle}>
        <span class="grow">${count === undefined ? title : `${title} (${count})`}</span>
        <span class="chevron ${open ? "open" : ""}">${icon(mdiChevronDown, 20)}</span>
      </button>
    </h3>
    ${description ? html`<div class="hint fold-desc">${description}</div>` : nothing}`;

/**
 * Contenu d'une section repliable : toujours présent (pour animer l'ouverture et la fermeture),
 * inerte et masqué aux lecteurs d'écran quand elle est repliée.
 */
export const renderFoldBody = (open: boolean, id: string, content: unknown) =>
  html`<div id=${id} class="fold-body ${open ? "open" : ""}" ?inert=${!open} aria-hidden=${open ? "false" : "true"}>
    <div class="fold-inner">${content}</div>
  </div>`;

/** Jours choisis avec ce jour en plus, ou en moins (triés, 0 = lundi). */
export const toggledDay = (days: readonly number[], day: number): number[] =>
  days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b);

/** Jours de la semaine en boutons à bascule (noms courts, du lundi au dimanche). */
export const renderDayPicker = (names: readonly string[], days: readonly number[], label: string, onChange: (days: number[]) => unknown) =>
  html`<div class="segmented" role="group" aria-label=${label}>
    ${names.map((name, i) => {
      const on = days.includes(i);
      return html`<button class=${on ? "on" : ""} aria-pressed=${on ? "true" : "false"} @click=${() => onChange(toggledDay(days, i))}>${name}</button>`;
    })}
  </div>`;

/** Résultat d'une action (erreur en rouge). */
export interface Message {
  text: string;
  error?: boolean;
}

/** Résultat d'une action, annoncé aux lecteurs d'écran ; rien sans texte. */
export const renderMessage = (message: Message | undefined) =>
  message?.text ? html`<div role="status" aria-live="polite" class="message ${message.error ? "error" : ""}">${message.text}</div>` : nothing;

/** Erreur seule (texte), annoncée ; rien sans texte. */
export const renderError = (text: string | undefined) => renderMessage(text ? { text, error: true } : undefined);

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
