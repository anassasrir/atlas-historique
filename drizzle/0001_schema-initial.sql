CREATE TYPE "public"."citation_status" AS ENUM('a_verifier', 'verifiee');--> statement-breakpoint
CREATE TYPE "public"."confidence" AS ENUM('haute', 'moyenne', 'faible');--> statement-breakpoint
CREATE TYPE "public"."date_precision" AS ENUM('year', 'decade', 'century', 'circa');--> statement-breakpoint
CREATE TYPE "public"."entity_kind" AS ENUM('polity', 'figure', 'event', 'place', 'work');--> statement-breakpoint
CREATE TYPE "public"."geo_dataset" AS ENUM('cliopatria', 'cshapes', 'historical_basemaps', 'manual');--> statement-breakpoint
CREATE TYPE "public"."media_kind" AS ENUM('portrait', 'embleme', 'calligraphie', 'carte', 'photo');--> statement-breakpoint
CREATE TYPE "public"."relation_predicate" AS ENUM('rules', 'role_in', 'capital_of', 'located_in', 'participant', 'commander', 'victor', 'successor_of', 'vassal_of', 'founded', 'built', 'born_in', 'died_in', 'author_of', 'rival_of', 'ally_of');--> statement-breakpoint
CREATE TYPE "public"."source_kind" AS ENUM('chronique_primaire', 'etude_moderne', 'encyclopedie', 'jeu_de_donnees');--> statement-breakpoint
CREATE TYPE "public"."territory_control" AS ENUM('direct', 'vassal', 'tributaire', 'nominal', 'conteste', 'occupe');--> statement-breakpoint
CREATE TABLE "citations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"field" text,
	"source_id" uuid NOT NULL,
	"locator" text,
	"note" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" "citation_status" DEFAULT 'a_verifier' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "disputes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"field" text NOT NULL,
	"variants" jsonb NOT NULL,
	"note" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "entities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "entity_kind" NOT NULL,
	"subtype" text,
	"slug" text NOT NULL,
	"wikidata_id" text,
	"name" jsonb NOT NULL,
	"alt_names" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"summary" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"body" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"start_year" integer,
	"end_year" integer,
	"start_precision" date_precision DEFAULT 'year' NOT NULL,
	"end_precision" date_precision DEFAULT 'year' NOT NULL,
	"location" geometry(point),
	"spheres" text[] DEFAULT '{}'::text[] NOT NULL,
	"color" text,
	"wikipedia" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"search_text" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "entities_wikidata_id_unique" UNIQUE("wikidata_id"),
	CONSTRAINT "entities_kind_slug_unique" UNIQUE("kind","slug")
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"url" text NOT NULL,
	"kind" "media_kind" NOT NULL,
	"author" text,
	"license" text,
	"source_url" text,
	"allowed" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "relations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_id" uuid NOT NULL,
	"predicate" "relation_predicate" NOT NULL,
	"object_id" uuid NOT NULL,
	"qualifier" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"start_year" integer,
	"end_year" integer,
	"source_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "relations_identity_unique" UNIQUE NULLS NOT DISTINCT("subject_id","predicate","object_id","start_year")
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"kind" "source_kind" NOT NULL,
	"author" text,
	"title" jsonb NOT NULL,
	"original_date" text,
	"edition" text,
	"isbn" text,
	"url" text,
	"license" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sources_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "territories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"polity_id" uuid NOT NULL,
	"from_year" integer NOT NULL,
	"to_year" integer NOT NULL,
	"control" "territory_control" DEFAULT 'direct' NOT NULL,
	"overlord_id" uuid,
	"geom" geometry(MultiPolygon, 4326) NOT NULL,
	"dataset" "geo_dataset" NOT NULL,
	"dataset_ref" text,
	"confidence" "confidence" DEFAULT 'moyenne' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "citations" ADD CONSTRAINT "citations_entity_id_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "citations" ADD CONSTRAINT "citations_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_entity_id_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_entity_id_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relations" ADD CONSTRAINT "relations_subject_id_entities_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relations" ADD CONSTRAINT "relations_object_id_entities_id_fk" FOREIGN KEY ("object_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relations" ADD CONSTRAINT "relations_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "territories" ADD CONSTRAINT "territories_polity_id_entities_id_fk" FOREIGN KEY ("polity_id") REFERENCES "public"."entities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "territories" ADD CONSTRAINT "territories_overlord_id_entities_id_fk" FOREIGN KEY ("overlord_id") REFERENCES "public"."entities"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "citations_entity_idx" ON "citations" USING btree ("entity_id");--> statement-breakpoint
CREATE INDEX "disputes_entity_idx" ON "disputes" USING btree ("entity_id");--> statement-breakpoint
CREATE INDEX "entities_years_idx" ON "entities" USING btree ("start_year","end_year");--> statement-breakpoint
CREATE INDEX "entities_location_idx" ON "entities" USING gist ("location");--> statement-breakpoint
CREATE INDEX "entities_search_idx" ON "entities" USING gin ("search_text" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "entities_spheres_idx" ON "entities" USING gin ("spheres");--> statement-breakpoint
CREATE INDEX "media_entity_idx" ON "media" USING btree ("entity_id");--> statement-breakpoint
CREATE INDEX "relations_subject_idx" ON "relations" USING btree ("subject_id","predicate");--> statement-breakpoint
CREATE INDEX "relations_object_idx" ON "relations" USING btree ("object_id","predicate");--> statement-breakpoint
CREATE INDEX "territories_years_idx" ON "territories" USING btree ("from_year","to_year");--> statement-breakpoint
CREATE INDEX "territories_polity_idx" ON "territories" USING btree ("polity_id");--> statement-breakpoint
CREATE INDEX "territories_geom_idx" ON "territories" USING gist ("geom");