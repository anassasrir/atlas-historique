# 00 — Guide de bout en bout

Ce guide est le point d'entrée de la documentation. Il explique comment le projet fonctionne, de la donnée brute jusqu'à la page affichée, et comment le faire tourner, le publier et le faire évoluer. Il est mis à jour dans la même PR que le code qu'il décrit.

> État actuel : **v1.13.0**, les dix atlas du portail ouverts (mondial, monde musulman, Afrique, Europe, Asie, Amériques, mondes chrétien, bouddhiste, hindou et juif) avec carte, frise, calques, fiches et recherche. Les sections marquées _(à venir)_ seront remplies au fil des étapes.

## 1. Vue d'ensemble

```
Wikidata ─┐
Wikipédia ├─► pipeline (scripts/etl, TypeScript) ─► Neon Postgres + PostGIS ─► fiches, recherche
Cliopatria┤                                    └─► GeoJSON statiques (public/atlas/) ─► carte et frise (MapLibre)
CShapes   │
data/curated (saisie manuelle : sources, citations, corrections, zones contestées)
```

1. **Les données viennent de sources ouvertes** (Wikidata, Wikipédia, Cliopatria, CShapes, Natural Earth) et de **fichiers éditoriaux versionnés** (`data/curated/`), saisis à la main.
2. **Le pipeline** les télécharge, les relie par identifiant Wikidata, simplifie les frontières et produit :
   - la base Neon (fiches, relations, sources, recherche) ;
   - les fichiers statiques de la carte (territoires, fond de carte, index des dynasties, en JSON dans `public/atlas/`).
3. **L'application Next.js** affiche :
   - la carte, dont la frise filtre les territoires par année dans le navigateur, sans appel serveur ;
   - les fiches encyclopédiques, rendues côté serveur.

Détails :

- [01 — Vision produit](01-vision-produit.md) : périmètre, atlas, langues, calendriers ;
- [02 — Architecture des données](02-architecture-db.md) : tables, graphe, sources et débats ;
- [03 — Fonctionnalités et interface](03-features-ui.md) : portail, carte, frise, fiches, recherche ;
- [04 — Pipeline de données](04-pipeline-data.md) : étapes, fichiers éditoriaux, règles ;
- [05 — Couverture de Cliopatria](05-couverture-cliopatria.md) : résultats de l'essai de l'étape 0.

## 2. Décisions de référence

Les décisions durables sont dans le dépôt de documentation transverse (`anassasrir/projects-docs`) :

- **0004 — Sources géographiques, rendu et licences.** Cliopatria (CC BY 4.0) comme source principale, CShapes 2.0 après 1886, frontières dessinées à la main pour les manques, PMTiles filtrées par année. Code sous MIT, données sous les licences de leurs sources ; site non commercial.
- **0005 — Politique éditoriale.**
  - Zones contestées : la carte montre qui administre réellement le territoire, avec la terminologie de l'ONU, des hachures et une note sourcée.
  - Aucune représentation figurative des prophètes, des Compagnons ni des Ahl al-Bayt.
  - « ﷺ » en arabe uniquement.

## 3. Reproduire l'essai de couverture (étape 0)

Prérequis : Node.js 22 ou plus.

```sh
# 1. Télécharger Cliopatria (environ 47 Mo compressé, 177 Mo décompressé) hors du dépôt
mkdir -p ../cliopatria-data && cd ../cliopatria-data
curl -L -o cliopatria.geojson.zip https://github.com/Seshat-Global-History-Databank/cliopatria/raw/main/cliopatria.geojson.zip
unzip cliopatria.geojson.zip && cd -

# 2. Lancer les analyses
node --max-old-space-size=4096 scripts/spike/coverage.mjs ../cliopatria-data/cliopatria.geojson
node --max-old-space-size=4096 scripts/spike/probe.mjs ../cliopatria-data/cliopatria.geojson
node --max-old-space-size=4096 scripts/spike/contemporary-extents.mjs ../cliopatria-data/cliopatria.geojson
```

**Résultat attendu de `coverage.mjs` :**

- environ 1 170 entités dans la zone entre 610 et 2024, toutes avec un identifiant Wikidata ;
- environ 314 années de changement ;
- un tableau des dynasties témoins où seul l'État de Médine manque.

`probe.mjs` cherche les dynasties périphériques et les zones contestées. `contemporary-extents.mjs` affiche l'emprise des États contemporains (latitude et longitude minimales et maximales) pour repérer les anomalies.

## 4. Lancer l'application en local

Prérequis : Node.js 24 (`.nvmrc`) et pnpm 11 (`corepack enable` suffit).

```sh
pnpm install
pnpm db:migrate     # crée la base locale PGlite (dossier .pglite/) et applique les migrations
pnpm dev            # http://localhost:3000
```

En local, aucune base à installer : **PGlite** est un Postgres embarqué (WebAssembly) avec PostGIS, `pg_trgm` et `unaccent`, stocké dans `.pglite/`. Pour repartir de zéro : supprimer `.pglite/` puis relancer `pnpm db:migrate`. Pour viser une vraie base Postgres (Neon) : définir `DATABASE_URL` (voir `.env.example`).

| URL                                                                    | Ce qu'on doit voir                                                                         |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| http://localhost:3000                                                  | Redirection vers `/fr` (ou la langue du navigateur)                                        |
| http://localhost:3000/fr                                               | Portail : carte du monde, classée par région ou par religion ; encart au survol            |
| http://localhost:3000/ar                                               | Même portail en arabe, de droite à gauche                                                  |
| http://localhost:3000/fr/musulman?annee=1099                           | Frise : « Année 1099 ap. J.-C. / 492-493 H — XIe siècle », boutons ±1 et ±10               |
| http://localhost:3000/fr/musulman?annee=615                            | « avant l'Hégire » ; une année hors période est ramenée à 610 ou à l'année en cours        |
| http://localhost:3000/fr/musulman?annee=1099&z=7&c=35.22,31.78         | Calques : médaillon du siège de Jérusalem au centre, infobulle au survol, article au clic  |
| http://localhost:3000/fr/musulman?annee=1187&calques=batailles,navales | Seules les batailles des dix dernières années ; les autres boutons de calques sont éteints |
| http://localhost:3000/fr/europeen?annee=1000                           | Atlas européen : Empire byzantin, Saint-Empire, royaume de France ; ères européennes       |
| http://localhost:3000/fr/ameriques?annee=1500                          | Atlas des Amériques : Empire aztèque, Empire inca ; ères américaines                       |
| http://localhost:3000/fr/africain?annee=-1500                          | Atlas africain : Nouvel Empire égyptien, années avant notre ère                            |
| http://localhost:3000/ar/africain                                      | Atlas africain « Bientôt disponible », en arabe                                            |
| http://localhost:3000/fr/design                                        | Identité de chaque atlas, composants communs, palettes et contrastes                       |
| http://localhost:3000/fr/sources                                       | Sources et licences                                                                        |
| http://localhost:3000/fr/musulman/dynasties                            | Dynasties par siècle de fondation                                                          |
| http://localhost:3000/fr/musulman/dynasties/almoravides                | Page complète : souverains, batailles, mini-carte, contemporaines, « Situer sur la carte » |
| http://localhost:3000/fr/musulman/figures/ibn-khaldoun                 | Page complète : biographie, œuvres, contemporain de Geoffrey Chaucer, dynastie mamelouke   |
| http://localhost:3000/fr/musulman/battles/bataille-de-sagrajas         | Bataille : 1086 / 478-479 H, belligérants, territoire, batailles proches                   |
| http://localhost:3000/fr/musulman/places/marrakech                     | Ville : capitale des Almoravides et des Almohades, succession des pouvoirs, monuments      |
| http://localhost:3000/fr (champ de recherche)                          | « يوسف بن تاشفين » ou « youssef » : Youssef ibn Tachfine ; Entrée ouvre sa page            |
| http://localhost:3000/sitemap.xml                                      | Plan du site, une entrée par page avec ses versions `hreflang`                             |
| http://localhost:3000/api/health                                       | `{"status":"ok","version":"0.1.0","database":{"status":"ok","postgis":"3.x"}}`             |

Pour tester le build de production : `pnpm build && pnpm start`.

### Cartes d'illustration

Les SVG de `public/maps/<atlas>.svg` sont versionnés. Pour les régénérer (après l'ajout d'un atlas ou un changement de cadrage `frame` dans `src/atlases/config.ts`) :

```sh
pnpm maps:generate   # télécharge Natural Earth dans data/raw/ (non versionné), écrit public/maps/ et src/atlases/portal-area.json (après etl:export-map)
```

Le SVG sert de masque CSS (`mask-image`) : la couleur vient de l'accent du thème, une seule image suffit pour tous les thèmes.

### Comment l'application est organisée

- `src/proxy.ts` : préfixe de langue (`next-intl`), `/` → `/fr`.
- `src/app/[locale]/` : pages (portail, atlas, design, sources) ; `layout.tsx` pose `lang`, `dir`, les polices et les thèmes.
- `src/components/ui/` : gabarit commun des pages, à utiliser pour toute nouvelle page plutôt que des classes recopiées. Une page hors carte tient en `<PageLayout atlas theme width breadcrumb>` puis `<PageTitle>`.
  - `PageLayout` : thème, en-tête, fil d'Ariane, colonne de contenu. Deux largeurs : `text` (1 024 px) pour les listes et les sources, `wide` (1 280 px) pour les fiches et le portail. Marges identiques partout.
  - `PageTitle` et `SectionTitle` : titres h1 et h2.
  - `styles.ts` : classes `card` (encadrés), `control` (commandes de l'en-tête) et `primaryButton` (bouton principal).
- Identité d'un atlas : `AtlasTitle` (emblème et nom dans la police de l'atlas), `AtlasEmblem` (dessins), `HomeButton` (retour au portail).

  La page `/fr/design` (non indexée) est le catalogue vivant de ces composants : chaque exemple est rendu avec le vrai composant, son nom et son fichier. Ajouter tout nouveau composant commun à ce catalogue.

  Le test `tests/gabarit.spec.ts` vérifie, page par page, l'en-tête, le titre unique, la largeur, les marges et le pied de page.

- `src/atlases/config.ts` : la liste des atlas, dans l'ordre du portail (statut, thème, période, cadrage de la carte `view`, cadrage de l'illustration `frame`, zone `extent` que la carte ne dépasse pas, place `portal` sur la carte du portail).
- `scripts/maps/` : génération des cartes d'illustration ; `src/components/MapArt.tsx` les affiche.
- `src/theme/themes.ts` : les couleurs et la police de titres (`HEADINGS`) de chaque thème, injectées en variables CSS `--at-*` ; `src/theme/fonts.ts` charge les polices.
- `src/lib/calendar.ts` : calendrier hégirien tabulaire, siècles, chiffres romains ; `src/lib/year-label.ts` choisit la phrase de la frise.
- `src/lib/panel-offset.ts` : position des panneaux déplaçables de la carte. Elle est stockée comme un décalage depuis la place par défaut, ramenée dans le cadre et gardée dans le navigateur : `atlas.legendOffset`, `atlas.panelOffset`, `atlas.toolbarOffset`, `atlas.timelineOffset`.
  - `src/components/use-draggable.ts` : le crochet qui rend un panneau déplaçable. Il fournit la référence, la translation, les gestionnaires de la poignée et la remise en place, et émet `atlas:panel-moved` pour que la carte remesure ce que ses noms doivent éviter.
  - `DragHandle` et `ResetPlace` (`src/components/DragHandle.tsx`) : la poignée ⋮⋮ et le bouton ↺. La poignée porte `data-own-keys`, donc les flèches la déplacent au lieu de changer l'année.
- `src/lib/year-keys.ts` : les flèches et Page précédente / suivante déplacent l'année depuis toute la page (après un clic sur la carte, dans la fiche, fiche fermée), sauf sur les commandes qui se servent elles-mêmes des flèches (champs, curseurs, carte atteinte avec Tab). Un clic sur la carte ne lui laisse pas le focus.
- `messages/{fr,en,ar}.json` : tous les libellés. Un test vérifie que les trois fichiers ont les mêmes clés.
- `src/db/` : schéma Drizzle (`schema.ts`), connexion Neon ou PGlite (`index.ts`, `pglite.ts`), migrations (`migrate.ts`) ; les fichiers SQL sont dans `drizzle/`.

### Modifier le schéma de la base

1. Modifier `src/db/schema.ts` (le modèle est décrit dans [02-architecture-db.md](02-architecture-db.md)).
2. `pnpm db:generate` : écrit une nouvelle migration SQL dans `drizzle/` (à relire et à versionner).
3. `pnpm db:migrate` : l'applique à la base locale. En production, `vercel-build` l'applique avant le build.

Détails techniques : [architecture.md](architecture.md).

## 5. Tests et résultats en localhost

| Commande               | Ce que ça fait                                                                    | Où voir le résultat                               |
| ---------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------- |
| `pnpm test`            | Tests unitaires et d'intégration de la base (Vitest, PGlite en mémoire)           | Terminal                                          |
| `pnpm test:ui`         | Tests unitaires en continu, avec la couverture, dans le navigateur                | http://localhost:51204/__vitest__/ (s'ouvre seul) |
| `pnpm test:coverage`   | Tests unitaires + seuils de couverture (95 %) ; rapport HTML dans `coverage/`     | Terminal, puis `coverage/index.html`              |
| `pnpm test:e2e`        | Tests de bout en bout (Playwright) sur le build : faire `pnpm build` avant        | Terminal                                          |
| `pnpm test:e2e:report` | Sert le rapport HTML du dernier passage E2E (traces, captures en cas d'échec)     | http://localhost:9323                             |
| `pnpm test:e2e:ui`     | Mode interactif Playwright : lancer un test, voir chaque étape dans le navigateur | Fenêtre Playwright                                |
| `pnpm test:tools`      | Tests des outils (`tools/` : commit-lint, notes de release)                       | Terminal                                          |
| `pnpm check`           | Tout ce que fait la CI (types, lint, format, tests, outils, build)                | Terminal                                          |

Première fois : `pnpm exec playwright install chromium` pour installer le navigateur des E2E.

Les E2E tournent sur deux projets Playwright : `desktop` (Chrome de bureau, tous les fichiers sauf `mobile.spec.ts`) et `mobile` (Pixel 7 tactile, `tests/mobile.spec.ts` : appuis, feuille du bas, tiroir de légende, menu des calques). Un seul : `pnpm test:e2e --project=mobile`. Pour voir la disposition téléphone en local, ouvrir les outils de développement du navigateur en mode appareil (moins de 768 px de large).

Ce que la CI vérifie et pourquoi : [quality.md](quality.md).

## 6. Lancer le pipeline de données

Spécification : `docs/specs/2026-12-11-pipeline.md`. Le pipeline lit des fichiers éditoriaux versionnés (`data/curated/`), télécharge les sources ouvertes dans `data/raw/` (cache, non versionné), écrit des fichiers intermédiaires dans `data/build/` (non versionné), puis charge la base.

```sh
pnpm db:migrate              # une fois : crée les tables
pnpm etl:fetch-wikidata      # data/curated/polities.csv → data/build/polities.json
pnpm etl:fetch-graph         # souverains, batailles, lieux → data/build/graph.json
pnpm etl:fetch-wikipedia     # résumés Wikipédia et images Commons → data/build/wikipedia.json
pnpm etl:fetch-works         # films, livres et musiques (rubrique « Culture ») → data/build/works.json
pnpm etl:build-geo           # Cliopatria → data/build/territories.geojson
pnpm etl:build-neighbours    # États voisins (en gris) et repères nommés → data/build/
pnpm etl:build-zones         # zones reconstituées autour des sièges → data/build/zones.geojson
pnpm etl:check               # contrôle de qualité → data/build/disputes.json + docs/a-verifier/controle-automatique.md
pnpm etl:export-map          # données de la carte → public/atlas/ (versionnées)
pnpm etl:relief              # relief ombré Natural Earth → public/atlas/relief/ (rarement)
pnpm etl:seed                # data/build/*.json → base (PGlite .pglite/, ou Neon si DATABASE_URL)
```

- **Arrêter `pnpm dev` avant `etl:seed`** : deux processus ne peuvent pas ouvrir la même base PGlite.
- `etl:fetch-wikidata` n'appelle Wikidata que pour les entités absentes du cache (`data/raw/wikidata/<Q>.json`) ; `--refresh` force le téléchargement. Il signale les dynasties sans date ou sans nom dans une langue.
- `etl:fetch-graph` part des dynasties de `polities.json` et trouve sur Wikidata : les souverains (titulaires d'une fonction de chef d'État dont la juridiction est la dynastie, ou listée dans `data/curated/ruler-positions.csv`, plus les chefs d'État `P35`), les batailles et sièges auxquels la dynastie a participé (`P710`), les capitales (`P36`) et les lieux des batailles (`P276`). Il écrit des relations datées : `rules` (souverain → dynastie, années de règne), `participant` (dynastie → bataille), `capital_of` (lieu → dynastie), `located_in` (bataille → lieu). Il signale les dynasties sans souverain. Première exécution ≈ 6 min, puis tout vient du cache (`data/raw/sparql/`, `data/raw/wikidata/`).
- `etl:fetch-wikipedia` lit, pour chaque entité, les articles Wikipédia FR/EN/AR liés sur Wikidata. Il garde l'introduction en texte brut, reprise telle quelle (décision 0005), avec le titre, l'adresse et l'identifiant de la révision lue, nécessaires à l'attribution CC BY-SA. Il choisit une image par usage sur Wikidata : armoiries ou drapeau d'une dynastie, portrait et signature (tughra) d'un souverain, photo d'un lieu, illustration d'une bataille. L'auteur et la licence viennent de Commons. Les images figuratives des personnes listées dans `data/curated/overrides.yaml` (prophètes, Compagnons, Ahl al-Bayt) sont chargées avec `allowed = false` ; les calligraphies et emblèmes restent affichés. Les caches sont `data/raw/wikipedia/` et `data/raw/commons/`.
- `etl:check` contrôle les données construites. Il signale les dynasties témoins sans forme ou sans souverain (manque bloquant : la commande échoue), les périodes sans forme, les résumés et noms manquants, les positions et images manquantes. Il calcule les dates disputées : corrections d'`overrides.yaml`, variantes de Wikidata, écarts de plus de 25 ans avec les formes Cliopatria. Le rapport `docs/a-verifier/controle-automatique.md` est versionné : le relancer après le pipeline et le committer avec les données qui le changent.
- `etl:build-geo` télécharge Cliopatria une fois (≈ 47 Mo, version et empreinte figées dans `data/sources.lock.json`), garde les formes des dynasties de la liste (par identifiant Wikidata, plus les rattachements de `data/curated/geo-mapping.csv`), applique les suzerainetés de Cliopatria (« nominally subject to » → `nominal`, « subject to » → `vassal`, avec le suzerain) et simplifie la couche avec mapshaper. Il signale les dynasties sans forme.
- `etl:export-map` écrit les fichiers servis à la carte : `public/atlas/musulman/territories.json` (formes avec `from`, `to`, `control`, `overlord` et un indice de couleur), `public/atlas/musulman/polities.json` (nom FR/EN/AR et dates de chaque dynastie) et `public/atlas/land.json` (terres Natural Earth au 1:50 M). Les coordonnées sont arrondies au millième de degré (≈ 110 m). Les couleurs sont attribuées pour que deux dynasties voisines et contemporaines diffèrent. Ces fichiers sont versionnés : les relancer et les committer quand les territoires changent (environ 180 Ko et 340 Ko compressés ; un test borne leur taille).
- `etl:export-map` écrit aussi les calques de la carte, un fichier par langue : `public/atlas/musulman/layers.<langue>.json` (≈ 90 à 107 Ko compressés, chargés après la carte). On y trouve :
  - les batailles, sièges et batailles navales : type `k` (`b`, `s`, `n`), année, position, belligérants, lieu et article Wikipédia ;
  - les villes capitales, avec leurs périodes de capitale ; une ville n'est jamais capitale avant sa fondation (Wikidata P571) ;
  - les monuments de `data/curated/monuments.csv` ;
  - les routes commerciales de `data/curated/trade-routes.yaml`.
- `etl:fetch-graph` complète les batailles avec `data/curated/events.csv` : grandes batailles sans belligérant sur Wikidata (siège de Jérusalem en 1099, Hattin…), avec les dynasties de l'atlas qui y ont pris part et, au besoin, une position. Il ajoute les monuments de `data/curated/monuments.csv` : identifiant Wikidata, catégorie, les atlas qui le montrent (`spheres`), et une année de construction qui remplace celle de Wikidata quand celle-ci est trop vague (AV-3-020) ; « ~600 » s'affiche « vers 600 ».
- `etl:fetch-graph` ajoute les **personnages** (plan `2026-12-13-atlas-personnages`) : savants, voyageurs, chefs, fondatrices, en plus des souverains. Deux sources, sans LLM :
  - Wikidata : personnes de religion musulmane (`P140`), nées entre 560 et 1960, avec un article dans au moins 30 éditions de Wikipédia (`MIN_SITELINKS` dans `scripts/etl/figures.ts`) ;
  - `data/curated/figures.csv` (`wikidata_id,source,note,place,polity,name_fr,name_en,name_ar,role_fr,role_en,role_ar`) : personnes que ce seuil manque (Fatima al-Fihriya), ou non musulmanes qui comptent dans l'histoire de l'atlas (Maïmonide), chacune avec sa source. Une ligne peut aussi corriger un personnage de Wikidata : lieu principal (`place`, identifiant Wikidata), dynastie liée (`polity` : slug, ou `-` pour aucune), nom ou rôle par langue. Exemples : Maïmonide, le Prophète sans dynastie.
  - `data/curated/famous-figures.csv` (mêmes colonnes, plus `domain` en deuxième position) : personnages célèbres (modèle de la page Lumni), avec leur domaine (`sciences`, `medecine`, `philosophie`, `lettres`, `histoire`, `voyage`, `mystique`, `droit`, `arts`, `musique`, `cinema`, `sport`, `politique`, `resistance`, `criminalite`). Un personnage ne peut être que dans l'un des deux fichiers : ses corrections (lieu, nom « Ibn Rushd (Averroès) », Abdelkrim placé à Ajdir) vont dans celui-ci. Pour en ajouter un : son identifiant Wikidata, son domaine, une source et une note ; relancer `etl:fetch-graph`, `etl:fetch-wikipedia` (introduction Wikipédia) et `etl:export-map`.
  - `data/curated/regional-figures.csv` (mêmes colonnes que `famous-figures.csv`, plus `spheres` en troisième position) : personnages célèbres des atlas européen (`european`) et des Amériques (`americas`). `place` et `polity` y sont toujours donnés : la dynastie déduite du lieu serait souvent fausse (Cortés à Mexico au milieu de sa vie tomberait dans l'Empire aztèque). `-` : aucune dynastie. Le domaine `criminalite` ne reçoit que des personnes mortes ou condamnées définitivement, et celles qui les ont combattues (AV-A-1-010) ; jamais un personnage de fiction. Les métiers affichés viennent de Wikidata, ceux du domaine en premier (`orderedRoles`, `scripts/etl/figures.ts`) ; les colonnes de métier du CSV les remplacent quand ils sont trompeurs.
  - `data/curated/works.csv` (`wikidata_id,kind,polity,year,name_fr,name_en,name_ar,authors,unesco,note`) : œuvres de la rubrique « Culture » (`kind` : `film`, `livre` ou `musique`), rattachées au pays actuel. Le titre, l'année, les auteurs, le prix, l'UNESCO et l'image viennent de Wikidata ; les colonnes remplies les remplacent (`year` : `-` pour ne pas afficher d'année ; `authors` : identifiants Wikidata séparés par `;`). Pour en ajouter une : son identifiant, son type et son pays ; relancer `etl:fetch-works` et `etl:export-map` (AV-C-1-001).
  - `data/curated/world-contemporaries.csv` (`wikidata_id,name_fr,name_en,name_ar,born,died,source,note`) : repères mondiaux pour la ligne « Contemporain de » des fiches ; le repère retenu est celui dont la vie recouvre le plus celle du personnage (au moins 10 ans).
  - Les souverains déjà dans le graphe qui passent le seuil (Saladin, Abdelkrim) sont complétés plutôt que dupliqués : ils apparaissent sur le calque, mais pas dans la section « Personnages » de leur propre fiche.
    Chaque personnage est placé à son lieu d'activité (`P937`), sinon de mort (`P20`), sinon de naissance (`P19`), avec deux rôles (`P106`, accordés au sexe quand Wikidata donne la forme) et sa notoriété (nombre d'éditions). Ceux sans dates ou sans lieu situé sont écartés et listés.
- `etl:export-map` rattache chaque personnage à la dynastie du territoire où se trouve son lieu, au milieu de sa vie (sinon à sa mort, sinon à ses 20 ans), à 30 km près pour les ports que la côte simplifiée laisse dehors. Ceux hors de tout territoire de l'atlas (lieu à l'étranger, comme beaucoup de contemporains morts en exil) ne sont pas affichés. Ils vont dans le calque « Personnages » de `layers.<langue>.json` (visible de la naissance à la mort, les plus connus au-dessus) et dans la fiche de leur dynastie (`panel.<langue>.json` : tous les personnages célèbres, avec leur domaine, et les autres parmi les 8 plus connus). Sans date de mort, une personne née il y a moins de 105 ans est tenue pour vivante (`src/lib/life.ts`) : affichée jusqu'à aujourd'hui, et ses dates s'écrivent « 1977 – ».
- `etl:export-map` donne un nom français aux batailles que Wikidata ne nomme qu'en anglais, par règles fixes (`scripts/etl/map/names.ts`, AV-3-030). Les calques pèsent moins de 200 Ko compressés par langue (test).
- Les routes commerciales sont tracées à la main dans `data/curated/trade-routes.yaml` : années, nom en trois langues, sources (clés de `sources.yaml`) et tracé fait d'étapes nommées ou de points `[lon, lat]` (AV-3-021). Le champ facultatif `spheres` réserve une route à certains atlas ; sans lui, tous ceux dont elle traverse le cadre la montrent. Le champ `goods` liste les principaux échanges, pris dans le vocabulaire fermé `GOODS` de `scripts/etl/trade-routes.ts` et traduits dans `map.goods.*`. Un test vérifie que chaque clé est traduite en français, en anglais et en arabe. À l'export, le tracé est lissé par une spline de Catmull-Rom centripète (`scripts/etl/map/curve.ts`), qui passe par chaque point saisi : un point `[lon, lat]` en mer suffit pour que la courbe ne coupe pas les terres. Un test (`scripts/etl/trade-routes.test.ts`) vérifie chaque tronçon maritime, droit et lissé, sur `public/atlas/land.json`, et donne le tronçon fautif et le point sur terre. Les tronçons fluviaux ou terrestres voulus sont listés dans le test, par leur escale. La page des sources liste chaque route avec ses ouvrages.
- `etl:export-map` écrit aussi `public/atlas/borders.json` : les frontières actuelles de Natural Earth (contrôle de fait), avec `d: 1` sur les frontières contestées, lignes de contrôle et frontières indéfinies, dessinées en pointillés.
- `etl:relief` télécharge le relief ombré de Natural Earth (SR_50M, ≈ 11 Mo, domaine public) et le découpe en 340 tuiles Web Mercator de 256 px, zooms 1 à 4 (≈ 4,4 Mo, versionnées dans `public/atlas/relief/`). Chaque tuile est un calque translucide : noir pour les ombres, blanc pour les versants éclairés, transparent sur le plat et la mer, posé sur les couleurs des terres et des dynasties. À relancer seulement si la source ou le rendu (`scripts/etl/map/relief.ts`) change.
- `etl:build-neighbours` choisit dans Cliopatria les États qui ne sont pas dans la liste mais touchent un territoire de l'atlas la même période (marge de 3°, plus de 20 000 km²), les simplifie fortement (10 km) et leur donne un nom FR/EN/AR tiré de Wikidata. `etl:export-map` les découpe en un fichier par siècle dans `public/atlas/musulman/neighbours/`.
- `etl:build-geo` atténue les formes de Cliopatria qui dépassent la date de fin retenue de la dynastie (AV-3-009) : elles restent sur la carte, sortent de la légende et l'infobulle le signale. Exceptions (phases tardives reconnues) dans `data/curated/late-phases.csv` ; liste complète dans le rapport de contrôle automatique.
- Dans `data/curated/geo-mapping.csv`, le slug `-` retire une forme Cliopatria sans retirer l'entrée (exemple : le sultanat de Delhi, dessiné par ses cinq dynasties).
- `etl:build-geo` ajoute aux formes de Cliopatria celles dessinées à la main dans `data/curated/geo-overrides/*.geojson` (propriétés `slug`, `from`, `to`, `control`, `ref` pour la source, `note` facultative : clé du message `map.notes.<clé>` affiché au survol). Exemples : le Sahara occidental, le Territoire palestinien occupé, le Sinaï et le Golan occupés. Un test vérifie que chaque note a son texte en français, anglais et arabe.
- `etl:build-geo` applique d'abord `data/curated/derived-shapes.csv` : une forme reprise d'une entrée à une année (`saadiens@1595`), diminuée d'autres formes (`minus`), ajoutée à une dynastie sur une période ou remplaçant ses formes (`replace`). Les références sont les formes de Cliopatria, avant toute dérivation. Exemple : le Niger saadien de 1591 à 1617 et le pachalik de Tombouctou (AV-3-027). Une ligne sans forme (`shape` vide, `replace` à `oui`) retire seulement les formes de la dynastie sur la période : califat fatimide prolongé au Hedjaz après 1171 (AV-3-036). Dans `minus`, `box(ouest sud est nord)` retire un rectangle, en degrés, quand aucune forme sourcée ne borne la perte (Maghreb perdu par les Omeyyades en 742, AV-3-037) ; à signaler dans la note et le journal AV.
- `etl:build-geo` applique `data/curated/dependencies.csv` (États vassaux, protectorats, mandats) :
  - sur la période, les formes de la dynastie deviennent dépendantes : hachures, suzerain, et mention entre parenthèses « (protectorat français) » sur la carte, dans la légende et dans l'infobulle (message `map.dependency.<type>.<suzerain>`) ;
  - les années où Cliopatria fond l'État dans l'empire du suzerain reprennent une forme donnée (`shape` : `1911` ou `royaume-d-egypte@1922`), découpée au besoin par des formes Cliopatria (`minus`, `within`, avec mapshaper ; parts de moins de 500 km² écartées) ;
  - la mention disparaît à l'indépendance ; un test vérifie que chaque mention existe dans les trois langues (AV-3-026).
- Le même script complète les repères nommés de `data/curated/polity-points.csv` (royaumes sans forme connue, placés à leur centre) avec leurs noms et dates Wikidata → `data/build/polity-points.json`, exporté dans `public/atlas/musulman/points.json`. Une ligne sans date de début ou de fin, ni saisie ni sur Wikidata, est écartée avec un avertissement. Une dynastie peut avoir plusieurs lignes, une par siège attesté. La colonne `place` donne l'identifiant Wikidata de la ville ou de la région, dont le nom s'affiche au survol et sur la carte. La colonne `over_claims` (« oui ») garde la zone entière par-dessus les formes connues, pour une nation restée maîtresse d'un pays qu'un État ne faisait que revendiquer (AV-A-3-001). La colonne `source` donne la clé de l'ouvrage dans `sources.yaml`, citée au survol (exemple : les Maghraouas à Fès et à Sijilmassa).
- `etl:build-zones` calcule l'étendue approximative des dynasties sans forme (décision 0006). Seuls les sièges dont la colonne `radius_km` est remplie sont pris en compte. Pour chacun : un cercle de ce rayon, coupé par la côte, partagé à mi-chemin avec les sièges des autres dynasties, sans les formes connues de la même période. Le calcul passe par PostGIS en mémoire (PGlite, quelques secondes). `etl:export-map` en tire `public/atlas/musulman/zones.json`, avec une couleur distincte des dynasties voisines.
- `pnpm etl:all` enchaîne tout le pipeline, de `fetch-wikidata` à `seed`.
- `etl:seed` est idempotent : le relancer donne la même base (dynasties mises à jour sur l'identifiant Wikidata ; formes Cliopatria remplacées en bloc, formes manuelles gardées ; relations venues de Wikidata remplacées en bloc, relations saisies à la main gardées ; une dynastie n'est jamais transformée en lieu même si Wikidata l'utilise comme lieu d'une bataille). Les géométries sont rendues valides à l'écriture.
- Résultat visible : http://localhost:3000/api/health indique `"entities": 3368, "territories": 718` (48 dynasties, 579 souverains, 1 604 batailles et sièges, 1 137 lieux).

### Interroger les territoires

Exemple, avec `pnpm exec tsx` et `getDb()` de `src/db` : les dynasties présentes en 1099 et celle qui tient Marrakech.

```sql
SELECT e.slug, t.control FROM territories t JOIN entities e ON e.id = t.polity_id
WHERE 1099 BETWEEN t.from_year AND t.to_year;                       -- seldjoukides, almoravides, fatimides…
SELECT e.slug FROM territories t JOIN entities e ON e.id = t.polity_id
WHERE 1099 BETWEEN t.from_year AND t.to_year
  AND ST_Contains(t.geom, ST_SetSRID(ST_Point(-8.0, 31.63), 4326)); -- almoravides
```

### Interroger le graphe

Les souverains almohades en 1180, et les batailles des Almoravides :

```sql
SELECT f.slug, r.start_year, r.end_year FROM relations r
JOIN entities f ON f.id = r.subject_id JOIN entities p ON p.id = r.object_id
WHERE r.predicate = 'rules' AND p.slug = 'almohades'
  AND 1180 BETWEEN r.start_year AND r.end_year;                        -- yusuf-ier…, 1163-1184
SELECT e.slug, e.start_year FROM relations r
JOIN entities p ON p.id = r.subject_id JOIN entities e ON e.id = r.object_id
WHERE r.predicate = 'participant' AND p.slug = 'almoravides' ORDER BY 2;
```

### Ajouter une fonction de souverain

Quand une dynastie n'a pas de souverain (liste en fin de `etl:fetch-graph`), chercher sur Wikidata la fonction que portent ses souverains (ex. « Umayyad Caliph », `Q67497236`) et ajouter une ligne à `data/curated/ruler-positions.csv` : `position_id`, `slug` de la dynastie, `note` (sans virgule ; « ; » à la place). Une fonction partagée par plusieurs dynasties (« sultan of Morocco ») prend une ligne par dynastie : chaque titulaire est alors rattaché à celle dont les dates recouvrent son règne. Puis `pnpm etl:fetch-graph && pnpm etl:seed`.

Quand les souverains ne portent qu'un titre générique (« sultan », « amir », « imam »), ajouter plutôt leur famille régnante à `data/curated/ruler-families.csv` : `family_id` (l'élément que les personnes citent en « famille », P53), `slug`, `note`. Un membre de la famille compte alors comme souverain s'il porte un titre générique ou une fonction de la dynastie, pendant la période de la dynastie (dates de règne, à défaut dates de vie). Il n'est plus rattaché à une autre dynastie par une fonction partagée.

### Corriger une date

Ajouter une entrée à `dates` dans `data/curated/overrides.yaml` : `wikidata_id`, `name`, `field` (`start_year` ou `end_year`), `value`, `source` (slug de `data/curated/sources.yaml`), `note`. La valeur de Wikidata reste visible comme variante dans `disputes`. Puis `pnpm etl:fetch-wikidata && pnpm etl:check && pnpm etl:seed`.

### Ajouter un ouvrage de référence

Ajouter une entrée à `data/curated/sources.yaml` : `slug`, `kind` (`chronique_primaire`, `etude_moderne`, `encyclopedie`, `jeu_de_donnees`), `author`, `title` (`fr`, `en`, `ar`), `original_date`, `edition`, `url`, `license`. Les références sont saisies à la main, jamais générées.

### Masquer les images d'une personne (décision 0005)

Ajouter une entrée à `no_figurative_images` dans `data/curated/overrides.yaml` : `wikidata_id`, `name`, `group` (`prophete`, `compagnon`, `ahl-al-bayt`, ou `scene` pour un événement dont l'illustration les représente). Puis `pnpm etl:fetch-wikipedia && pnpm etl:seed && pnpm etl:export-map` : le dernier retire aussi l'image de la page de l'entité (`public/atlas/musulman/images.json`).

### Données à vérifier

Les cas douteux ou incomplets repérés à chaque étape sont tenus dans `docs/a-verifier/` (format : `docs/a-verifier/README.md`). On les corrige de préférence à la source, sur Wikidata, puis on relance le pipeline.

`pnpm etl:audit-gaps` (après `etl:export-map`) relève les **vides de la carte** : terres à moins de 4 degrés d'un territoire de l'atlas qu'aucune forme ne couvre, tous les 10 ans, sur une grille d'un degré. Le rapport `docs/a-verifier/vides-carte.md` les classe par étendue et durée, avec les formes qui les bordent et un lien vers la carte. Chaque vide est soit comblé (forme dérivée, repère nommé, voisin), soit justifié dans le journal AV (désert, steppe sans État). Règle demandée par l'utilisateur : tout voisin du monde musulman est nommé, même non musulman, et aucun pouvoir ne « disparaît » entre deux autres.

### Rattacher une forme Cliopatria à une dynastie

Quand Cliopatria désigne une dynastie par un autre identifiant Wikidata que celui de `polities.csv` (la dynastie au lieu de l'État, par exemple), ajouter une ligne à `data/curated/geo-mapping.csv` : `wikidata_id` de la forme, `slug` de la dynastie, `note`. Puis `pnpm etl:build-geo && pnpm etl:seed`.

### Ajouter une dynastie

1. Trouver son identifiant Wikidata, de préférence celui que Cliopatria utilise pour ses formes (rapport `docs/05-couverture-cliopatria.md`).
2. Ajouter une ligne à `data/curated/polities.csv` : `wikidata_id`, `slug` (français, minuscules et tirets, unique), `subtype` (califat, emirat, sultanat, empire, khanat, imamat), `spheres` (`muslim` et, au besoin, `african`, `european`, `asian`, séparés par `;`), `note` libre.
3. `pnpm etl:fetch-wikidata && pnpm etl:seed`. Un test vérifie la validité du fichier (`pnpm test`).

## 7. Déployer

Hébergement : **Vercel** (offre Hobby, non commerciale), base **Neon** créée depuis Vercel. À faire une fois :

1. **Projet Vercel** : https://vercel.com/new → importer `anassasrir/atlas-historique`. Framework détecté : Next.js (`vercel.json`). Node.js : 24 (Settings → Build and Deployment).
2. **Base Neon** : dans le projet Vercel, onglet **Storage** → **Create Database** → **Neon** (offre gratuite, région Europe). Relier la base au projet pour tous les environnements : Vercel crée la variable `DATABASE_URL`. Vérifier dans Settings → Environment Variables qu'elle est cochée pour **Production** : sans elle, le build passe mais `/api/health` répond `"database": { "status": "error" }`.
3. **Redéployer** (Deployments → Redeploy). Le build lance `vercel-build` = `pnpm db:migrate && next build` : la migration `0000` crée PostGIS, `pg_trgm` et `unaccent` sur Neon, puis les tables.
4. **Domaine** : si le nom du projet est déjà pris, Vercel ajoute un suffixe (`atlas-historique-three.vercel.app`). Settings → Domains → Add Domain → `atlas-historique.vercel.app` (gratuit, sans DNS), puis le définir comme domaine principal.
5. **Vérifier** : https://atlas-historique.vercel.app/api/health doit répondre `"database": { "status": "ok", "postgis": "3.x" }`, et `/fr` afficher le portail.

Ensuite, chaque PR a son déploiement de prévisualisation, et chaque fusion sur `main` déploie la production. Aucune variable d'environnement n'est nécessaire en dehors de `DATABASE_URL`.

### Charger les données en production

Le pipeline ne tourne jamais au build Vercel. Pour remplir ou mettre à jour la base Neon :

1. Une fois : GitHub → Settings → Environments → **production** (créé par le premier lancement, ou à la main) → Add secret `DATABASE_URL`, avec la chaîne de connexion Neon (Vercel → Storage → la base → `.env.local`, ou console Neon → Connection string).
2. GitHub → Actions → **seed-production** → Run workflow (cocher « Retélécharger » pour ignorer le cache). Le premier passage dure environ une heure (une requête par seconde vers Wikimedia) ; les suivants, quelques minutes.
3. Vérifier https://atlas-historique.vercel.app/api/health (`entities`, `territories`) et lire le rapport joint au workflow (artefact `controle-automatique`).

En local, `DATABASE_URL=… pnpm etl:seed` charge Neon depuis `data/build/`.

En cas d'échec de `/api/health` (503) : consulter Vercel → Logs ; le plus souvent `DATABASE_URL` manque, ou la migration n'a pas tourné (relancer un déploiement).

## 8. Publier une release

Les releases sont publiées **automatiquement** quand une PR qui monte la version arrive sur `main`, avec pour notes la section correspondante de `CHANGELOG.md`. Procédure complète, numéros de version par étape et modèle de notes : [releasing.md](releasing.md).
