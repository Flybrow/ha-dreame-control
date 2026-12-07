// Onglets au clavier (motif ARIA « tabs ») : flèches gauche / droite, Début, Fin.
// Un seul onglet dans l'ordre de tabulation (tabindex 0 sur l'onglet actif).

/** Onglet visé par une touche, ou -1 si la touche ne concerne pas les onglets. */
export const nextTabIndex = (key: string, index: number, count: number): number => {
  if (count <= 0) return -1;
  switch (key) {
    case "ArrowRight":
      return (index + 1) % count;
    case "ArrowLeft":
      return (index - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return -1;
  }
};

/** Gestionnaire keydown d'une liste d'onglets : déplace le focus et active l'onglet visé. */
export const onTabKeys = (ev: KeyboardEvent): void => {
  const tab = (ev.target as HTMLElement | null)?.closest?.('[role="tab"]') as HTMLElement | null;
  const list = tab?.parentElement;
  if (!tab || !list) return;
  const tabs = Array.from(list.querySelectorAll<HTMLElement>(':scope > [role="tab"]'));
  const next = nextTabIndex(ev.key, tabs.indexOf(tab), tabs.length);
  if (next < 0) return;
  ev.preventDefault();
  tabs[next].focus();
  tabs[next].click();
};
