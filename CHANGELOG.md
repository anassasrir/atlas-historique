# Journal des modifications

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions en [semver](https://semver.org/lang/fr/). Procédure de publication : [docs/00-guide.md §7](docs/00-guide.md#7-publier-une-release).

## [Non publié]

## [0.0.1] — 2026-12-10 — Cadrage

### Ajouté
- Spécifications de la V1 (Atlas du monde musulman, 610 – aujourd'hui) : vision, données, interface, pipeline.
- Maquettes de référence (portail, carte, fiche, déclinaisons de thème).
- Essai de couverture de Cliopatria et ses scripts (`scripts/spike/`), avec son rapport (`docs/05-couverture-cliopatria.md`).
- Guide de bout en bout (`docs/00-guide.md`), règles de contribution, procédure de release.

### Décidé
- Routage par chemin (`/[locale]/musulman`), tuiles PMTiles filtrées par année, Drizzle, pipeline en TypeScript sans LLM.
- Sources géographiques et licences (décision 0004), politique éditoriale (décision 0005).

[Non publié]: https://github.com/anassasrir/atlas-historique/compare/v0.0.1...HEAD
[0.0.1]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.0.1
