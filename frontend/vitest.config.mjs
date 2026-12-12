import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Fils d'exécution plutôt qu'un processus par fichier de test : plus léger, et sous
    // Windows aucune fenêtre de console ne s'ouvre pour chaque fichier.
    pool: "threads",
    // Couverture (npm run coverage) : le code de l'interface seulement, pas la démo.
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      reporter: ["text-summary", "text"],
      reportsDirectory: "coverage",
      // Plancher (CI et scripts/check.sh) : la couverture ne doit pas reculer. À relever
      // quand des tests sont ajoutés.
      thresholds: { lines: 92, branches: 82, functions: 88, statements: 89 },
    },
  },
});
