import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // PGlite et PostGIS (développement local) embarquent du WebAssembly : ne pas les regrouper.
  serverExternalPackages: ["@electric-sql/pglite", "@electric-sql/pglite-postgis"],
};

export default withNextIntl(nextConfig);
