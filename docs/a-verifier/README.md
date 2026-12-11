# Données à vérifier

Ce dossier garde la trace des données manquantes, douteuses ou à valider, repérées pendant chaque étape. Rien n'est corrigé en silence : chaque cas a une entrée, et une fois l'application déployée, chaque entrée ouverte deviendra une issue GitHub que la communauté pourra traiter.

- Un fichier par étape : `etape-2.md`, `etape-3.md`…
- Une entrée par cas, avec un identifiant stable `AV-<étape>-<numéro>` (repris dans le titre de l'issue).

## Format d'une entrée

```md
### AV-2-001 — Titre court

- **Entité :** nom (identifiant Wikidata), ou « plusieurs » pour un constat global
- **Constat :** ce qui manque ou paraît faux, et comment on l'a vu
- **Ce qui trancherait :** la source à consulter (ouvrage, carte, Wikidata)
- **Action :** ce qui a été fait dans le pipeline, ou ce qu'il reste à faire (ici ou sur Wikidata)
- **Statut :** à vérifier | validé | corrigé
```

## Statuts

- **à vérifier** : le cas est ouvert.
- **validé** : la donnée est juste telle quelle (la vérification est notée).
- **corrigé** : corrigé dans le pipeline (fichier de `data/curated/`) ou à la source (Wikidata) ; la correction est indiquée.

## Corriger à la source

Beaucoup de manques viennent de Wikidata (une fonction sans juridiction, une bataille sans participants). Les corriger sur Wikidata profite à tous les projets qui s'en servent ; le pipeline les reprend au prochain `pnpm etl:fetch-wikidata --refresh` et `pnpm etl:fetch-graph --refresh`.

## Plus tard : issues GitHub

Un script créera une issue par entrée « à vérifier » (labels `données` et `bon premier ticket`), avec l'identifiant `AV-…` dans le titre, pour que le fichier et l'issue restent liés.
