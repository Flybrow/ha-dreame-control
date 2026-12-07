import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Fils d'exécution plutôt qu'un processus par fichier de test : plus léger, et sous
    // Windows aucune fenêtre de console ne s'ouvre pour chaque fichier.
    pool: "threads",
  },
});
