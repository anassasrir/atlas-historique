# 01 — Vision produit

## Concept

**Atlas historique** combine une **carte géopolitique dynamique**, une **frise chronologique** et une **base encyclopédique en graphe** (dynasties, personnages, batailles, villes, monuments).

L'utilisateur :

1. choisit un atlas depuis le portail ;
2. fait glisser la frise pour voir les empires, royaumes, califats et États apparaître, s'étendre, reculer et disparaître ;
3. survole un territoire ou une bataille pour en lire le résumé ;
4. ouvre la fiche complète d'une entité, avec ses sources, et navigue de proche en proche dans le graphe.

## Périmètre

| Atlas          | Chemin                | V1           | Thème (`data-theme`)                  | Période                         |
| -------------- | --------------------- | ------------ | ------------------------------------- | ------------------------------- |
| Portail        | `/[locale]`           | Actif        | Noir ardoise et or antique            | —                               |
| Mondial        | `/[locale]/mondial`   | Bientôt (V2) | Bleu nuit, laiton, parchemin          | Antiquité – aujourd'hui         |
| Monde musulman | `/[locale]/musulman`  | **Actif**    | Noir profond, or, géométrie islamique | 610 – aujourd'hui               |
| Africain       | `/[locale]/africain`  | Bientôt      | Brun nuit, ocre, terre                | Antiquité – aujourd'hui         |
| Européen       | `/[locale]/europeen`  | Bientôt      | Bleu royal, argent, héraldique        | Antiquité – aujourd'hui         |
| Asiatique      | `/[locale]/asiatique` | Bientôt      | Laque noire, vermillon, jade          | Antiquité – aujourd'hui         |
| Amériques      | `/[locale]/ameriques` | Bientôt      | Obsidienne, turquoise, terre cuite    | Période classique – aujourd'hui |

- L'atlas africain partage les entités du monde musulman (Mali, Songhaï, Almoravides…) par les étiquettes de sphère : une entité peut appartenir à plusieurs atlas.
- **Une seule app** et une seule base. Un atlas est une configuration dans le code (thème, cadrage, période, sphères), pas un déploiement.
- **Routage par chemin**, pas par sous-domaine. Un domaine dédié par atlas reste possible plus tard par réécriture dans `proxy.ts`.
- **V2 :**
  - Atlas mondial ;
  - comparateur côte à côte ;
  - mode récit ;
  - routes commerciales ;
  - administration.

## Langues et calendriers

- `fr`, `en`, `ar`. En arabe, toute l'interface passe en `dir="rtl"`.
  - Propriétés logiques Tailwind uniquement (`ps-*`, `me-*`, `start-*`…).
  - Polices arabes : Amiri ou IBM Plex Sans Arabic.
- **Double calendrier** calculé à l'affichage : `1099 ap. J.-C. / 492-493 H — XIe siècle`. Une année grégorienne couvre deux années hégiriennes.
- Un texte absent dans une langue est remplacé par une autre langue, avec la mention « traduction indisponible ».

## Contenu

- **Textes :** résumés Wikipédia (FR, EN, AR) et descriptions Wikidata, repris sans réécriture et sans LLM, avec attribution CC BY-SA et lien vers la révision source.
- **Références académiques :** chroniques primaires et historiens modernes, saisies **à la main** avec leur emplacement précis (volume, chapitre, page). Elles ne sont jamais générées.
- **Règles éditoriales :** voir la décision 0005 (frontières contestées, images, terminologie).

## Maquettes

`docs/mockups/` :

- `01-portal-landing.jpeg` : portail ;
- `02-atlas-muslim-map.jpeg` : carte de l'Atlas musulman ;
- `03-entity-detail-page.jpeg` : fiche d'une entité ;
- `04` à `07` : déclinaisons de thème (européen, asiatique, Amériques, mondial).

Les textes des maquettes sont factices : seules la mise en page et l'esthétique font référence.
