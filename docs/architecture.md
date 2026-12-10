# Architecture

Vue technique de l'application. Le parcours complet (des données à la page, lancer, tester, publier) est dans le [guide](00-guide.md) ; le modèle de données détaillé dans [02-architecture-db.md](02-architecture-db.md).

## Stack

| Domaine     | Choix                                                      | Pourquoi                                                                     |
| ----------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Framework   | Next.js 16 (App Router), React 19, TypeScript strict       | Rendu serveur des fiches (référencement), un seul déploiement Vercel         |
| Langues     | `next-intl` 4 : `fr`, `en`, `ar`, préfixe toujours présent | URL stables par langue, `dir="rtl"` en arabe                                 |
| Style       | Tailwind CSS 4, propriétés logiques, jetons par thème      | Le même code s'inverse en arabe ; un thème par atlas sans dupliquer          |
| Carte       | MapLibre GL + PMTiles _(v0.3.0)_                           | Frontières filtrées par année dans le navigateur, sans serveur               |
| Données     | Neon Postgres + PostGIS, Drizzle _(étape 1.2)_             | Requêtes spatiales, graphe d'entités, recherche ; PGlite en local et en test |
| Hébergement | Vercel (Hobby, non commercial)                             | Budget 0 €                                                                   |

## Structure

```
src/
  proxy.ts              préfixe de langue (next-intl)
  app/
    [locale]/           pages : portail, [atlas], design, sources ; layout (lang, dir, polices, thèmes)
    api/health/         sonde de disponibilité
  atlases/config.ts     atlas (statut, thème, sphères, période, cadrage, calendriers)
  components/           en-tête, pied de page, carte d'atlas, illustration MapArt, frise, sélecteur de langue
  i18n/                 routage, navigation, chargement des messages
  lib/                  calendrier, libellé de la frise, version
  theme/                jetons de couleur par thème, calcul de contraste
messages/               libellés fr, en, ar
tests/                  E2E Playwright
tools/                  commit-lint, extraction des notes de release
scripts/spike/          essai de couverture de Cliopatria (étape 0)
scripts/maps/           cartes d'illustration depuis Natural Earth (pnpm maps:generate)
public/maps/            SVG générés, un par atlas
```

## Choix notables

- **Atlas = configuration**, pas déploiement : ajouter un atlas, c'est une entrée dans `src/atlases/config.ts`, un thème et ses libellés.
- **Thèmes** : les couleurs sont des données (`src/theme/themes.ts`), converties en variables CSS `--at-*` (une règle `[data-theme="…"]` par thème) et exposées à Tailwind (`bg-bg`, `text-accent`…). Aucune couleur en dur dans les classes (UI-01) ; contrastes AA testés (UI-02).
- **Calendrier** : hégirien tabulaire calculé à l'affichage (aucune dépendance), dates juliennes avant 1583. Une année grégorienne recouvre deux années hégiriennes.
- **Bidirectionnel** : en arabe, les nombres et intervalles sont isolés (U+2066…U+2069) pour ne pas s'afficher à l'envers (« 492-493 »).
- **Frise sans JavaScript (v0.1.0)** : l'année est dans l'URL (`?annee=`), chaque bouton est un lien. La lecture automatique arrive avec la carte.
- **Illustrations** : SVG statiques (terres Natural Earth 110m/50m, domaine public, projection équirectangulaire corrigée de la latitude) utilisés en masque CSS et teints par l'accent du thème. Elles annoncent la zone de chaque atlas en attendant la carte MapLibre (v0.3.0) ; elles ne s'inversent pas en arabe.
- **Version** : lue dans `package.json`, affichée dans le pied de page et `/api/health` (REL-04).

## Déploiement _(étape 1.2)_

Vercel, projet relié au dépôt ; base Neon créée depuis Vercel (Storage), variable `DATABASE_URL`. Les migrations sont appliquées avant le build.
