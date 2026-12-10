# Journal des modifications

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions en [semver](https://semver.org/lang/fr/). Procédure de publication : [docs/00-guide.md §7](docs/00-guide.md#7-publier-une-release).

## [Non publié]

### Ajouté

- Socle de l’application : Next.js 16, langues FR/EN/AR avec passage de droite à gauche en arabe, thèmes par atlas.
- Portail : six atlas (mondial en premier, puis musulman, africain, européen, asiatique, Amériques), l’atlas du monde musulman actif, les autres « Bientôt disponible ».
- Atlas du monde africain annoncé (« Bientôt disponible »), avec son thème ocre.
- Cartes d’illustration générées depuis Natural Earth (`pnpm maps:generate`), teintées aux couleurs de chaque atlas : cartes du portail, fond du titre, aperçu de la carte de l’atlas.
- Atlas du monde musulman : frise en double calendrier (« Année 1099 ap. J.-C. / 492-493 H — XIe siècle »), pas de ±1 et ±10 ans, saisie directe, année dans l’URL.
- Pages « Sources et licences » et `/design` (palettes et contrastes), sonde `/api/health`, version affichée dans le pied de page.
- Tests unitaires (couverture 100 %) et E2E, résultats consultables en localhost (`pnpm test:ui`, `pnpm test:e2e:report`).
- CI du standard et release automatique depuis `CHANGELOG.md`.
- Documentation : guide de bout en bout complété, architecture, qualité, releases.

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
