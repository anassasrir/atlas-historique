# 00 — Guide de bout en bout

Ce guide est le point d'entrée de la documentation. Il explique comment le projet fonctionne, de la donnée brute jusqu'à la page affichée, et comment le faire tourner, le publier et le faire évoluer. Il est mis à jour dans la même PR que le code qu'il décrit.

> État actuel : **v0.0.1, cadrage**. L'application n'est pas encore développée. Les sections marquées *(à venir)* seront remplies au fil des étapes.

## 1. Vue d'ensemble

```
Wikidata ─┐
Wikipédia ├─► pipeline (scripts/etl, TypeScript) ─► Neon Postgres + PostGIS ─► fiches, recherche
Cliopatria┤                                    └─► PMTiles + JSON statiques ─► carte et frise (MapLibre)
CShapes   │
data/curated (saisie manuelle : sources, citations, corrections, zones contestées)
```

1. **Les données viennent de sources ouvertes** (Wikidata, Wikipédia, Cliopatria, CShapes, Natural Earth) et de **fichiers éditoriaux versionnés** (`data/curated/`), saisis à la main.
2. **Le pipeline** les télécharge, les relie par identifiant Wikidata, simplifie les frontières et produit :
   - la base Neon (fiches, relations, sources, recherche) ;
   - les fichiers statiques de la carte (territoires en PMTiles, batailles et lieux en JSON).
3. **L'application Next.js** affiche :
   - la carte, dont la frise filtre les territoires par année dans le navigateur, sans appel serveur ;
   - les fiches encyclopédiques, rendues côté serveur.

Détails :
- [01 — Vision produit](01-vision-produit.md) : périmètre, atlas, langues, calendriers ;
- [02 — Architecture des données](02-architecture-db.md) : tables, graphe, sources et débats ;
- [03 — Fonctionnalités et interface](03-features-ui.md) : portail, carte, frise, fiches, recherche ;
- [04 — Pipeline de données](04-pipeline-data.md) : étapes, fichiers éditoriaux, règles ;
- [05 — Couverture de Cliopatria](05-couverture-cliopatria.md) : résultats de l'essai de l'étape 0.

## 2. Décisions de référence

Les décisions durables sont dans le dépôt de documentation transverse (`anassasrir/projects-docs`) :

- **0004 — Sources géographiques, rendu et licences.** Cliopatria (CC BY 4.0) comme source principale, CShapes 2.0 après 1886, frontières dessinées à la main pour les manques, PMTiles filtrées par année. Code sous MIT, données sous les licences de leurs sources ; site non commercial.
- **0005 — Politique éditoriale.**
  - Zones contestées : la carte montre qui administre réellement le territoire, avec la terminologie de l'ONU, des hachures et une note sourcée.
  - Aucune représentation figurative des prophètes, des Compagnons ni des Ahl al-Bayt.
  - « ﷺ » en arabe uniquement.

## 3. Reproduire l'essai de couverture (étape 0)

Prérequis : Node.js 22 ou plus.

```sh
# 1. Télécharger Cliopatria (environ 47 Mo compressé, 177 Mo décompressé) hors du dépôt
mkdir -p ../cliopatria-data && cd ../cliopatria-data
curl -L -o cliopatria.geojson.zip https://github.com/Seshat-Global-History-Databank/cliopatria/raw/main/cliopatria.geojson.zip
unzip cliopatria.geojson.zip && cd -

# 2. Lancer les analyses
node --max-old-space-size=4096 scripts/spike/coverage.mjs ../cliopatria-data/cliopatria.geojson
node --max-old-space-size=4096 scripts/spike/probe.mjs ../cliopatria-data/cliopatria.geojson
node --max-old-space-size=4096 scripts/spike/contemporary-extents.mjs ../cliopatria-data/cliopatria.geojson
```

**Résultat attendu de `coverage.mjs` :**
- environ 1 170 entités dans la zone entre 610 et 2024, toutes avec un identifiant Wikidata ;
- environ 314 années de changement ;
- un tableau des dynasties témoins où seul l'État de Médine manque.

`probe.mjs` cherche les dynasties périphériques et les zones contestées. `contemporary-extents.mjs` affiche l'emprise des États contemporains (latitude et longitude minimales et maximales) pour repérer les anomalies.

## 4. Lancer l'application en local *(à venir, étape 1)*

## 5. Lancer le pipeline de données *(à venir, étape 2)*

## 6. Déployer *(à venir, étape 1)*

## 7. Publier une release

À la fin de chaque étape, une fois la PR fusionnée :

1. **Version** (semver, en `0.x` jusqu'à la V1) :

   | Étape | Version |
   |---|---|
   | 0 — Cadrage | v0.0.1 |
   | 1 — Socle | v0.1.0 |
   | 2 — Pipeline | v0.2.0 |
   | 3 — Carte et frise | v0.3.0 |
   | 4 — Fiches | v0.4.0 |
   | 5 — Recherche et portail | v0.5.0 |
   | 6 — Période contemporaine | v1.0.0 |

   Une correction entre deux étapes donne un correctif (`v0.3.1`).
2. **`CHANGELOG.md`** : déplacer la section « Non publié » sous le nouveau numéro, avec la date.
3. **Notes de release** (en français), toujours dans cet ordre :
   - **En bref** : une ou deux phrases sur ce que la version apporte ;
   - **Nouveautés** : ce qui change pour l'utilisateur, pas la liste des fichiers ;
   - **Comment tester** : commandes, URL, résultat attendu ;
   - **Limites connues** : ce qui manque ou reste approximatif ;
   - **Détails** : PR, décisions et documents liés.
4. **Publication** :
   ```sh
   gh release create vX.Y.Z --target main --title "vX.Y.Z — <titre>" --notes-file <notes.md>
   ```
5. **Documentation transverse** : mettre à jour la fiche projet et la roadmap (`projects-docs`).
