# Données à vérifier — atlas asiatique, étape 2 (vides, monuments, routes)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-22-atlas-complet.md` (dépôt docs).

### AV-S-2-001 — États d'Asie intérieure, du Tibet, de Mandchourie et d'Inde orientale en zones reconstituées

- **Entité :** `data/curated/polities.csv` et `data/curated/polity-points.csv`, lignes « AV-S-2-001 » ; noms dans `overrides.yaml`.
- **Constat :** les vides les plus étendus de `vides-carte-asiatique.md` sont la Mongolie avant Gengis Khan, le Tibet après la chute de son empire, le bassin du Tarim, la Mandchourie des Ming et l'Odisha et le Népal du haut Moyen Âge.
- **Action :** une zone reconstituée (décision 0006) autour d'un siège attesté, avec un rayon choisi d'après l'étendue usuelle de chaque État ; elle ne recouvre aucune forme connue.
  - Steppes mongoles (1000 – 1206) : Kéraïts, Naïmans, Tatars, Merkits, Khamag Mongol (Grousset).
  - Tibet : Zhang Zhung (500 av. J.-C. – 644), royaume de Gugé (967 – 1630), Tsongkha (997 – 1099) (Snellgrove et Richardson).
  - Tarim : Loulan (176 av. J.-C. – 448), Koutcha (100 av. J.-C. – 790), Gaochang des Qu (498 – 640) (Beckwith).
  - Mandchourie : Jürchens Jianzhou (1403 – 1615) et Haixi (1400 – 1619) (Crossley).
  - Inde et Népal : Licchavi (400 – 750), Bhauma-Kara (736 – 916), Somavamshi (882 – 1110) (Thapar).
- **Dates :**
  - les confédérations des steppes commencent conventionnellement en 1000, faute de date de formation ; elles finissent à leur soumission à Gengis Khan ;
  - le début du Zhang Zhung (500 av. J.-C.) est très incertain ;
  - Koutcha reste dessiné sous la tutelle des Han puis des Tang, jusqu'à l'arrivée des Tibétains et des Ouïghours.
- **Non retenus :**
  - la horde de Boukeï (1801 – 1845), à l'ouest de l'Oural, donc hors de l'atlas ;
  - l'intérieur de l'Arabie, le Tibet du Qaidam, la Sibérie et l'intérieur de Bornéo : peuples sans État attesté par un ouvrage de référence ; ces vides sont justifiés plutôt que comblés.
- **Ce qui trancherait :** les cartes de Grousset et de Beckwith pour les steppes et le Tarim ; l'_Historical Atlas of South Asia_ (Schwartzberg) pour l'Inde orientale.
- **Statut :** à vérifier

### AV-S-2-002 — Monuments de l'atlas asiatique

- **Entité :** `data/curated/monuments.csv`, lignes « AV-S-2-002 » ; sphère `asian` ajoutée à 53 monuments du monde musulman et de l'atlas européen situés en Asie (La Mecque, Jérusalem, Ispahan, Samarcande, Delhi, Agra, Istanbul, Caucase…).
- **Action :** 25 monuments ajoutés, de Mohenjo-daro au palais du Potala. L'année est saisie à la main, souvent approximative (« vers ») ; pour la pagode Shwedagon, l'état actuel (XVe siècle) plutôt que la fondation légendaire.
- **Ce qui trancherait :** les dates de construction données par les fiches UNESCO du patrimoine mondial.
- **Statut :** à vérifier

### AV-S-2-003 — Routes commerciales de l'atlas asiatique

- **Entité :** `data/curated/trade-routes.yaml`, routes « Atlas asiatique » ; produit « thé » ajouté au vocabulaire des échanges.
- **Action :** trois routes tracées par étapes principales :
  - route de la soie des Han, de Chang'an à Kachgar (130 av. J.-C. – 220) ;
  - route du thé et des chevaux, de Ya'an à Lhassa (700 – 1900) ;
  - route des ambassades japonaises vers les Tang, de Naniwa à Ningbo par Hakata (630 – 894).
- **Ce qui trancherait :** Beckwith pour les étapes de la route des Han ; les dates de la route du thé et des chevaux, très discutées.
- **Statut :** à vérifier
