# Données à vérifier — atlas africain, étape 2 (vides, monuments et routes)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-22-atlas-complet.md` (dépôt docs).

### AV-F-2-001 — Royaumes absents de Cliopatria, en zones reconstituées (26, et le Kongo prolongé)

- **Entité :** `data/curated/polities.csv` et `polity-points.csv`, lignes « AV-F-2-001 » ; noms dans `overrides.yaml`.
- **Constat :** Cliopatria ne donne presque rien pour l'Afrique subsaharienne avant 1800, et rien pour Kerma, D'mt, la culture Nok ou les Garamantes ; pour Aksoum, seulement la côte érythréenne de 238 à 576.
- **Action :** une zone reconstituée (décision 0006) autour d'un siège attesté, avec un rayon choisi d'après l'étendue usuelle de chaque État ; elle ne recouvre aucune forme connue.
  - Royaumes ajoutés, dans l'ordre chronologique : Kerma, D'mt, culture Nok, Garamantes, Aksoum, sultanat de Kilwa, royaumes haoussa, Mapungubwe, Bénin, Zimbabwe, Ajuran, Buganda, Jolof, Kaffa, Dagbon, Mutapa, royaumes mossi, Rwanda, Ndongo, Cayor, Loango, Dahomey, Kuba, Rozvi, Burundi, Fouta-Djalon.
  - Le royaume de Kongo, dont la forme Cliopatria s'arrête en 1669, est prolongé jusqu'en 1857 autour de Mbanza Kongo.
  - Kilwa, les royaumes haoussa, l'Ajuran et le Fouta-Djalon sont aussi dans l'atlas du monde musulman.
- **Dates :** dates usuelles des ouvrages cités (UNESCO, Iliffe, Phillipson, Pikirayi, Vansina). Les fins sont fixées à la conquête coloniale quand le royaume survit ensuite sous protectorat (Rwanda 1897, Burundi 1903, Buganda 1894, Dahomey 1894).
- **Ce qui trancherait :** les cartes des volumes II à VI de l'_Histoire générale de l'Afrique_ (UNESCO) pour les étendues ; les sièges successifs (Mutapa, Ndongo, Loango) pour les repères.
- **Statut :** à vérifier

### AV-F-2-002 — Monuments de l'atlas africain

- **Entité :** `data/curated/monuments.csv`, lignes « AV-F-2-002 » ; sphère `african` ajoutée à 23 monuments musulmans d'Afrique (Kairouan, Al-Azhar, Quaraouiyine, Djenné, Kilwa…).
- **Action :** 21 monuments ajoutés, des pyramides de Gizeh aux tombeaux de Kasubi. L'année est saisie à la main, souvent approximative (« vers »).
- **Ce qui trancherait :** les dates de construction données par les fiches UNESCO du patrimoine mondial.
- **Statut :** à vérifier

### AV-F-2-003 — Routes commerciales de l'atlas africain

- **Entité :** `data/curated/trade-routes.yaml`, routes « Atlas africain » ; les deux routes de la traite atlantique sont aussi montrées dans l'atlas africain.
- **Action :** quatre routes tracées par étapes principales :
  - route du Nil koushite (800 av. J.-C. – 350) ;
  - route d'Adoulis (100 – 700) ;
  - route de l'or du Zimbabwe (1150 – 1450) ;
  - route de la kola, de Kano à Salaga (1450 – 1900).
- **Ce qui trancherait :** les cartes des échanges de l'_Histoire générale de l'Afrique_ ; les étapes de la route de la kola (Lovejoy) en particulier.
- **Statut :** à vérifier

### AV-F-2-004 — Limite de l'atlas africain le long de la mer Rouge

- **Entité :** `scripts/etl/lib/atlases.ts`, rectangles `outside` de l'atlas africain.
- **Constat :** l'Arabie était retirée par un seul rectangle à l'est de 35° E et au nord de 12,6° N, qui emportait aussi l'Érythrée, le Tigré et la côte soudanaise : Aksoum disparaissait, l'Empire éthiopien et le sultanat de Sennar étaient tronqués.
- **Action :** l'Arabie est retirée par une suite de rectangles en escalier, au milieu de la mer Rouge, de Bab-el-Mandeb au golfe d'Aqaba.
- **Ce qui trancherait :** rien d'historique ; vérifier à l'œil les côtes de la mer Rouge à fort zoom (Massaoua, Souakin, Djeddah).
- **Statut :** corrigé
