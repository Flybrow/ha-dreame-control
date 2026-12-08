// Ordre de nettoyage des pièces : choix par touches successives, puis envoi de la liste
// complète au robot (service vacuum_set_cleaning_sequence de l'intégration).

export interface OrderedRoom {
  id: number;
  /** Rang enregistré sur le robot ; 0 = aucun. */
  order: number;
  hidden?: boolean;
}

/** Pièce touchée : ajoutée à la fin, ou retirée (les suivantes remontent). */
export const togglePick = (picked: readonly number[], id: number): number[] =>
  picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id];

/**
 * Liste envoyée : les pièces touchées dans l'ordre, puis les autres dans leur ordre actuel
 * (sans rang : à la fin, par identifiant). Le robot reçoit toutes les pièces visibles : sur
 * les modèles d'ancienne génération, une pièce absente de la liste perdrait son rang. Les
 * pièces masquées n'ont pas de rang (l'intégration les exclut de l'ordre) : jamais envoyées.
 */
export const completeOrder = (picked: readonly number[], rooms: readonly OrderedRoom[]): number[] => {
  const visible = rooms.filter((r) => !r.hidden);
  const known = new Set(visible.map((r) => r.id));
  const chosen = picked.filter((id) => known.has(id));
  const rank = (r: OrderedRoom) => (r.order > 0 ? r.order : Number.MAX_SAFE_INTEGER);
  const rest = visible
    .filter((r) => !chosen.includes(r.id))
    .sort((a, b) => rank(a) - rank(b) || a.id - b.id)
    .map((r) => r.id);
  return [...chosen, ...rest];
};

/** Rang affiché de chaque pièce (1, 2, 3…). */
export const orderMap = (ids: readonly number[]): ReadonlyMap<number, number> => new Map(ids.map((id, i) => [id, i + 1]));

/** La carte reflète déjà cet ordre (rangs identiques pour toutes les pièces de la liste). */
export const orderApplied = (ids: readonly number[], rooms: readonly OrderedRoom[]): boolean =>
  ids.every((id, i) => rooms.find((r) => r.id === id)?.order === i + 1);
