import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** Fichiers lus par les fiches de batailles et de lieux (src/app/[locale]/[atlas]/data.ts). */
const ATLAS_DATA = [
  "./public/atlas/*/layers.*.json",
  "./public/atlas/*/territories.json",
  "./public/atlas/*/polities.json",
  "./public/atlas/*/images.json",
];

const nextConfig: NextConfig = {
  // PGlite et PostGIS (développement local) embarquent du WebAssembly : ne pas les regrouper.
  serverExternalPackages: ["@electric-sql/pglite", "@electric-sql/pglite-postgis"],
  // Fiches générées à la demande : la fonction lit les données publiées de la carte.
  outputFileTracingIncludes: {
    "/[locale]/[atlas]/battles/[id]": ATLAS_DATA,
    "/[locale]/[atlas]/places/[id]": ATLAS_DATA,
  },
};

export default withNextIntl(nextConfig);
