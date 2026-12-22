# 02 — Architecture des données

## Principes

- **Neon Postgres + PostGIS, accédé avec Drizzle** (type `geometry` natif, migrations `drizzle-kit`).
- **La base est remplie par le pipeline** à partir de fichiers versionnés, de façon idempotente. Aucune saisie directe en V1.
- **Les territoires sont servis en fichiers statiques** (GeoJSON dans `public/atlas/`, PMTiles quand la taille le justifiera), pas par l'API : la base garde les géométries pour les mini-cartes et les requêtes spatiales.
- **Champs localisés en JSONB** `{ "fr": …, "en": …, "ar": … }`.
- **Années :** entiers, négatifs avant notre ère, avec une précision. L'année hégirienne n'est jamais stockée.

## Tables

### `entities` — nœuds du graphe

| Colonne                            | Type                                              | Note                                                                                                              |
| ---------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `id`                               | uuid                                              |                                                                                                                   |
| `kind`                             | enum `polity`, `figure`, `event`, `place`, `work` |                                                                                                                   |
| `subtype`                          | text                                              | Ex. : `califat`, `emirat`, `bataille`, `siege`, `ville`, `monument`, `savant`, `souverain`                        |
| `slug`                             | text unique par `kind`                            |                                                                                                                   |
| `wikidata_id`                      | text unique, nullable                             | Clé de la mise à jour idempotente                                                                                 |
| `name`                             | jsonb                                             | Nom dans chaque langue                                                                                            |
| `alt_names`                        | jsonb                                             | Translittérations, autres noms (recherche)                                                                        |
| `summary`                          | jsonb                                             | Résumé Wikipédia ou description Wikidata (popups)                                                                 |
| `body`                             | jsonb                                             | Introduction Wikipédia (fiches)                                                                                   |
| `start_year`, `end_year`           | int, nullable                                     |                                                                                                                   |
| `start_precision`, `end_precision` | enum `year`, `decade`, `century`, `circa`         |                                                                                                                   |
| `location`                         | geometry(Point, 4326), nullable                   | Lieux et événements                                                                                               |
| `spheres`                          | text[]                                            | `muslim`, `european`, `asian`, `americas`, `african` ; rattachement aux atlas                                     |
| `color`                            | text, nullable                                    | Couleur sur la carte (dynasties)                                                                                  |
| `wikipedia`                        | jsonb                                             | `{lang: {title, url, revision_id}}`, pour l'attribution                                                           |
| `search_text`                      | text                                              | Noms normalisés (sans accents ; en arabe : sans voyelles brèves, alef, ya et ta marbuta unifiés), index `pg_trgm` |

### `relations` — arêtes typées et datées

| Colonne                   | Type                       | Note                                                                                                                                                                                                                   |
| ------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `subject_id`, `object_id` | uuid → `entities`          |                                                                                                                                                                                                                        |
| `predicate`               | enum                       | `rules` (souverain → dynastie), `role_in`, `capital_of`, `located_in`, `participant`, `commander`, `victor`, `successor_of`, `vassal_of`, `founded`, `built`, `born_in`, `died_in`, `author_of`, `rival_of`, `ally_of` |
| `qualifier`               | jsonb                      | Titre (`{fr:"Émir"}`), camp (`attacker`, `defender`), etc.                                                                                                                                                             |
| `start_year`, `end_year`  | int, nullable              | Le souverain à l'année Y se déduit de `rules`                                                                                                                                                                          |
| `source_id`               | uuid → `sources`, nullable |                                                                                                                                                                                                                        |

### `territories` — formes datées

| Colonne                | Type                                                                   | Note                                       |
| ---------------------- | ---------------------------------------------------------------------- | ------------------------------------------ |
| `polity_id`            | uuid → `entities`                                                      |                                            |
| `from_year`, `to_year` | int                                                                    | Indexés                                    |
| `control`              | enum `direct`, `vassal`, `tributaire`, `nominal`, `conteste`, `occupe` | Rendu hachuré ou en pointillé selon le cas |
| `overlord_id`          | uuid → `entities`, nullable                                            |                                            |
| `geom`                 | geometry(MultiPolygon, 4326)                                           | Index GIST, simplifiée                     |
| `dataset`              | enum `cliopatria`, `cshapes`, `historical_basemaps`, `manual`          |                                            |
| `dataset_ref`          | text                                                                   | Nom de la forme dans la source             |
| `confidence`           | enum `haute`, `moyenne`, `faible`                                      | Affichée sur la fiche                      |

### `sources`, `citations`, `disputes` — rigueur historique

- **`sources`** : un ouvrage ou un jeu de données.
  - `kind` (`chronique_primaire`, `etude_moderne`, `encyclopedie`, `jeu_de_donnees`) ;
  - `author`, `title` (jsonb), `original_date`, `edition`, `isbn`, `url`, `license`.
- **`citations`** : lien entre une entité et une source.
  - `entity_id`, `field` (nullable, ex. `start_year`), `source_id` ;
  - `locator` (volume, chapitre, page ; obligatoire pour une chronique ou une étude), `note` (jsonb) ;
  - `status` (`a_verifier`, `verifiee`).
- **`disputes`** : un fait sur lequel les sources divergent.
  - `entity_id`, `field`, `note` (jsonb) ;
  - les valeurs divergentes `[{value, source_id}]` (ex. effectifs d'une bataille, date de fondation).

Les deux blocs « Encyclopédies et bases ouvertes » et « Ouvrages d'historiens » d'une fiche sont tirés respectivement de `entities.wikipedia` et `wikidata_id`, et de `citations`.

### `media`

- `entity_id`, `url`, `kind` (`portrait`, `embleme`, `calligraphie`, `carte`, `photo`) ;
- `author`, `license`, `source_url` : attribution affichée ;
- `allowed` (booléen) : décision éditoriale 0005, par exemple pas de représentation figurative des prophètes.

## Accès aux données

- **Carte :** fichiers statiques.
  - `public/atlas/<atlas>/territories/<année>.topo.json`, une tranche par période en TopoJSON (frontières communes écrites une fois), décodée et filtrée par année côté client ;
  - `events-<atlas>.json` et `places-<atlas>.json`, à charger une seule fois.
- **Données du survol :** dans les attributs des tuiles (`polity_slug`, `control`) et un index léger `polities-<atlas>.json`. Ce dernier contient le nom, les dates, le résumé et les souverains avec leurs intervalles ; il est chargé une fois.
- **API (Route Handlers, mise en cache) :**
  - `GET /api/search?q=&atlas=&locale=` ;
  - les fiches sont rendues côté serveur (statique ou ISR) et n'ont pas besoin d'API publique.
