import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";

const dev = process.env.ROLLUP_WATCH;

export default {
  input: "src/index.ts",
  output: {
    file: "../custom_components/dreame_control/control/www/dreame-control.js",
    format: "es",
    inlineDynamicImports: true,
    sourcemap: false,
  },
  plugins: [resolve(), typescript(), !dev && terser({ format: { comments: false } })],
};
