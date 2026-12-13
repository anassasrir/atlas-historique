# Bilan de l'étape 3.5 — vérifications avant la v0.3.0

Point d'étape entre la carte et la frise (étape 3) et les pages (étape 4), le 13 décembre 2026.

## Contrôle des données

`pnpm etl:check` passe ; son rapport complet est dans [controle-automatique.md](controle-automatique.md).

## Journal des données à vérifier

Le journal compte 28 entrées pour l'étape 3 ([etape-3.md](etape-3.md)) : 2 tranchées, 1 tranchée en partie (AV-3-009), 25 à vérifier. Celles qui comptent le plus pour la suite :

| Priorité | Entrées                                                                    | Pourquoi                                                                                                            |
| -------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Haute    | AV-3-003, AV-3-028, AV-3-031                                               | Souverains, personnages et personnages célèbres : ils deviennent des pages à l'étape 4.                             |
| Haute    | AV-3-026, AV-3-033, AV-3-034, AV-3-035                                     | États dépendants : bornes et vocabulaire (protectorat, vassal, suzeraineté nominale) affichés partout.              |
| Moyenne  | AV-3-006, AV-3-029, AV-3-032                                               | Maroc : rois, Iligh et Dila, événements ajoutés à la main.                                                          |
| Moyenne  | AV-3-005, AV-3-024, AV-3-025, AV-3-027                                     | Repères et zones reconstitués : étendues approximatives.                                                            |
| Basse    | AV-3-002, AV-3-004, AV-3-008, AV-3-011, AV-3-012, AV-3-020 à 023, AV-3-030 | Présentation (ères de la frise, voisins, emblèmes, illustrations), dates des monuments, routes, noms des batailles. |

Défaut connu relevé pendant ces vérifications : les formes Cliopatria du Qatar de 1820 à 1904 couvrent la côte de la Trêve (AV-3-033).

## Performance

Les données de la carte sont des fichiers statiques (`public/atlas/musulman/`) : 31 fichiers, 22 Mo bruts et 2,8 Mo compressés au total, chargés en plusieurs fois.

| Chargement            | Fichiers                                         | Compressé         |
| --------------------- | ------------------------------------------------ | ----------------- |
| Ouverture de la carte | territoires, index des dynasties, zones, repères | 415 Ko            |
| Puis, dans la langue  | calques (`layers.<langue>.json`)                 | 142 Ko            |
| Par siècle affiché    | voisins (`neighbours/<siècle>.json`)             | 5 à 196 Ko        |
| À la demande          | fiche de dynastie, détails, personnages célèbres | 33 à 67 Ko chacun |

La lecture de 610 à aujourd'hui ne fait aucune requête par année : MapLibre filtre les formes par `from` et `to` côté client, et seuls les voisins sont chargés, une fois par siècle. Le plus gros fichier, `territories.json` (5,6 Mo bruts, 382 Ko compressés), reste l'axe d'amélioration : si l'atlas grossit, le passer en PMTiles comme prévu dans la spécification.

## Accessibilité

Nouveau test `tests/accessibilite.spec.ts` (axe-core, règles WCAG 2 A et AA) : aucune violation grave ou critique sur la carte en français et en arabe, le portail et la page des sources.

- Corrigé : sur le portail, les cartes « Bientôt » étaient grisées en bloc (opacité 85 %), ce qui faisait passer le sous-titre de l'atlas asiatique sous le contraste AA. Seule l'illustration reste atténuée.
- Déjà en place : frise au clavier (flèches, Page précédente / suivante), Échap ferme les fiches et les tiroirs, cibles tactiles de 44 px sur téléphone, parcours en arabe de droite à gauche.
- Reste à faire : lecture des territoires au lecteur d'écran. La carte est un canevas, sa seule alternative est la légende ; une liste des États de l'année, lisible au clavier, viendra avec les pages de l'étape 4.

## Tests

- 433 tests unitaires, 95,56 % des branches couvertes.
- 75 tests E2E, sur ordinateur et sur téléphone (Pixel 7).
