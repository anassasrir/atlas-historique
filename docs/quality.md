# Qualité : gates et protection de branche

`pnpm check` reproduit la CI en local : types, lint, format, tests avec couverture, tests des outils, build. Les E2E se lancent à part (`pnpm test:e2e`, après `pnpm build`).

## Ce que vérifie la CI (`.github/workflows/ci.yml`)

| Gate             | Commande                                     | Échoue si                                                                    |
| ---------------- | -------------------------------------------- | ---------------------------------------------------------------------------- |
| Commits de la PR | `pnpm lint:commits origin/main`              | sujet non conventionnel, plus de 100 caractères, attribution d'un outil d'IA |
| Dépendances      | `pnpm audit --audit-level=high`              | vulnérabilité haute ou critique                                              |
| Secrets          | gitleaks sur tout l'historique               | secret détecté                                                               |
| Types            | `pnpm typecheck` (`next typegen` puis `tsc`) | erreur de type                                                               |
| Lint             | `pnpm lint`                                  | une erreur ou un avertissement (`--max-warnings=0`)                          |
| Format           | `pnpm format:check`                          | fichier non formaté par Prettier                                             |
| Tests unitaires  | `pnpm test:coverage`                         | test en échec ou couverture sous le seuil                                    |
| Outils           | `pnpm test:tools`                            | test `node --test` en échec                                                  |
| Notes de release | `tools/release-notes/release-notes.mjs`      | la version de `package.json` n'a pas de section dans `CHANGELOG.md`          |
| Build            | `pnpm build`                                 | build Next.js en échec                                                       |
| E2E              | `pnpm test:e2e`                              | une page ne se comporte plus comme attendu (dont le parcours en arabe)       |

Quand un E2E échoue en CI, le rapport Playwright est joint au run (artefact `playwright-report`) : le télécharger, puis `pnpm exec playwright show-report <dossier>`.

## Ce que couvrent les tests

- **Unitaires** (`src/**/*.test.ts`) : calendrier hégirien et siècles, libellé de la frise, configuration des atlas, contrastes AA de chaque thème (UI-02), parité des clés de traduction FR/EN/AR.
- **Intégration de la base** (`src/db/schema.test.ts`) : migrations sur PGlite en mémoire avec PostGIS, puis point, territoire daté avec requête spatiale, souverain à une année, unicité, recherche floue sans accents.
- **E2E** (`tests/*.spec.ts`) : portail (carte, vues, clavier, téléphone), identité des atlas, une seule langue à l'écran, zoom limité, redirection de langue, droite à gauche en arabe, frise (double calendrier, ±10 ans, saisie, bornes), changement de langue qui garde l'année, atlas à venir, 404, sources, page de design non indexée, `/api/health` (dont la version de PostGIS, preuve que les migrations sont passées) ; carte, calques, personnages, États dépendants, parcours sur téléphone (projet `mobile`, Pixel 7) et accessibilité (`accessibilite.spec.ts` : axe-core, aucune violation WCAG 2 A ou AA grave ou critique).

## Seuils de couverture

Dans `vitest.config.ts` : 95 % (lignes, fonctions, branches, instructions) sur la logique pure (`src/lib`, `src/atlases`, `src/theme`, `src/i18n`). Ils fonctionnent en cliquet : on les relève, on ne les baisse jamais.

## Protection de `main`

PR obligatoire, check requis `ci` en mode strict (branche à jour), règles appliquées aux administrateurs, ni force-push ni suppression, historique linéaire (« Rebase and merge »), conversations résolues avant fusion. Appliquée par `apply-automation` de dev-standards.
