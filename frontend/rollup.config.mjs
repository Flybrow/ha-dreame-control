import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";
import { rmSync } from "node:fs";

const dev = process.env.ROLLUP_WATCH;

// Les commentaires de licence présents dans les sources des bibliothèques sont conservés
// (en-têtes SPDX de Lit) ; les autres commentaires sont retirés. @mdi/js n'a pas d'en-tête
// dans ses fichiers : les avis complets des bibliothèques incluses (Lit : BSD-3-Clause,
// @mdi/js : Apache-2.0) sont dans le fichier THIRD_PARTY_NOTICES du paquet publié.
const plugins = [resolve(), typescript(), !dev && terser({ format: { comments: /@license|@preserve|@lic|^!/i } })];

const WWW = "../custom_components/dreame_control/control/www";

/** Morceaux chargés à la demande (langues, onglets rares) : ceux d'une version précédente sont retirés. */
const cleanChunks = { name: "clean-chunks", buildStart: () => rmSync(`${WWW}/chunks`, { recursive: true, force: true }) };

/** Dépendance circulaire entre modules : erreur (ordre d'initialisation fragile). */
const onwarn = (warning, warn) => {
  if (warning.code === "CIRCULAR_DEPENDENCY") throw new Error(`Dépendance circulaire : ${warning.message}`);
  warn(warning);
};

export default [{
  input: "src/index.ts",
  // Point d'entrée (chargé sur chaque page de HA) + morceaux à la demande, nommés par leur
  // empreinte (mis en cache sans limite). Ils importent le point d'entrée par une adresse
  // relative : servi sous /dreame_control_static/<empreinte>/, il n'est chargé qu'une fois.
  output: {
    dir: WWW,
    entryFileNames: "dreame-control.js",
    chunkFileNames: "chunks/[name]-[hash].js",
    format: "es",
    sourcemap: false,
  },
  plugins: [cleanChunks, ...plugins],
  onwarn,
}, {
  // Démo autonome (captures du README) : non livrée avec l'intégration.
  input: "demo/demo.ts",
  output: { file: "demo/demo.js", format: "es", inlineDynamicImports: true },
  plugins: [resolve(), typescript({ include: ["src/**/*.ts", "demo/**/*.ts"] })],
  onwarn,
}];
