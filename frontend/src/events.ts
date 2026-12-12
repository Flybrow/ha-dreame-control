// Événements des composants vers la vue : ils remontent et traversent les ombres (shadow DOM).

/** Envoie l'événement `type` depuis `el` (avec `detail` s'il est donné), jusqu'à la vue. */
export const fire = (el: EventTarget, type: string, detail?: unknown): boolean =>
  el.dispatchEvent(new CustomEvent(type, detail === undefined ? { bubbles: true, composed: true } : { detail, bubbles: true, composed: true }));
