# Données à vérifier — étape 6 (période contemporaine)

Format et statuts : voir [README.md](README.md). Une partie de l'étape 6 a été avancée pendant l'étape 3 (2026-12-11), après le test de la carte : sans États contemporains, le Mali ou l'Algérie apparaissaient en gris, « hors de l'atlas du monde musulman ».

### AV-6-001 — Choix des États contemporains de l'atlas

- **Entité :** plusieurs (lignes « ajout étape 6 » de `data/curated/polities.csv`)
- **Constat :** sont dans l'atlas, en couleur, les États à majorité musulmane d'après Pew Research (2010) que Cliopatria dessine : 46 entrées, de la Gambie à l'Indonésie, plus la république du Rif (1921-1926) et la seconde république du Turkestan oriental (1944-1946). Les autres États restent des voisins en gris. Cas limites :
  - écartés, sous le seuil de Pew : Nigeria (48,8 %), Bosnie-Herzégovine (41,6 %), Érythrée, Guinée-Bissau, Éthiopie ;
  - gardés près du seuil : Liban (59,7 %), Tchad (55,3 %), Kazakhstan (56,4 %), Burkina Faso (61,6 %) ;
  - absents de Cliopatria (îles) : Comores, Maldives ;
  - Union soviétique et Yougoslavie : leurs républiques musulmanes (Asie centrale, Azerbaïdjan, Bosnie) n'ont pas de forme propre avant 1991-1992, elles restent dans le gris de l'État fédéral.
- **Ce qui trancherait :** Pew Research Center, _The Future of the Global Muslim Population_ (2011) ; une source plus récente pour les cas limites.
- **Action :** lignes de `polities.csv`, formes supplémentaires de Cliopatria dans `geo-mapping.csv`.
- **Statut :** à vérifier

### AV-6-002 — Dates des États contemporains

- **Entité :** Arabie saoudite (Q851), Afghanistan (Q889), Oman (Q842), dynastie de Méhémet Ali (Q3057606), Qatar (Q846)
- **Constat :** Wikidata donne la plus ancienne date de fondation, souvent celle d'un État antérieur déjà dans la liste. Corrigé dans `overrides.yaml` : Arabie saoudite 1902 (et non 1727), Afghanistan 1926 (et non 1709 ; l'émirat est une entrée à part), Oman 1744 (dynastie Al Bou Saïd, et non 1970), dynastie de Méhémet Ali 1805-1953 (sans dates sur Wikidata), Koweït 1961 (et non 1991, libération), Brunei 1984 (et non 1368, sultanat historique). Laissé tel quel : Qatar 1870 (les Al Thani). Les États sans date de fin s'affichent « depuis … ».
  - Quand l'État moderne et la dynastie n'ont pas les mêmes dates, ce sont deux entrées : Koweït (Q817) et émirat de Koweït, Brunei (Q921) et sultanat de Brunei, royaume mutawakkilite du Yémen (Q580188) et imamat zaydite. La forme « Kingdom of Egypt » (1922-1952) reste rattachée à la dynastie de Méhémet Ali, dont le libellé français Wikidata « Égypte sous les Alaouites » prête à confusion avec le Maroc : à corriger sur Wikidata ou par une correction de nom dans `overrides.yaml` (à créer).
- **Ce qui trancherait :** Bosworth, _The New Islamic Dynasties_ ; les constitutions et proclamations d'indépendance.
- **Action :** `overrides.yaml` (dates), `polities.csv`.
- **Statut :** à vérifier

### AV-6-003 — Sahara occidental

- **Entité :** Alaouites (`alaouites`), forme manuelle `data/curated/geo-overrides/sahara-occidental.geojson`
- **Constat :** décision de l'utilisateur (2026-12-11), décision 0005 mise à jour : tout le territoire dans la couleur du Maroc depuis 1979, au titre du contrôle de fait, avec au survol « Administré par le Maroc. Statut contesté : territoire non autonome selon l'ONU, revendiqué par le Front Polisario. » Contour : Natural Earth 50 m (domaine public), qui range dans « Morocco » la partie à l'ouest du mur et dans « Western Sahara » la bande à l'est : les deux sont réunies au sud de 27°40' N. Non tracés : le partage de 1976-1979 (nord marocain, sud mauritanien, Tiris al-Gharbiyya), la bande à l'est du mur de défense tenue par le Front Polisario.
- **Ce qui trancherait :** accords de Madrid (1975) et accord maroco-mauritanien de 1976 pour la ligne de partage ; cartes de la MINURSO pour le mur.
- **Action :** ajouter une forme 1976-1978 (nord) quand la ligne de partage sera sourcée.
- **Statut :** à vérifier

### AV-6-004 — Formes de Cliopatria retirées des voisins

- **Entité :** États-Unis, Gaza/Hamas, Palestiniens (1948), République turque de Chypre du Nord, Tchétchénie (1992-2005), moudjahidines syriens et afghans, Jammu-et-Cachemire (1947)
- **Constat :** la forme des États-Unis couvre dans Cliopatria le Liberia (XIXe siècle), Guam et l'Irak occupé (2003-2011) ; la prise des voisins par décennie la prolongeait sur l'Irak jusqu'en 2019. Les autres sont des zones contestées ou des groupes armés que la décision 0005 traite à part : en gris, ils auraient été marqués « hors de l'atlas du monde musulman ». Ils ne sont plus dessinés ; leur tracé suivra la décision 0005 (Palestine, Golan, nord de Chypre, Cachemire). Le contrôle des talibans (1996-2005) est rattaché à l'Afghanistan. Reste à corriger : le Royaume-Uni s'appelle « Commonwealth » dans Cliopatria après 2000.
- **Ce qui trancherait :** la décision 0005, zone par zone.
- **Action :** liste `EXCLUDED` de `scripts/etl/build-neighbours.ts`.
- **Statut :** à vérifier
