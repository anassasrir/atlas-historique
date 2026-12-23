# Publier une version

La version unique est le champ `version` de `package.json` (SemVer). Elle est affichée dans le pied de page de l'application et renvoyée par `/api/health`.

## Mise en production

La production (https://atlas-historique.vercel.app) est déployée par Vercel à chaque fusion sur `main`. Rien d'autre n'est à lancer pour la carte : ses données (`public/atlas/`) sont versionnées et servies telles quelles. Les branches et les PR n'ont pas d'aperçu Vercel (`git.deploymentEnabled` dans `vercel.json`) : chaque build stocke environ 28 000 pages, et les aperçus doublaient le stockage (quota gratuit de 10 Go dépassé en décembre 2026) tout en retardant la production. Les tests e2e de la CI tiennent lieu de vérification avant fusion.

La base de données (Neon) ne sert qu'à `/api/health` et aux futures fiches (étape 4). Quand `data/build/` a changé (nouvelles dynasties, personnages…), la mettre à jour depuis un poste qui a les données construites :

```sh
pnpm etl:all                               # ou les étapes concernées, voir docs/00-guide.md
DATABASE_URL="<URL Neon de production>" pnpm db:migrate
DATABASE_URL="<URL Neon de production>" pnpm etl:seed   # idempotent
```

Sans l'URL en local, passer par GitHub : joindre l'archive de `data/build/` à une préversion, puis lancer le workflow `seed-production` avec son tag (il charge l'archive au lieu de relancer le pipeline, que Wikidata limite depuis GitHub) :

```sh
tar -czf data-build.tar.gz -C data/build .
gh release create data-build-AAAA-MM-JJ data-build.tar.gz --prerelease --title "Données construites AAAA-MM-JJ" --notes "Archive de data/build/ pour seed-production."
gh workflow run seed-production --ref main -f build_tag=data-build-AAAA-MM-JJ
```

L'URL de production se trouve dans les variables d'environnement du projet Vercel ; elle n'est jamais versionnée. Vérifier ensuite https://atlas-historique.vercel.app/api/health (version et nombre d'entités).

PR fusionnées en chaîne (base d'une PR = branche de la précédente) : fusionner dans l'ordre, et redonner `main` comme base à la suivante avant de la fusionner.

## Numéros de version

| Étape                     | Version          |
| ------------------------- | ---------------- |
| 0 — Cadrage               | v0.0.1           |
| 1 — Socle                 | v0.1.0           |
| 2 — Pipeline de données   | v0.2.0           |
| 3 — Carte et frise        | v0.3.0           |
| 4 — Fiches                | v0.4.0           |
| 5 — Recherche et portail  | v0.5.0           |
| 6 — Période contemporaine | v0.5.0           |
| Atlas européen            | v0.6.0 à v1.0.0  |
| Atlas des Amériques       | v0.7.0 à v0.13.0 |
| Fiches à la demande       | v1.1.0           |
| Atlas africain            | v1.2.0 à v1.3.0  |
| Atlas asiatique           | v1.4.0 à v1.5.0  |
| Périodes par atlas        | v1.6.0           |
| Atlas mondial             | v1.7.0           |
| Atlas du monde chrétien   | v1.8.0           |
| Atlas bouddhiste, hindou  | v1.9.0           |
| Atlas du monde juif       | v1.10.0          |
| Cartes en TopoJSON        | v1.11.0          |
| Portail et en-tête        | v1.12.0          |
| Corrections de la carte   | v1.12.1          |
| Asie jusqu'à la Sibérie   | v1.13.0          |
| Frise sur téléphone       | v1.13.1          |
| Accueil sur téléphone     | v1.14.0          |
| Carte sur téléphone       | v1.15.0          |
| Fiche à sections          | v1.16.0          |
| Page de dynastie mobile   | v1.17.0          |
| En-tête mobile            | v1.18.0          |
| Libellés fiche et page    | v1.18.1          |
| Texte des pages mobile    | v1.18.2          |
| Noms des zones            | v1.19.0          |
| Couleurs du portail       | v1.20.0          |

Une correction entre deux étapes donne un correctif (`v0.3.1`).

## Processus

1. **Pendant l'étape** : chaque PR ajoute ce qu'elle change sous `## [Non publié]` dans `CHANGELOG.md`.
2. **Dernière PR de l'étape** :
   - monter `version` dans `package.json` ;
   - renommer `## [Non publié]` en `## [X.Y.Z] — AAAA-MM-JJ — <titre>`, recréer une section `## [Non publié]` vide au-dessus, et mettre à jour les liens de bas de fichier ;
   - rédiger les notes dans cette section, selon le modèle ci-dessous.
3. **Fusion** : après la CI verte sur `main`, le workflow `release` (`.github/workflows/release.yml`) :
   - s'arrête si le tag `vX.Y.Z` existe déjà ;
   - extrait la section `## [X.Y.Z]` avec `tools/release-notes/release-notes.mjs` ;
   - crée le tag et la release GitHub « vX.Y.Z — <titre> » avec ces notes.
4. **Après la release** : mettre à jour la fiche projet et la roadmap (dépôt `projects-docs`).

La CI échoue si la version de `package.json` n'a pas de section dans `CHANGELOG.md` : on ne peut pas publier sans notes.

Vérifier les notes en local avant de fusionner :

```sh
node tools/release-notes/release-notes.mjs 0.1.0 --title   # titre de la release
node tools/release-notes/release-notes.mjs 0.1.0           # notes
```

## Modèle de notes

```md
## [X.Y.Z] — AAAA-MM-JJ — <titre>

### En bref

Une ou deux phrases : ce que la version apporte.

### Nouveautés

Ce qui change pour l'utilisateur (pas la liste des fichiers).

### Comment tester

Commandes, URL, résultat attendu, et où voir les résultats des tests en localhost.

### Limites connues

Ce qui manque ou reste approximatif.

### Détails

PR, issues, décisions et documents liés.
```
