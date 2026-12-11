# Contribuer

## Avant de coder

- Lire les spécifications dans `docs/` (01 à 05) et les maquettes de `docs/mockups/`.
- Les maquettes fixent la hiérarchie visuelle et l'esthétique ; leurs textes sont factices.

## Méthode

- **Spec d’abord** : toute fonctionnalité majeure a une spec datée dans `docs/specs/AAAA-MM-JJ-<sujet>.md`, écrite avant le code.
- **Tests** : la logique pure est testée unitairement (Vitest, seuils de couverture en cliquet) ; les pages par des E2E Playwright, avec au moins un parcours en arabe.
- **Design** : couleurs uniquement via les jetons de `src/theme/themes.ts` (aucune couleur en dur dans une classe) ; contraste AA testé ; page `/design` à jour.

## Organisation

- Une issue = une branche (`feat/…`, `fix/…`, `docs/…`) = une PR vers `main`. Pas de push direct sur `main`.
- Commits [Conventional Commits](https://www.conventionalcommits.org/fr/), atomiques : une modification logique par commit, 100 caractères maximum.
- Fusion par « Rebase and merge » pour une PR aux commits atomiques, « Squash » pour une PR de brouillon.

## Règles techniques

- TypeScript strict. Propriétés logiques Tailwind uniquement (`ps-*`, `me-*`, `start-*`…), jamais `pl-*` / `mr-*` / `left-*`.
- Aucun texte d'interface en dur : tout passe par `next-intl` (`fr`, `en`, `ar`).
- La carte ne fait **aucun appel serveur** pendant le déplacement de la frise : territoires chargés une fois (`public/atlas/`) et filtrés par année côté client.
- Avant de clore une tâche : `npm run build`, tests verts, et vérification du rendu en arabe (`dir="rtl"`).

## Règles de contenu

- Aucun texte généré par un LLM. Les textes viennent de Wikipédia et Wikidata, avec attribution.
- Les références académiques sont saisies à la main dans `data/curated/`, avec un emplacement précis (volume, chapitre, page). Une référence non vérifiée garde le statut `a_verifier`.
- Les divergences entre sources sont consignées (`disputes`), pas tranchées en silence.
- Respecter la politique éditoriale (frontières contestées, images, terminologie) décrite dans `docs/`.

## Fin d'une étape

Une étape n'est terminée que lorsque :

1. la documentation de `docs/` décrit ce qui a été livré (le guide `docs/00-guide.md` reste juste de bout en bout) ;
2. `CHANGELOG.md` a son entrée ;
3. la release GitHub est publiée avec ses notes, selon la procédure de `docs/00-guide.md` §7.
