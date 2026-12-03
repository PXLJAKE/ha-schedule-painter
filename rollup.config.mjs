import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync("./package.json", "utf8"));
const injectVersion = { name: "inject-version", transform: (code) => code.replaceAll("__VERSION__", version) };

export default {
  input: "src/schedule-painter-card.ts",
  output: { file: "dist/schedule-painter.js", format: "es", sourcemap: false },
  plugins: [
    resolve(),
    injectVersion,
    typescript({ tsconfig: "./tsconfig.json", include: ["src/**/*.ts"] }),
    terser({ format: { comments: false } }),
  ],
};
