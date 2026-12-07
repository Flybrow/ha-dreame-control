import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";

const dev = process.env.ROLLUP_WATCH;

// Mentions de licence des bibliothèques incluses (Lit : BSD-3-Clause, @mdi/js : Apache-2.0)
// conservées dans le bundle publié ; les autres commentaires sont retirés.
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
