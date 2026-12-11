# Données à vérifier — étape 3 (carte et frise)

Format et statuts : voir [README.md](README.md).

### AV-3-001 — Mamelouks de Delhi et sultanat de Delhi superposés

- **Entité :** dynastie des esclaves / Mamelouks de Delhi (`mamelouks-de-delhi`), sultanat de Delhi (Q229411, `sultanat-de-delhi`)
- **Constat :** de 1206 à 1290, la carte dessine deux formes sur le même territoire : celle de la dynastie et celle du sultanat. Les couleurs se mélangent et l'infobulle ne montre que la forme du dessus. Le sultanat est un État gouverné successivement par cinq dynasties (Mamelouks, Khaljis, Tughluqs, Sayyids, Lodis) ; Cliopatria fournit des formes pour les deux niveaux.
- **Ce qui trancherait :** un choix éditorial. Soit une forme par dynastie (on retire les formes du sultanat quand une dynastie a la sienne), soit une forme par État (on retire celles de la dynastie et l'on garde les dynasties dans la fiche du sultanat). Bosworth, _The New Islamic Dynasties_, traite les cinq dynasties séparément.
- **Action :** aucune pour l'instant. Proposition : une forme par dynastie, comme pour le reste de l'atlas, via `geo-mapping.csv`. À vérifier aussi pour les autres couples État et dynastie que `etl:check` pourrait signaler (formes de deux dynasties non suzeraines qui se recouvrent la même année).
- **Statut :** à vérifier
