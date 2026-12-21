# 04 — Pipeline de données

## Objectif

Remplir la base et produire les fichiers de la carte à partir de :

- Wikidata et Wikipédia (FR, EN, AR) ;
- Cliopatria et ses compléments géographiques ;
- fichiers éditoriaux versionnés.

Tout est en **TypeScript** (`tsx`) dans `scripts/etl/`, rejouable en local ou en CI. **Aucun LLM.**

## Fichiers versionnés (`data/curated/`)

| Fichier                    | Contenu                                                                                                                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `polities.csv`             | Liste de départ : environ 190 dynasties d'après _The New Islamic Dynasties_ (Bosworth), avec `wikidata_id`, `slug` et `spheres`                                                                              |
| `geo-mapping.csv`          | Exceptions de correspondance forme → `wikidata_id` (Cliopatria a déjà l'identifiant)                                                                                                                         |
| `polity-points.csv`        | Repères nommés : royaumes sans forme connue (Aurès…), placés à leur centre attesté, avec `in_atlas` et des dates facultatives                                                                                |
| `late-phases.csv`          | Dynasties dont une phase tardive est reconnue après la date de fin retenue (royaume Dendi du Songhaï…) : leurs formes ne sont pas atténuées (AV-3-009)                                                       |
| `dependencies.csv`         | États dépendants (vassal, protectorat, mandat, tributaire, membre du Saint-Empire, union personnelle, satellite) : période, suzerain, forme reprise pour les années fondues dans l'empire, source (AV-3-026) |
| `derived-shapes.csv`       | Formes dérivées d'autres formes (`slug@année`), pour corriger une conquête mal datée par Cliopatria : Niger saadien, pachalik de Tombouctou (AV-3-027)                                                       |
| `famous-figures.csv`       | Personnages célèbres (modèle Lumni) : domaine, nom arabe et latin, lieu ou dynastie imposés ; fiche détaillée (AV-3-031)                                                                                     |
| `regional-figures.csv`     | Personnages célèbres des atlas européen et des Amériques : domaine, sphères, source, lieu et dynastie imposés (AV-A-1-007)                                                                                   |
| `rulers.csv`               | Règnes saisis à la main, quand Wikidata les rattache à une autre entité ou sans date (AV-A-1-008)                                                                                                            |
| `world-contemporaries.csv` | Repères mondiaux (noms et dates Wikidata) pour « Contemporain de » (AV-3-031)                                                                                                                                |
| `figures.csv`              | Personnages ajoutés à la main, sous le seuil de notoriété de Wikidata ou non musulmans (Fatima al-Fihriya, Maïmonide), avec leur source (AV-3-028)                                                           |
| `works.csv`                | Films, livres et musiques de la rubrique « Culture » : type, pays actuel, année et titres corrigés, auteurs et UNESCO absents de Wikidata (AV-C-1-001)                                                       |
| `geo-overrides/*.geojson`  | Formes dessinées à la main : État de Médine, Ikhchidides, zones contestées contemporaines, corrections                                                                                                       |
| `entity-names.csv`         | Noms français et anglais saisis à la main pour les entités que Wikidata ne nomme qu'en arabe (AV-A-1-009)                                                                                                    |
| `overrides.yaml`           | Corrections de dates, de slugs, d'images refusées (décision 0005)                                                                                                                                            |
| `sources.yaml`             | Ouvrages de référence                                                                                                                                                                                        |
| `citations/*.yaml`         | Citations saisies à la main, avec leur emplacement précis                                                                                                                                                    |

`data/raw/` sert de cache des téléchargements et n'est pas versionné.

## Étapes

1. **`fetch-wikidata`**
   - Part de `polities.csv`.
   - Souverains : `P39` et qualificatifs, `P6`, `P1365`/`P1366`.
   - Batailles et sièges : `P710` participant, `P585` date, `P625` ou `P276` lieu.
   - Capitales `P36`, lieux et monuments liés.
   - SPARQL par lots, User-Agent générique, pause entre les requêtes, cache disque.
2. **`fetch-wikipedia`**
   - API REST `page/summary` et introduction, en `fr`, `en` et `ar`.
   - Conserve `revision_id` pour l'attribution.
   - Images Commons avec auteur et licence (`extmetadata`).
3. **`build-geo`**
   - Cliopatria (CC BY 4.0) pour 610-1924, CShapes 2.0 (CC BY-NC-SA) après 1886, puis `geo-overrides/`.
   - Le type `RELATION` donne `control` et `overlord_id`.
   - `mapshaper` simplifie toute la couche de façon topologique (frontières partagées).
   - `export-map` écrit `public/atlas/musulman/territories.json` (avec `from`, `to`, `slug`, `control`) et `public/atlas/land.json` (Natural Earth, domaine public, sans frontières modernes). GeoJSON statique plutôt que PMTiles tant que la taille le permet : voir `docs/specs/2026-12-11-carte.md`.
   - `export-map` écrit aussi `public/atlas/musulman/contested.json` : zones contestées contemporaines (décision 0005), formes de Natural Earth `ne_10m_admin_0_disputed_areas` (version figée dans `data/sources.lock.json`) datées par `data/curated/contested-zones.csv` (clé, nom Natural Earth, années, source). Noms et notes dans les messages (`map.contested.<clé>`, `map.notes.<clé>`).
   - `export-map` écrit aussi `public/atlas/musulman/images.json` : l'image des pages d'entités (`scripts/etl/map/images.ts`), pour les personnages, batailles, villes et monuments publiés. Une entrée par entité : `[vignette, auteur, licence, page Commons, type]`. Ordre de préférence : portrait puis calligraphie pour un personnage, illustration pour une bataille, photo pour un lieu. Vignettes aux largeurs standard de Wikimedia (500 px pour un portrait, 960 px pour un bandeau) : une largeur non standard comme 640 px renvoie une erreur 400.
4. **`seed`** : insertion ou mise à jour Drizzle, idempotente sur `wikidata_id` (ou `slug` pour les entités manuelles).
5. **`audit-gaps`** (après `export-map`, facultatif) : vides de la carte relevés sur les fichiers publiés, un rapport par atlas (`docs/a-verifier/vides-carte.md` pour l'atlas musulman ; voir le guide).

**Plusieurs atlas (plan 2026-12-18).** Le pipeline construit une seule base pour tous les atlas qui ne sont pas « bientôt disponibles » dans `src/atlases/config.ts` (`scripts/etl/lib/atlases.ts`) :

- sa première année est la plus ancienne de ces atlas ;
- `build-neighbours` calcule les voisins de chaque atlas (`data/build/neighbours.<atlas>.geojson`) : une dynastie d'un autre atlas y reste un voisin gris ;
- `export-map` publie la part de chaque atlas dans `public/atlas/<atlas>/` (`scripts/etl/map/scope.ts`), choisie par les sphères des dynasties et des entités ;
- une entité sans sphère (événement ou lieu saisi à la main sans dynastie liée) et un repère hors du registre comptent pour l'atlas musulman ;
- les réglages propres à chaque atlas (découpe des voisins, zone et rapport de l'audit des vides) sont dans `scripts/etl/lib/atlases.ts`. Un atlas construit sans réglages arrête le pipeline.

6. **`check`** : rapport de qualité.
   - dynasties sans forme ou sans souverain ;
   - trous de la frise ;
   - langues manquantes ;
   - écarts entre les dates de Wikidata et les formes, versés dans `disputes` ;
   - images sans licence.

## Règles

- **Références académiques :** jamais générées ni déduites. Une citation sans emplacement précis reste `a_verifier` et n'est pas affichée comme vérifiée.
- **Attribution :** chaque texte Wikipédia affiché porte son lien et la licence CC BY-SA. Une page « Sources et licences » liste Cliopatria (CC BY 4.0), CShapes (CC BY-NC-SA), Natural Earth et Wikimedia.
- **Reproductibilité :** les versions des jeux de données sont figées dans `data/sources.lock.json` (URL, version, empreinte).

## Une seule langue par fichier publié

`etl:export-map` retire l'écriture arabe des fichiers `*.fr.json` et `*.en.json` (`scripts/etl/map/one-language.ts`) : parenthèses des introductions Wikipédia, titres d'œuvres donnés seulement en arabe. Restent le champ `ar`, qui sert à la recherche et n'est pas affiché, et le nom des auteurs d'images. Un test parcourt les fichiers publiés.
