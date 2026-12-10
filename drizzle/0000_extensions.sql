-- Extensions requises avant les tables : géométries (PostGIS), recherche floue (pg_trgm),
-- comparaison sans accents (unaccent). Toutes disponibles sur Neon et dans PGlite.
CREATE EXTENSION IF NOT EXISTS postgis;
--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS pg_trgm;
--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS unaccent;
