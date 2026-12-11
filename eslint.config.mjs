import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "next-env.d.ts",
    "coverage/**",
    "drizzle/**",
    "playwright-report/**",
    "test-results/**",
    // Worker MapLibre copié au build.
    "public/vendor/**",
    ".pglite*/**",
    "scripts/spike/**",
  ]),
]);
