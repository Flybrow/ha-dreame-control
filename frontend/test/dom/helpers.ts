// Outils communs aux tests d'interface dans un DOM (happy-dom).

/** Laisse passer les réponses asynchrones et les rendus qu'elles déclenchent. */
export const settle = async (el: { updateComplete: Promise<unknown> }, rounds = 6): Promise<void> => {
  for (let i = 0; i < rounds; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
  }
};
