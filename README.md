# Atlas historique

Carte historique interactive avec frise chronologique et fiches encyclopédiques reliées : dynasties, personnages, batailles, villes et monuments. En français, anglais et arabe, avec double calendrier grégorien et hégirien.

**Atlas du monde musulman** (610 à aujourd'hui), **atlas du monde africain** (3000 av. J.-C. à aujourd'hui), **atlas européen** (476 à aujourd'hui) et **atlas des Amériques** (250 à aujourd'hui). Les autres atlas (mondial, asiatique, religions) viendront ensuite.

**En ligne : https://atlas-historique.vercel.app** (état : [/api/health](https://atlas-historique.vercel.app/api/health)).

> Version affichée en pied de page. Voir le [journal des modifications](CHANGELOG.md).

## Démarrer

Prérequis : Node.js 24 (`.nvmrc`) et pnpm 11 (`corepack enable`).

```sh
pnpm install
pnpm db:migrate   # base locale PGlite (Postgres + PostGIS embarqué)
pnpm dev          # http://localhost:3000
```

## Commandes

| Commande               | Rôle                                                                  |
| ---------------------- | --------------------------------------------------------------------- |
| `pnpm dev`             | Serveur de développement                                              |
| `pnpm build` / `start` | Build et serveur de production                                        |
| `pnpm db:migrate`      | Applique les migrations (PGlite en local, Neon si `DATABASE_URL`)     |
| `pnpm db:generate`     | Génère une migration après une modification de `src/db/schema.ts`     |
| `pnpm check`           | Tout ce que vérifie la CI (types, lint, format, tests, outils, build) |
| `pnpm test:ui`         | Tests unitaires et couverture dans le navigateur (localhost)          |
| `pnpm test:e2e`        | Tests de bout en bout (après `pnpm build`)                            |
| `pnpm test:e2e:report` | Rapport HTML des E2E sur http://localhost:9323                        |

## Documentation

- [00 — Guide de bout en bout](docs/00-guide.md) : point d'entrée (lancer, tester, déployer, publier)
- [Architecture](docs/architecture.md) · [Qualité](docs/quality.md) · [Releases](docs/releasing.md)
- [01 — Vision produit](docs/01-vision-produit.md)
- [02 — Architecture des données](docs/02-architecture-db.md)
- [03 — Fonctionnalités et interface](docs/03-features-ui.md)
- [04 — Pipeline de données](docs/04-pipeline-data.md)
- [05 — Couverture de Cliopatria](docs/05-couverture-cliopatria.md)
- [Specs](docs/specs/) : une spec datée par fonctionnalité, écrite avant le code

## Déploiement

Vercel (Hobby), base Neon Postgres avec PostGIS. Procédure : [guide §7](docs/00-guide.md).

## Sources de données

- Frontières historiques : [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) (Seshat Global History Databank), CC BY 4.0.
- Frontières contemporaines : [CShapes 2.0](https://icr.ethz.ch/data/cshapes/) (ETH Zurich), CC BY-NC-SA 4.0.
- Fond de carte : [Natural Earth](https://www.naturalearthdata.com/), domaine public.
- Textes : Wikipédia (CC BY-SA 4.0) et Wikidata (CC0).

Code sous licence MIT. Usage non commercial.
