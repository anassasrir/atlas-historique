# Journal des modifications

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions en [semver](https://semver.org/lang/fr/). Procédure de publication : [docs/releasing.md](docs/releasing.md).

## [Non publié]

### Ajouté

- Pipeline de données, première partie : liste de départ de 48 dynasties (`data/curated/polities.csv`), fiches depuis Wikidata (noms FR/EN/AR, alias, dates avec leur précision), chargement idempotent en base (`pnpm etl:fetch-wikidata`, `pnpm etl:seed`).
- Territoires datés depuis Cliopatria v0.2.2 (`pnpm etl:build-geo`) : 718 formes pour les 48 dynasties, suzerainetés nominales et vassalités avec leur suzerain (Ayyoubides et sultanat de Delhi sous les Abbassides, Ilkhanat et Horde d’or sous les Yuan), simplification topologique, géométries rendues valides, version et empreinte figées (`data/sources.lock.json`).
- Graphe historique depuis Wikidata (`pnpm etl:fetch-graph`) : souverains avec leurs années de règne, 1 604 batailles et sièges, 1 137 capitales et lieux, reliés par 4 024 relations datées. Fonctions de souverain choisies à la main quand Wikidata ne les rattache pas (`data/curated/ruler-positions.csv`), et familles régnantes (`data/curated/ruler-families.csv`) : 579 souverains pour 46 des 48 dynasties.
- Alaouites ajoutés comme dynastie.
- Résumés Wikipédia en français, anglais et arabe (`pnpm etl:fetch-wikipedia`) pour 3 038 entités, avec l'article et la révision lus pour l'attribution CC BY-SA ; 1 879 images Commons (portraits, tughras, photos de lieux, illustrations de batailles, emblèmes) avec auteur et licence.
- Décision 0005 appliquée : les images figuratives des prophètes, des Compagnons et des Ahl al-Bayt, et des scènes qui les représentent, sont masquées (liste relue dans `data/curated/overrides.yaml`).
- Contrôle de qualité (`pnpm etl:check`) : manques bloquants sur les dynasties témoins, rapport versionné `docs/a-verifier/controle-automatique.md`, 18 dates disputées chargées dans `disputes` avec leurs sources.
- Dates corrigées à la main avec leur source (`overrides.yaml`) : Ayyoubides jusqu'en 1250, Saadiens depuis 1510, Alaouites depuis 1631 ; 24 ouvrages et jeux de données de référence (`sources.yaml`).
- Le Maroc de 1670 à 1911 est rattaché aux Alaouites ; les entités sorties du pipeline sont supprimées au chargement.
- Journal des données à vérifier (`docs/a-verifier/`) : cas douteux ou incomplets repérés à chaque étape, à corriger à la source.
- Normalisation de recherche latin et arabe (accents, voyelles brèves, alef, ya, ta marbuta).
- `/api/health` indique le nombre d’entités et de territoires en base.

## [0.1.0] — 2026-12-11 — Socle

### En bref

L’application existe : un portail et l’atlas du monde musulman, en français, anglais et arabe (de droite à gauche), avec une frise en double calendrier et une base de données PostGIS prête à recevoir les données. Pas encore de carte (v0.3.0) ni de données historiques (v0.2.0).

### Nouveautés

- **Portail** : six atlas, l’atlas mondial en premier. L’atlas du monde musulman est ouvert ; mondial, africain (nouveau), européen, asiatique et Amériques sont annoncés « Bientôt disponible », chacun dans son thème.
- **Cartes d’illustration** : chaque atlas montre sa zone (terres Natural Earth, teintées à ses couleurs) sur sa carte du portail, sur sa page et dans l’aperçu de la carte ; la carte du monde sert de fond au titre du portail. Régénération : `pnpm maps:generate`.
- **Atlas du monde musulman** : frise « Année 1099 ap. J.-C. / 492-493 H — XIe siècle », boutons ±1 et ±10 ans, saisie d’une année, période bornée de 610 à aujourd’hui, mention « avant l’Hégire » avant 622. L’année est dans l’URL : un lien partagé ouvre la même année.
- **Trois langues** : FR, EN, AR. En arabe, toute l’interface s’inverse, avec des polices arabes, et les nombres restent dans le bon ordre (« 492-493 »). Changer de langue garde la page et l’année.
- **Base de données** : Postgres avec PostGIS (Neon en production, PGlite en local), schéma du graphe historique (entités, relations datées, territoires, sources, citations, débats, images), recherche floue sans accents.
- **Pages annexes** : « Sources et licences », `/design` (palettes et contrastes des sept thèmes), `/api/health` (version de l’application et de PostGIS).

### Comment tester

```sh
pnpm install
pnpm db:migrate     # base locale PGlite dans .pglite/
pnpm dev            # http://localhost:3000
```

- http://localhost:3000/fr : le portail, six atlas illustrés ; http://localhost:3000/fr/africain : l’atlas africain à venir ; http://localhost:3000/ar : le même en arabe, de droite à gauche.
- http://localhost:3000/fr/musulman?annee=1099 : « 492-493 H — XIe siècle » ; cliquer « +10 ans » mène à 1109.
- http://localhost:3000/api/health : `"database": { "status": "ok", "postgis": "3.x" }`.
- Résultats des tests dans le navigateur : `pnpm test:ui` (tests unitaires et couverture), `pnpm build && pnpm test:e2e && pnpm test:e2e:report` (rapport Playwright sur http://localhost:9323).

Toutes les URL et le résultat attendu : guide, §4.

### Limites connues

- Pas encore de carte interactive : la zone montre une illustration statique (carte MapLibre à la v0.3.0).
- La base est vide : le pipeline de données arrive à la v0.2.0.
- La frise n’a pas encore de lecture automatique ni de curseur glissant (avec la carte).
- Les adresses des atlas sont en français dans toutes les langues (`/en/musulman`).

### Détails

- PR #4 (application) et #5 (base de données) ; issues #2 et #3.
- Spec : `docs/specs/2026-12-10-socle.md`. Documentation : `docs/00-guide.md`, `docs/architecture.md`, `docs/quality.md`, `docs/releasing.md`.
- Qualité : 98 tests unitaires (couverture 100 % de la logique), 6 tests d’intégration de la base, 16 tests E2E, CI complète.

## [0.0.1] — 2026-12-10 — Cadrage

### Ajouté

- Spécifications de la V1 (Atlas du monde musulman, 610 – aujourd'hui) : vision, données, interface, pipeline.
- Maquettes de référence (portail, carte, fiche, déclinaisons de thème).
- Essai de couverture de Cliopatria et ses scripts (`scripts/spike/`), avec son rapport (`docs/05-couverture-cliopatria.md`).
- Guide de bout en bout (`docs/00-guide.md`), règles de contribution, procédure de release.

### Décidé

- Routage par chemin (`/[locale]/musulman`), tuiles PMTiles filtrées par année, Drizzle, pipeline en TypeScript sans LLM.
- Sources géographiques et licences (décision 0004), politique éditoriale (décision 0005).

[Non publié]: https://github.com/anassasrir/atlas-historique/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.1.0
[0.0.1]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.0.1
