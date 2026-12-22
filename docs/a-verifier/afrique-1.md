# Données à vérifier — atlas africain, étape 1 (registre et territoires)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-22-atlas-complet.md` (dépôt docs).

### AV-F-1-001 — Registre africain tiré de Cliopatria (112 États ajoutés, 31 partagés)

- **Entité :** `data/curated/polities.csv`, lignes « ajout atlas africain », et sphère `african` ajoutée à 31 entrées existantes.
- **Méthode :**
  - sont retenues les formes Cliopatria de type POLITY, de 3000 av. J.-C. à aujourd'hui, qui couvrent au moins une case d'un degré de terres africaines (centre de la case) ;
  - le cadre est le continent, avec Madagascar et les îles ; en sont exclus le Sinaï, l'Arabie, la Sicile, la Crète, la Grèce, l'Anatolie et l'Espagne ;
  - une forme de moins de 12 000 km² compte aussi si le centre de son emprise est dans le cadre (comptoirs, îles, Ceuta, Tanger).
  - Le Yémen, le Yémen du Sud (Socotra) et Malte n'ont pas reçu la sphère `african`.
- **Identifiants et noms :** identifiant Wikidata donné par Cliopatria ; noms FR/EN/AR tirés de Wikidata ; slug tiré du nom français.
- **Identifiants corrigés** (`geo-mapping.csv`) :
  - « Kingdom of Numidia » porte Q156173 (Jugurtha) : rattaché à `numidie` (Q102679) ;
  - « German Africa » porte Q5551337 (colonisation allemande de l'Afrique) : rattaché à `empire-colonial-allemand` (Q329618).
- **Noms corrigés à la main** (`overrides.yaml`, 8 entrées) :
  - « British Africa » porte Q179848 (partage de l'Afrique) : nom « Afrique britannique », mais la fiche reprend le texte Wikipédia du partage de l'Afrique, faute d'élément Wikidata pour cet ensemble ;
  - Carthage (au lieu de « civilisation carthaginoise »), Cités grecques (au lieu de « polis »), Angola (élément sans libellé français) ;
  - noms arabes manquants, translittérés : Zimbabwe-Rhodésie, royaume bambara de Ségou, royaume lunda, colonie de Sierra Leone.
- **Particularités de Cliopatria gardées telles quelles :**
  - les États-Unis tiennent le Liberia de 1822 à 1847 (colonie de l'American Colonization Society) ;
  - l'Égypte ancienne est découpée en périodes et en dynasties (période thinite, Ancien, Moyen et Nouvel Empire, XVe, XVIe, XXIe à XXIIIe, XXVIe, XXXe dynasties) ;
  - les grands empires étrangers (achéménide, macédonien, séleucide, néo-assyrien, palmyrénien, romain) n'apparaissent que pour leurs années africaines.
- **Manques connus :** l'Afrique subsaharienne avant 1800 est très peu couverte par Cliopatria : Aksoum, Méroé après 350, les cités swahilies, le Zimbabwe, le Bénin, le Kanem ancien, le Monomotapa, le Buganda manquent ou n'ont pas de forme. Ils seront traités à l'étape 2 (zones reconstituées, décision 0006).
- **Ce qui trancherait :** une relecture de la liste, surtout des petits États et des comptoirs.
- **Statut :** à vérifier

### AV-F-1-002 — Ères de la frise africaine

- **Entité :** `src/atlases/eras.ts` (`africain`), messages `eras.africain` et `erasShort.africain`.
- **Découpage :** césures usuelles de l'histoire de l'Afrique (Coquery-Vidrovitch, Iliffe) :
  - 664 av. J.-C. : fin de la XXVe dynastie, koushite ;
  - 30 av. J.-C. : l'Égypte devient romaine ;
  - 640 : conquête arabe de l'Égypte ;
  - 1235 : Soundiata Keïta fonde l'empire du Mali ;
  - 1591 : bataille de Tondibi, fin de l'empire songhaï ;
  - 1885 : conférence de Berlin ;
  - 1951 : indépendance de la Libye, première des indépendances de l'après-guerre ;
  - 1994 : fin de l'apartheid.
- **Ce qui trancherait :** l'avis d'un historien de l'Afrique ; ces dates sont des repères, pas des frontières.
- **Statut :** à vérifier

### AV-F-1-003 — Contour de l'atlas africain

- **Entité :** `scripts/etl/lib/atlases.ts` (réglage `outside` de l'atlas africain).
- **Constat :** le cadre rectangulaire autour de l'Afrique contient aussi le Levant, l'Arabie, la Mésopotamie, l'Iran, l'Europe du Sud et l'Espagne. Les États partagés (Omeyyades, Abbassides, Ottomans, Empire romain) y étaient dessinés en entier, et des repères européens (Serbes, Vascons) apparaissaient sur la carte.
- **Action :** cinq rectangles sont retirés du cadre :
  - pour les territoires, découpés avec mapshaper ;
  - pour les batailles, monuments, personnages, routes et repères, qui sont écartés.
- **Limites :** le Sinaï et Gaza (à l'ouest de 35° E) restent dans l'atlas, tout comme Malte, Pantelleria et Lampedusa.
- **Ce qui trancherait :** un contour plus fin (polygone du continent) si des cas limites gênent : côte du Sinaï, Gaza, îles de la Méditerranée.
- **Statut :** à vérifier
