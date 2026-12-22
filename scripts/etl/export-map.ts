/**
 * Données statiques de la carte, versionnées dans public/atlas/ et servies par le CDN de Vercel.
 *
 *   pnpm etl:export-map   # data/build/{territories,neighbours}.geojson, polities.json, polity-points.json,
 *                         #   graph.json, wikipedia.json + Natural Earth (terres, frontières
 *                         #   actuelles) → public/atlas/
 *                         #   (territoires, dynasties, détails, panneau et calques par langue,
 *                         #   voisins) ; + data/curated/{trade-routes,sources}.yaml (3.4)
 *                         #   Un dossier par atlas construit : public/atlas/<slug>/ (plan 2026-12-18).
 *
 * Même entrée que le seed : la carte et la base décrivent les mêmes territoires.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import type { Localized } from "../../src/db/schema";
import { byCentury, centuriesOf } from "./geo/neighbours";
import { LOCALES, mapDetails } from "./map/details";
import { linkFigures } from "./map/figures";
import { mapFamous, readContemporaries } from "./map/famous";
import { mapContested, readContestedZones } from "./map/contested";
import { mapImages } from "./map/images";
import { applyEntityNames, oneLanguage } from "./map/one-language";
import { mapLayers } from "./map/layers";
import { fillArabicNames, fillFrenchNames } from "./map/names";
import { mapPanel } from "./map/panel";
import { mapWorks, markCulture, type BuiltWork } from "./map/works";
import { etlAtlases, inAtlas, inRegion } from "./lib/atlases";
import { downloadLocked, type LockedSource } from "./lib/download";
import { clampYears, inAtlasExtent, scopeAtlas } from "./map/scope";
import { clipToBox, eraseBoxes } from "./map/clip";
import { readSources } from "./sources";
import { readTradeRoutes } from "./trade-routes";
import { toTopology } from "./map/topology";
import {
  mapBorders,
  mapLand,
  mapNeighbours,
  mapPoints,
  mapZones,
  mapPolities,
  mapTerritories,
} from "./map/export";

/** Introductions Wikipédia des personnages célèbres (etl:fetch-wikipedia). */
const FAMOUS_INTROS = "data/build/famous-intros.json";
const NATURAL_EARTH =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";

/** Couche Natural Earth (domaine public), téléchargée une fois dans data/raw/natural-earth/. */
async function naturalEarth(name: string) {
  const path = `data/raw/natural-earth/${name}.geojson`;
  if (!existsSync(path)) {
    mkdirSync("data/raw/natural-earth", { recursive: true });
    const response = await fetch(`${NATURAL_EARTH}/${name}.geojson`, {
      headers: { "User-Agent": "historical-atlas-etl/0.2 (open data pipeline)" },
    });
    if (!response.ok) throw new Error(`Natural Earth : HTTP ${response.status}`);
    writeFileSync(path, await response.text());
  }
  return JSON.parse(readFileSync(path, "utf8")).features;
}

function write(path: string, data: unknown) {
  writeText(path, JSON.stringify(data));
}

function writeText(path: string, text: string) {
  writeFileSync(path, text);
  const kb = (n: number) => `${Math.round(n / 1024)} Ko`;
  console.info(`${path} : ${kb(text.length)} (${kb(gzipSync(text).length)} compressé)`);
}

async function main() {
  const built = {
    territories: JSON.parse(readFileSync("data/build/territories.geojson", "utf8")).features,
    polities: JSON.parse(readFileSync("data/build/polities.json", "utf8")),
    graph: JSON.parse(readFileSync("data/build/graph.json", "utf8")),
    points: JSON.parse(readFileSync("data/build/polity-points.json", "utf8")),
  };
  // Emblèmes (armoiries ou drapeau Commons) et textes Wikipédia de toutes les entités.
  const { media, texts, participants } = JSON.parse(
    readFileSync("data/build/wikipedia.json", "utf8"),
  );
  // Noms que Wikidata n'a pas dans une des langues, saisis à la main.
  const named = readFileSync("data/curated/entity-names.csv", "utf8");
  console.info(`noms saisis à la main : ${applyEntityNames(built.graph.entities, named)}`);
  // Batailles nommées seulement en anglais : nom français par règles fixes (« Siège de… »).
  console.info(`noms français déduits de l'anglais : ${fillFrenchNames(built.graph.entities)}`);
  // Et en arabe, quand le lieu a un nom arabe (« Siege of Raqqa » → « حصار الرقة »).
  console.info(`noms arabes déduits de l'anglais : ${fillArabicNames(built.graph.entities)}`);
  const sources = readSources(readFileSync("data/curated/sources.yaml", "utf8"));
  const routes = readTradeRoutes(
    readFileSync("data/curated/trade-routes.yaml", "utf8"),
    new Set(sources.map((s) => s.slug)),
  );
  const intros = existsSync(FAMOUS_INTROS) ? JSON.parse(readFileSync(FAMOUS_INTROS, "utf8")) : {};
  const contemporaries = readContemporaries(
    readFileSync("data/curated/world-contemporaries.csv", "utf8"),
  );
  const zones = JSON.parse(readFileSync("data/build/zones.geojson", "utf8"));
  // Zones contestées contemporaines (décision 0005) : Natural Earth figé, hachurées sur la carte.
  const lock = JSON.parse(readFileSync("data/sources.lock.json", "utf8")) as Record<
    string,
    LockedSource
  >;
  const disputed = JSON.parse(
    new TextDecoder().decode(
      await downloadLocked(lock.naturalEarthDisputed!, "data/raw/natural-earth"),
    ),
  );
  const contested = mapContested(
    disputed.features,
    readContestedZones(
      readFileSync("data/curated/contested-zones.csv", "utf8"),
      new Set(sources.map((s) => s.slug)),
    ),
  );
  // Œuvres de la rubrique « Culture » (etl:fetch-works, ticket 94).
  const works = JSON.parse(readFileSync("data/build/works.json", "utf8")) as BuiltWork[];
  const maxYear = new Date().getUTCFullYear();

  for (const { atlas, clip, clipTerritories, outside, precision } of etlAtlases()) {
    const base = `public/atlas/${atlas.slug}`;
    // Données construites non typées (JSON) : la part de l'atlas garde leur forme.
    const scoped = scopeAtlas(atlas, built, clip, outside) as typeof built;
    const { polities, graph, points } = scoped;
    // Atlas régional : formes coupées au cadre, puis privées des parties hors de l'atlas.
    const territories = clipTerritories
      ? await eraseBoxes(
          clipToBox(scoped.territories as Parameters<typeof clipToBox>[0], clip),
          outside ?? [],
        )
      : scoped.territories;
    mkdirSync(base, { recursive: true });
    // Fichier entier pour les fiches (serveur), un fichier par siècle pour la carte.
    const mapped = mapTerritories(territories, precision);
    write(`${base}/territories.json`, mapped);
    const territoryChunks = byCentury(mapped.features);
    const territoryDir = `${base}/territories`;
    rmSync(territoryDir, { recursive: true, force: true });
    mkdirSync(territoryDir, { recursive: true });
    // Topologie : les bords partagés d'une forme à l'autre ne sont écrits qu'une fois (ticket 110).
    for (const c of centuriesOf(atlas.minYear, maxYear))
      writeText(
        `${territoryDir}/${c}.topo.json`,
        await toTopology({ type: "FeatureCollection", features: territoryChunks.get(c) ?? [] }),
      );
    write(`${base}/polities.json`, mapPolities(polities, media));
    // Personnages : dynastie du territoire où se trouve leur lieu principal (plan 2026-12-13).
    // Atlas régional : lieu dans son cadre seulement (un souverain partagé enterré ailleurs, non).
    const inFrame = (at: [number, number] | null) =>
      !clipTerritories || !at || inRegion(at, clip, outside);
    const figureLinks = linkFigures(
      graph.entities.filter(
        (e: { notability?: number; location: [number, number] | null }) =>
          e.notability !== undefined && inFrame(e.location),
      ),
      territories,
      maxYear,
    );
    console.info(`${atlas.slug} : personnages situés : ${figureLinks.size}`);
    // Infobulle : résumé court, lien Wikipédia et souverains, un fichier par langue (3.3).
    for (const locale of LOCALES)
      write(
        `${base}/details.${locale}.json`,
        oneLanguage(mapDetails(polities, texts, graph, locale), locale),
      );
    // Panneau latéral : introduction, capitales et batailles, chargé au premier clic (3.6b).
    for (const locale of LOCALES)
      write(
        `${base}/panel.${locale}.json`,
        oneLanguage(
          markCulture(
            mapPanel(polities, texts, graph, locale, media, participants, figureLinks),
            works,
          ),
          locale,
        ),
      );
    // Calques : batailles, capitales, monuments et routes commerciales (3.4).
    // Routes commerciales du cadre de l'atlas (une étape au moins dedans) : les routes de
    // l'océan Indien n'ont rien à faire dans l'atlas des Amériques.
    // Une route rangée dans des atlas précis (`spheres`) n'est montrée que par eux.
    const atlasRoutes = routes.filter((r) =>
      r.spheres ? inAtlas(r.spheres, atlas) : r.path.some((at) => inRegion(at, clip, outside)),
    );
    const layers = {
      graph,
      polities,
      participants,
      routes: atlasRoutes,
      sources,
      maxYear,
      figureLinks,
    };
    const published = new Set<string>();
    for (const locale of LOCALES) {
      const data = oneLanguage(mapLayers(layers, locale), locale);
      for (const list of [data.figures, data.battles, data.cities, data.monuments])
        for (const item of list) published.add(item.id);
      write(`${base}/layers.${locale}.json`, data);
    }
    // Culture : films, livres et musiques des pays, avec le lien vers la fiche de l'auteur.
    const figurePages = new Map(
      (graph.entities as { kind: string; wikidataId: string; slug: string }[])
        .filter((e) => e.kind === "figure" && published.has(e.slug))
        .map((e) => [e.wikidataId, e.slug]),
    );
    const slugs = new Set((polities as { slug: string }[]).map((p) => p.slug));
    for (const locale of LOCALES)
      write(`${base}/works.${locale}.json`, mapWorks(works, slugs, figurePages, locale));
    // Illustrations des pages d'entités : portrait, illustration de bataille, photo de lieu.
    write(`${base}/images.json`, mapImages(graph.entities, media, published));
    // Personnages célèbres : biographie, œuvres et contemporain, chargés à la première fiche.
    for (const locale of LOCALES)
      write(
        `${base}/famous.${locale}.json`,
        oneLanguage(mapFamous(graph.entities, intros, contemporaries, locale), locale),
      );
    // Nom corrigé de la dynastie sur son repère (AV-3-029).
    const polityNames = new Map(
      (built.polities as { slug: string; name: Localized }[]).map((p) => [p.slug, p.name]),
    );
    // Repères et zones : dans l'étendue de la carte, et hors des parties exclues du cadre.
    const local = inAtlasExtent(
      (points as Parameters<typeof mapPoints>[0]).filter(
        (p) => !outside || inRegion([p.lon, p.lat], clip, outside),
      ),
      zones.features as Parameters<typeof mapZones>[0],
      atlas.extent,
    );
    write(`${base}/points.json`, mapPoints(local.points, sources, polityNames));
    // Zones reconstituées autour des sièges des repères nommés (décision 0006).
    write(
      `${base}/zones.json`,
      mapZones(
        // Dates ramenées au début de l'atlas, comme celles des repères.
        local.zones.flatMap((f) =>
          clampYears([f.properties], atlas.minYear).map((properties) => ({ ...f, properties })),
        ),
        points,
        sources,
        territories,
        polityNames,
      ),
    );
    write(`${base}/contested.json`, contested);

    // Voisins en gris : un fichier par siècle, chargé à la demande par la carte.
    const neighbours = JSON.parse(
      readFileSync(`data/build/neighbours.${atlas.slug}.geojson`, "utf8"),
    );
    const chunks = byCentury(neighbours.features as Parameters<typeof mapNeighbours>[0]);
    const dir = `${base}/neighbours`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    for (const c of centuriesOf(atlas.minYear, maxYear))
      write(`${dir}/${c}.json`, mapNeighbours(chunks.get(c) ?? []));
  }

  write("public/atlas/land.json", mapLand(await naturalEarth("ne_50m_land")));
  // Frontières actuelles, en repère sous les dynasties (3.6c).
  write(
    "public/atlas/borders.json",
    mapBorders(await naturalEarth("ne_50m_admin_0_boundary_lines_land")),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
