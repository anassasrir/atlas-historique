/**
 * Copie le worker de MapLibre dans public/vendor/ (nom versionné, mis en cache sans fin par le CDN).
 * MapLibre 6 charge son worker à côté de son module, ce que le bundler de Next.js ne copie pas :
 * AtlasMap pointe vers cette copie avec setWorkerUrl. Lancé avant `next dev` et `next build`.
 */
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";

const root = "node_modules/maplibre-gl";
const { version } = JSON.parse(readFileSync(`${root}/package.json`, "utf8"));
mkdirSync("public/vendor", { recursive: true });
copyFileSync(
  `${root}/dist/maplibre-gl-worker.mjs`,
  `public/vendor/maplibre-gl-worker-${version}.mjs`,
);
