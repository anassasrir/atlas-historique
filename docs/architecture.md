# Architecture

Vue technique de l'application. Le parcours complet (des données à la page, lancer, tester, publier) est dans le [guide](00-guide.md) ; le modèle de données détaillé dans [02-architecture-db.md](02-architecture-db.md).

## Stack

| Domaine     | Choix                                                      | Pourquoi                                                                     |
| ----------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Framework   | Next.js 16 (App Router), React 19, TypeScript strict       | Rendu serveur des fiches (référencement), un seul déploiement Vercel         |
| Langues     | `next-intl` 4 : `fr`, `en`, `ar`, préfixe toujours présent | URL stables par langue, `dir="rtl"` en arabe                                 |
| Style       | Tailwind CSS 4, propriétés logiques, jetons par thème      | Le même code s'inverse en arabe ; un thème par atlas sans dupliquer          |
| Carte       | MapLibre GL + GeoJSON statique _(v0.3.0)_                  | Frontières filtrées par année dans le navigateur, sans serveur               |
| Données     | Neon Postgres + PostGIS, Drizzle _(étape 1.2)_             | Requêtes spatiales, graphe d'entités, recherche ; PGlite en local et en test |
| Hébergement | Vercel (Hobby, non commercial)                             | Budget 0 €                                                                   |

## Structure

```
src/
  proxy.ts              préfixe de langue (next-intl)
  app/
    [locale]/           pages : portail, [atlas], design, sources ; layout (lang, dir, polices, thèmes)
    api/health/         sonde de disponibilité
  atlases/config.ts     atlas (statut, thème, sphères, période, cadrage, calendriers)
  db/                   schéma Drizzle, connexion Neon ou PGlite, migrations
  components/           en-tête, pied de page, carte d'atlas, illustration MapArt, frise, sélecteur de langue
  i18n/                 routage, navigation, chargement des messages
  lib/                  calendrier, libellé de la frise, version
  theme/                jetons de couleur par thème, calcul de contraste
drizzle/                migrations SQL (0000 : extensions PostGIS, pg_trgm, unaccent)
messages/               libellés fr, en, ar
tests/                  E2E Playwright
tools/                  commit-lint, extraction des notes de release
scripts/spike/          essai de couverture de Cliopatria (étape 0)
scripts/maps/           cartes d'illustration depuis Natural Earth (pnpm maps:generate)
scripts/etl/            pipeline de données : fetch-wikidata, fetch-graph, fetch-wikipedia, build-geo, check, seed (étape 2)
data/curated/           fichiers éditoriaux versionnés (polities.csv, geo-mapping.csv…)
data/sources.lock.json  jeux de données figés (URL versionnée, empreinte SHA-256)
public/maps/            SVG générés, un par atlas
```

## Choix notables

- **Atlas = configuration**, pas déploiement : ajouter un atlas, c'est une entrée dans `src/atlases/config.ts`, un thème et ses libellés.
- **Thèmes** : les couleurs sont des données (`src/theme/themes.ts`), converties en variables CSS `--at-*` (une règle `[data-theme="…"]` par thème) et exposées à Tailwind (`bg-bg`, `text-accent`…). Aucune couleur en dur dans les classes (UI-01) ; contrastes AA testés (UI-02). La police des titres suit la même règle : `HEADINGS` donne la variable `--at-heading` du thème ; seule la police de la page est téléchargée.
- **Calendrier** : hégirien tabulaire calculé à l'affichage (aucune dépendance), dates juliennes avant 1583. Une année grégorienne recouvre deux années hégiriennes.
- **Bidirectionnel** : en arabe, les nombres et intervalles sont isolés (U+2066…U+2069) pour ne pas s'afficher à l'envers (« 492-493 »).
- **Frise sans JavaScript (v0.1.0)** : l'année est dans l'URL (`?annee=`), chaque bouton est un lien. La lecture automatique arrive avec la carte.
- **Illustrations** : SVG statiques (terres Natural Earth 110m/50m, domaine public, projection équirectangulaire corrigée de la latitude) utilisés en masque CSS et teints par l'accent du thème. Elles annoncent la zone de chaque atlas en attendant la carte MapLibre (v0.3.0) ; elles ne s'inversent pas en arabe.
- **Pipeline sans LLM** : Wikidata par `wbgetentities` (dates telles que saisies, calendrier julien conservé, rang préféré), cache disque, chargement idempotent sur `wikidata_id`. Les découvertes (souverains, batailles) passent par SPARQL, mis en cache par requête ; les fiches restent lues par `wbgetentities`. Les relations portent `qualifier.origin = "wikidata"` pour être remplacées en bloc sans toucher aux saisies manuelles. Les résumés Wikipédia passent par l'API d'action (TextExtracts, 20 titres par appel) avec l'identifiant de révision ; les images Commons sont servies par leur vignette Commons (800 px), sans copie. Le pipeline réutilise le schéma et la connexion de l'app (`src/db`).
- **Territoires** : Cliopatria filtrée par identifiant Wikidata, suzerainetés lues dans le nom des formes `RELATION`, simplification topologique mapshaper (500 m, `keep-shapes`, coordonnées à 0,0001°). Toute géométrie écrite passe par `ST_MakeValid` (type `multiPolygon` du schéma).
- **Version** : lue dans `package.json`, affichée dans le pied de page et `/api/health` (REL-04).

## Base de données

- **Une connexion, deux moteurs** : `getDb()` (`src/db/index.ts`) renvoie Neon (pilote serverless) si `DATABASE_URL` est défini, sinon PGlite (`.pglite/`). Pendant `next build`, PGlite tourne en mémoire.
- **Extensions** : PostGIS (géométries), `pg_trgm` (recherche floue), `unaccent`. Créées par la migration `0000`, disponibles sur Neon et dans PGlite (`@electric-sql/pglite-postgis`, contribs `pg_trgm` et `unaccent`).
- **Géométries** : points avec le type `geometry` natif de Drizzle (`{ x, y }`) ; multipolygones avec un type personnalisé qui convertit du GeoJSON à l'écriture (`ST_GeomFromGeoJSON`). Lecture : `ST_AsGeoJSON`.
- **Tests** : `src/db/schema.test.ts` migre une base PGlite en mémoire et vérifie les cas clés (point, territoire daté et requête spatiale, souverain à une année, recherche floue).
- Modèle détaillé : [02-architecture-db.md](02-architecture-db.md).

## Déploiement

Vercel, projet relié au dépôt ; base Neon créée depuis Vercel (Storage), variable `DATABASE_URL`. `vercel-build` applique les migrations avant le build. Procédure pas à pas : [guide §7](00-guide.md#7-déployer).
