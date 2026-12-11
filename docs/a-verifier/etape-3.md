# Données à vérifier — étape 3 (carte et frise)

Format et statuts : voir [README.md](README.md).

### AV-3-001 — Mamelouks de Delhi et sultanat de Delhi superposés

- **Entité :** dynastie des esclaves / Mamelouks de Delhi (`mamelouks-de-delhi`), sultanat de Delhi (Q229411, `sultanat-de-delhi`)
- **Constat :** de 1206 à 1290, la carte dessine deux formes sur le même territoire : celle de la dynastie et celle du sultanat. Les couleurs se mélangent et l'infobulle ne montre que la forme du dessus. Le sultanat est un État gouverné successivement par cinq dynasties (Mamelouks, Khaljis, Tughluqs, Sayyids, Lodis) ; Cliopatria fournit des formes pour les deux niveaux.
- **Ce qui trancherait :** un choix éditorial. Soit une forme par dynastie (on retire les formes du sultanat quand une dynastie a la sienne), soit une forme par État (on retire celles de la dynastie et l'on garde les dynasties dans la fiche du sultanat). Bosworth, _The New Islamic Dynasties_, traite les cinq dynasties séparément.
- **Action :** aucune pour l'instant. Proposition : une forme par dynastie, comme pour le reste de l'atlas, via `geo-mapping.csv`. À vérifier aussi pour les autres couples État et dynastie que `etl:check` pourrait signaler (formes de deux dynasties non suzeraines qui se recouvrent la même année).
- **Statut :** à vérifier

### AV-3-002 — Découpage des grandes ères de la frise

- **Entité :** plusieurs (frise de l'atlas du monde musulman, `src/atlases/eras.ts`)
- **Constat :** huit ères éditoriales : débuts de l'islam et califes rachidun (610-660), califat omeyyade (661-749), apogée abbasside (750-944), émirats et sultanats (945-1257), après les Mongols (1258-1499), empires ottoman, safavide et moghol (1500-1799), réformes et colonisation (1800-1923), États contemporains (depuis 1924). Les bascules retenues sont des repères politiques (prise de Bagdad par les Bouyides en 945, par les Mongols en 1258, abolition du califat en 1924), les autres (1500, 1800) sont des dates rondes.
- **Ce qui trancherait :** Hodgson, _The Venture of Islam_ (périodisation en trois volumes) ; Lapidus, _A History of Islamic Societies_ ; un avis sur les libellés arabes.
- **Action :** libellés en `messages/*.json` (`eras.musulman.*`), dates en `src/atlases/eras.ts`.
- **Statut :** à vérifier

### AV-3-003 — 125 dynasties ajoutées : souverains, dates et noms à compléter

- **Entité :** plusieurs (lignes « ajout étape 3 » de `data/curated/polities.csv`)
- **Constat :** 125 dynasties musulmanes ajoutées d'après Cliopatria (taïfas, émirats, beyliks, khanats, sultanats du Deccan, d'Afrique et d'Asie du Sud-Est, dynasties iraniennes et arabes jusqu'en 1924). Toutes ont une forme. Mais 113 dynasties sur 173 n'ont pas encore de souverain : leurs souverains n'ont ni fonction ni famille reliée à la dynastie sur Wikidata. Plusieurs n'ont pas de nom français (« Rassid dynasty », sultanat Majeerteen) ou pas de dates de fondation ou de fin (Qasimides, dynastie de Méhémet Ali, Karamanli). Le détail est dans [controle-automatique.md](controle-automatique.md).
- **Ce qui trancherait :** Bosworth, _The New Islamic Dynasties_ (une notice par dynastie, avec la liste des souverains) ; Wikidata pour relier souverains et dynasties.
- **Action :** une règle générale ajoutée (chaque dynastie est sa propre famille : 688 souverains au lieu de 602). À compléter dynastie par dynastie dans `ruler-positions.csv` et `ruler-families.csv`, ou sur Wikidata. Laissés pour un prochain lot : les petites taïfas (Alpuente, Tortosa, Arcos, Albarracín, Morón, Niebla, Carmona, Ronda, Silves…), les sultanats de Bornéo et de Sumatra (Sukadana, Mempawah, Sambas, Kutai, Pontianak, Siak…), les dynasties de Delhi (Khaljis, Tughluqs, Sayyids, Lodis), en attente de AV-3-001.
- **Statut :** à vérifier

### AV-3-004 — Choix des États voisins en gris

- **Entité :** plusieurs (`data/build/neighbours.geojson`, `pnpm etl:build-neighbours`)
- **Constat :** 398 États de Cliopatria absents de la liste sont dessinés en gris : ceux qui touchent un territoire de l'atlas à 3° près la même période et dont la surface dépasse 20 000 km². Leurs formes sont découpées à la zone de l'atlas (30° O – 150° E, 40° S – 65° N), simplifiées à 10 km et prises une fois par décennie. Certains sont des États musulmans qui ne sont pas encore dans la liste : ils apparaissent en gris tant qu'ils n'y sont pas ajoutés.
- **Ce qui trancherait :** un relecteur qui signale un État musulman resté en gris, ou un voisin important manquant (trop petit pour le seuil).
- **Action :** seuils dans `scripts/etl/build-neighbours.ts`.
- **Statut :** à vérifier
