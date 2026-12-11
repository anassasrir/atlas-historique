/**
 * Schéma de la base (Neon Postgres + PostGIS). Modèle décrit dans docs/02-architecture-db.md.
 *
 * - Le graphe : `entities` (nœuds) et `relations` (arêtes typées et datées).
 * - La carte : `territories` (formes datées) ; servies en PMTiles, la base sert aux fiches.
 * - La rigueur historique : `sources`, `citations`, `disputes`.
 * - Les textes localisés sont en JSONB `{ fr, en, ar }` ; les années en entiers (négatifs avant
 *   notre ère), l'année hégirienne n'est jamais stockée.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  customType,
  geometry,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

/** Texte dans chaque langue ; une langue peut manquer (repli à l'affichage). */
export type Localized = Partial<Record<"fr" | "en" | "ar", string>>;

/** Article Wikipédia par langue, pour l'attribution CC BY-SA. */
export type WikipediaLinks = Partial<
  Record<"fr" | "en" | "ar", { title: string; url: string; revisionId: number }>
>;

/**
 * MultiPolygone WGS 84. À l'écriture, la valeur est du GeoJSON (Polygon ou MultiPolygon),
 * converti par PostGIS ; à la lecture, passer par `ST_AsGeoJSON`. La géométrie est rendue valide
 * à l'écriture (auto-intersections des sources : `ST_MakeValid`, seules les surfaces sont gardées).
 */
const multiPolygon = customType<{ data: string; driverData: string }>({
  dataType: () => "geometry(MultiPolygon, 4326)",
  toDriver: (geojson) =>
    sql`ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(${geojson}), 4326)), 3))`,
});

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const entityKind = pgEnum("entity_kind", ["polity", "figure", "event", "place", "work"]);
export const datePrecision = pgEnum("date_precision", ["year", "decade", "century", "circa"]);
export const relationPredicate = pgEnum("relation_predicate", [
  "rules",
  "role_in",
  "capital_of",
  "located_in",
  "participant",
  "commander",
  "victor",
  "successor_of",
  "vassal_of",
  "founded",
  "built",
  "born_in",
  "died_in",
  "author_of",
  "rival_of",
  "ally_of",
]);
export const territoryControl = pgEnum("territory_control", [
  "direct",
  "vassal",
  "tributaire",
  "nominal",
  "conteste",
  "occupe",
]);
export const geoDataset = pgEnum("geo_dataset", [
  "cliopatria",
  "cshapes",
  "historical_basemaps",
  "manual",
]);
export const confidence = pgEnum("confidence", ["haute", "moyenne", "faible"]);
export const sourceKind = pgEnum("source_kind", [
  "chronique_primaire",
  "etude_moderne",
  "encyclopedie",
  "jeu_de_donnees",
]);
export const citationStatus = pgEnum("citation_status", ["a_verifier", "verifiee"]);
export const mediaKind = pgEnum("media_kind", [
  "portrait",
  "embleme",
  "calligraphie",
  "carte",
  "photo",
  /** Peinture ou gravure d’événement (bataille, siège). */
  "illustration",
]);

/** Nœuds du graphe : dynasties, personnages, événements, lieux, œuvres. */
export const entities = pgTable(
  "entities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: entityKind("kind").notNull(),
    /** Ex. : califat, emirat, bataille, siege, ville, monument, savant, souverain. */
    subtype: text("subtype"),
    slug: text("slug").notNull(),
    /** Clé de la mise à jour idempotente du pipeline ; absente pour une entité manuelle. */
    wikidataId: text("wikidata_id").unique(),
    name: jsonb("name").$type<Localized>().notNull(),
    /** Translittérations et autres noms (recherche). */
    altNames: jsonb("alt_names").$type<string[]>().notNull().default([]),
    summary: jsonb("summary").$type<Localized>().notNull().default({}),
    body: jsonb("body").$type<Localized>().notNull().default({}),
    startYear: integer("start_year"),
    endYear: integer("end_year"),
    startPrecision: datePrecision("start_precision").notNull().default("year"),
    endPrecision: datePrecision("end_precision").notNull().default("year"),
    location: geometry("location", { type: "point", mode: "xy", srid: 4326 }),
    /** Rattachement aux atlas : muslim, european, asian, americas, african. */
    spheres: text("spheres")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    color: text("color"),
    wikipedia: jsonb("wikipedia").$type<WikipediaLinks>().notNull().default({}),
    /** Noms normalisés (sans accents ni voyelles brèves arabes), index trigramme. */
    searchText: text("search_text").notNull().default(""),
    ...timestamps,
  },
  (t) => [
    unique("entities_kind_slug_unique").on(t.kind, t.slug),
    index("entities_years_idx").on(t.startYear, t.endYear),
    index("entities_location_idx").using("gist", t.location),
    index("entities_search_idx").using("gin", sql`${t.searchText} gin_trgm_ops`),
    index("entities_spheres_idx").using("gin", t.spheres),
  ],
);

/** Ouvrages et jeux de données cités. `slug` sert de référence dans data/curated/*.yaml. */
export const sources = pgTable("sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  kind: sourceKind("kind").notNull(),
  author: text("author"),
  title: jsonb("title").$type<Localized>().notNull(),
  /** Date de rédaction de l'œuvre (ex. « XIVe siècle », « 1974 »). */
  originalDate: text("original_date"),
  edition: text("edition"),
  isbn: text("isbn"),
  url: text("url"),
  license: text("license"),
  ...timestamps,
});

/** Arêtes du graphe, datées : le souverain à l'année Y se déduit de `rules`. */
export const relations = pgTable(
  "relations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    predicate: relationPredicate("predicate").notNull(),
    objectId: uuid("object_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    /** Titre (`{ fr: "Émir" }`), camp (`attacker`, `defender`), etc. */
    qualifier: jsonb("qualifier").$type<Record<string, unknown>>().notNull().default({}),
    startYear: integer("start_year"),
    endYear: integer("end_year"),
    sourceId: uuid("source_id").references(() => sources.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    unique("relations_identity_unique")
      .on(t.subjectId, t.predicate, t.objectId, t.startYear)
      .nullsNotDistinct(),
    index("relations_subject_idx").on(t.subjectId, t.predicate),
    index("relations_object_idx").on(t.objectId, t.predicate),
  ],
);

/** Formes datées d'une entité politique, avec son type de contrôle (décision 0005). */
export const territories = pgTable(
  "territories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    polityId: uuid("polity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    fromYear: integer("from_year").notNull(),
    toYear: integer("to_year").notNull(),
    control: territoryControl("control").notNull().default("direct"),
    overlordId: uuid("overlord_id").references(() => entities.id, { onDelete: "set null" }),
    geom: multiPolygon("geom").notNull(),
    dataset: geoDataset("dataset").notNull(),
    /** Nom de la forme dans la source (ex. nom Cliopatria). */
    datasetRef: text("dataset_ref"),
    confidence: confidence("confidence").notNull().default("moyenne"),
    ...timestamps,
  },
  (t) => [
    index("territories_years_idx").on(t.fromYear, t.toYear),
    index("territories_polity_idx").on(t.polityId),
    index("territories_geom_idx").using("gist", t.geom),
  ],
);

/** Lien entre une entité (ou l'un de ses champs) et une source, avec emplacement précis. */
export const citations = pgTable(
  "citations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityId: uuid("entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    /** Champ concerné (ex. `start_year`) ; vide = l'entité entière. */
    field: text("field"),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "restrict" }),
    /** Volume, chapitre, page. Obligatoire pour une chronique ou une étude (contrôlé au seed). */
    locator: text("locator"),
    note: jsonb("note").$type<Localized>().notNull().default({}),
    status: citationStatus("status").notNull().default("a_verifier"),
    ...timestamps,
  },
  (t) => [index("citations_entity_idx").on(t.entityId)],
);

/** Fait sur lequel les sources divergent : chaque valeur porte sa source. */
export const disputes = pgTable(
  "disputes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityId: uuid("entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    field: text("field").notNull(),
    variants: jsonb("variants").$type<{ value: string; sourceId?: string }[]>().notNull(),
    note: jsonb("note").$type<Localized>().notNull().default({}),
    ...timestamps,
  },
  (t) => [index("disputes_entity_idx").on(t.entityId)],
);

/** Images avec attribution ; `allowed = false` applique la décision éditoriale 0005. */
export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityId: uuid("entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    kind: mediaKind("kind").notNull(),
    author: text("author"),
    license: text("license"),
    sourceUrl: text("source_url"),
    allowed: boolean("allowed").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("media_entity_idx").on(t.entityId)],
);
