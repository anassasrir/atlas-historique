import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    // PGlite + PostGIS : chargement WebAssembly de quelques secondes.
    testTimeout: 30_000,
    hookTimeout: 60_000,
    coverage: {
      // Logique pure, testable sans Next.js. Pages et composants : tests E2E (tests/).
      include: [
        "src/lib/**/*.ts",
        "src/atlases/**/*.ts",
        "src/theme/**/*.ts",
        "src/i18n/**/*.ts",
        "scripts/maps/area.ts",
        "scripts/maps/project.ts",
        "scripts/etl/**/*.ts",
      ],
      exclude: [
        "**/*.test.ts",
        // Points d'entrée en ligne de commande : lecture de fichiers et appels réseau, vérifiés à la main.
        "scripts/etl/fetch-wikidata.ts",
        "scripts/etl/build-geo.ts",
        "scripts/etl/export-map.ts",
        "scripts/etl/fetch-works.ts",
        "scripts/etl/build-relief.ts",
        "scripts/etl/build-neighbours.ts",
        "scripts/etl/build-zones.ts",
        "scripts/etl/fetch-graph.ts",
        "scripts/etl/fetch-wikipedia.ts",
        "scripts/etl/run-check.ts",
        "scripts/etl/audit-gaps.ts",
        "scripts/etl/seed.ts",
        "src/i18n/request.ts",
        "src/i18n/navigation.ts",
      ],
      // Seuils en cliquet (CI-04) : on les relève, on ne les baisse jamais.
      thresholds: { lines: 95, functions: 95, branches: 95, statements: 95 },
    },
  },
});
