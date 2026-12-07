// Focus à travers les shadow DOM de Home Assistant.

/**
 * Élément qui a vraiment le focus. `document.activeElement` ne renvoie que l'hôte le plus
 * haut (`home-assistant`) : il faut descendre dans les `shadowRoot.activeElement`.
 */
export const deepActiveElement = (root: Document | ShadowRoot = document): HTMLElement | undefined => {
  let el: Element | null = root.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el && typeof (el as HTMLElement).focus === "function" ? (el as HTMLElement) : undefined;
};
