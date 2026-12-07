import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";

const dev = process.env.ROLLUP_WATCH;

// Les commentaires de licence présents dans les sources des bibliothèques sont conservés
// (en-têtes SPDX de Lit) ; les autres commentaires sont retirés. @mdi/js n'a pas d'en-tête
// dans ses fichiers : les avis complets des bibliothèques incluses (Lit : BSD-3-Clause,
// @mdi/js : Apache-2.0) sont dans le fichier THIRD_PARTY_NOTICES du paquet publié.
const plugins = [resolve(), typescript(), !dev && terser({ format: { comments: /@license|@preserve|@lic|^!/i } })];

export default [{
  input: "src/index.ts",
  output: {
    file: "../custom_components/dreame_control/control/www/dreame-control.js",
    format: "es",
    inlineDynamicImports: true,
    sourcemap: false,
  },
  plugins,
}, {
  // Démo autonome (captures du README) : non livrée avec l'intégration.
  input: "demo/demo.ts",
  output: { file: "demo/demo.js", format: "es", inlineDynamicImports: true },
  plugins: [resolve(), typescript({ include: ["src/**/*.ts", "demo/**/*.ts"] })],
}];
