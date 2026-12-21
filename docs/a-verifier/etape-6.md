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

- **Entité :** Arabie saoudite (Q851), Afghanistan (Q889), dynastie de Méhémet Ali (Q3057606), Qatar (Q846)
- **Constat :** Wikidata donne la plus ancienne date de fondation, souvent celle d'un État antérieur déjà dans la liste. Corrigé dans `overrides.yaml` : Arabie saoudite 1932 (et non 1727 ; le troisième État saoudien est une entrée à part), Afghanistan 1979 (forme Cliopatria générique ; royaume, république et émirat des talibans sont des entrées à part), dynastie de Méhémet Ali 1805-1953 (sans dates sur Wikidata), Koweït 1961 (et non 1991, libération), Brunei 1984 (et non 1368, sultanat historique), royaume du Maroc 1956 (et non 789), République arabe d'Égypte 1971, République arabe syrienne 1961, République d'Iraq 1958, État de Libye 2011, troisième État saoudien jusqu'en 1932 : chaque régime commence à son changement de nom. Laissé tel quel : Qatar 1870 (les Al Thani). Les États sans date de fin s'affichent « depuis … ».
  - Quand l'État moderne et la dynastie n'ont pas les mêmes dates, ce sont deux entrées : Koweït (Q817) et émirat de Koweït, Brunei (Q921) et sultanat de Brunei, royaume mutawakkilite du Yémen (Q580188) et imamat zaydite. La forme « Kingdom of Egypt » (1922-1952) reste rattachée à la dynastie de Méhémet Ali, dont le libellé français Wikidata « Égypte sous les Alaouites » prête à confusion avec le Maroc : à corriger sur Wikidata ou par une correction de nom dans `overrides.yaml` (à créer).
- **Ce qui trancherait :** Bosworth, _The New Islamic Dynasties_ ; les constitutions et proclamations d'indépendance.
- **Action :** `overrides.yaml` (dates), `polities.csv`.
- **Statut :** à vérifier

### AV-6-003 — Sahara occidental

- **Entité :** royaume du Maroc (Q1028, `maroc`), forme manuelle `data/curated/geo-overrides/sahara-occidental.geojson`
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

### AV-6-005 — Une entrée par État et par régime, sous son nom officiel

- **Entité :** plusieurs (lignes « régime distinct dans Cliopatria » de `polities.csv`, section `names` d'`overrides.yaml`)
- **Constat :** règle adoptée le 2026-12-11 à la demande de l'utilisateur. Avant l'époque contemporaine, l'atlas nomme les dynasties (Almoravides, Ottomans), comme les historiens. Après, chaque État a son entrée et son nom officiel : royaume du Maroc depuis 1956 (la dynastie alaouite reste une entrée, reliée au royaume dans les fiches à l'étape 4), royaume de Libye puis République arabe libyenne, Jamahiriya et État de Libye, royaume d'Égypte, République d'Égypte, République arabe unie puis République arabe d'Égypte, Iran pahlavi puis République islamique d'Iran, etc. Les noms officiels des États actuels viennent d'UNTERM (Nations unies, FR/EN/AR) ; le libellé court de Wikidata reste un autre nom pour la recherche. Limites :
  - le nom actuel s'applique à toute la forme Cliopatria : Royaume de Bahreïn dès 1973 (État de Bahreïn jusqu'en 2002), République de Turquie dès 1923 ;
  - « Afghanistan » (1979-2024) et « Albanie » gardent un nom court : leur forme couvre plusieurs régimes ;
  - Kosovo : nom de Wikidata (pas membre de l'ONU).
- **Ce qui trancherait :** UNTERM pour chaque nom ; découper les formes Cliopatria aux changements de nom.
- **Action :** section `names` d'`overrides.yaml`.
- **Statut :** à vérifier

### AV-6-006 — Palestine

- **Entité :** État de Palestine (Q219060, `palestine`), gouvernement de toute la Palestine (Q29075570), formes manuelles `data/curated/geo-overrides/palestine.geojson`
- **Constat :** décision 0005 appliquée. De 1967 à aujourd'hui, la Cisjordanie avec Jérusalem-Est et la bande de Gaza forment le Territoire palestinien occupé : couleur de la Palestine, contour en pointillés, « Sous occupation militaire » et une note au survol (terminologie de l'ONU, proclamation de 1988, État observateur depuis 2012). La bande de Gaza reste « occupée » après le retrait israélien de 2005, comme pour l'ONU. Avant :
  - 1948 : zones tenues par les Palestiniens pendant la guerre (forme Cliopatria « Palestinians ») ;
  - 1949-1966 : Cisjordanie dans la Jordanie (Cliopatria, contrôle de fait, annexion de 1950 reconnue par très peu d'États) ; Gaza sous administration égyptienne, avec le gouvernement de toute la Palestine sous protection de l'Égypte jusqu'en 1959 (formes manuelles, Cliopatria n'a rien) ;
  - 1920-1947 : Palestine mandataire, dans le gris de l'Empire britannique.
    Contours Natural Earth, sans les zones A, B et C des accords d'Oslo. Non tracé : le Golan occupé (contour à sourcer, Natural Earth le range dans Israël). Le plan de partage de 1947 (résolution 181), jamais appliqué, n'est pas un contrôle de fait : il pourra être un calque historique (étape 3.4).
- **Ce qui trancherait :** cartes de l'OCHA et de l'ONU (ligne verte, Oslo) ; résolution 181 pour le calque du plan de partage.
- **Action :** `geo-overrides/palestine.geojson`, messages `map.notes.palestine` et `map.notes.gaza-egypte`.
- **Statut :** à vérifier

### AV-6-007 — Précision des frontières contemporaines

- **Entité :** plusieurs (formes Cliopatria après 1946 ; voisins en gris)
- **Constat :** relevé par l'utilisateur en zoomant sur la Palestine : les formes manuelles (Territoire palestinien occupé, Sahara occidental) viennent de Natural Earth et sont précises, mais leurs voisins non. Les formes contemporaines de Cliopatria sont grossières (Jordanie : 36 points), et les voisins en gris étaient simplifiés à 10 km. D'où des contours en escalier et des bandes vides entre formes. Correctif rapide : voisins simplifiés à 2 km à partir de 1900 (Israël, Liban…). Reste un écart d'environ 2 km entre la bande de Gaza et l'Égypte après 1982 (forme égyptienne grossière), alors qu'elles se touchent à Rafah.
- **Ce qui trancherait :** à l'étape 6, prendre les frontières de Natural Earth (50 m, puis 10 m) pour les États actuels, depuis leur indépendance, à la place de Cliopatria, comme pour la Palestine et le Sahara occidental.
- **Action :** étape 6.
- **Statut :** à vérifier

### AV-6-008 — Sinaï et Golan occupés

- **Entité :** Égypte (`republique-d-egypte`, `republique-arabe-unie`, `egypte`), Syrie (`syrie`), formes manuelles `data/curated/geo-overrides/sinai.geojson` et `golan.geojson`
- **Constat :** relevé par l'utilisateur : le Sinaï apparaissait en gris comme « Israël » sans mention d'occupation. Décision 0005 appliquée comme pour la Palestine : territoire de l'État occupé, contour en pointillés, note au survol.
  - Sinaï : occupé de 1967 à 1982 (restitué en avril 1982 en application du traité de paix de 1979), et pendant la crise de Suez (novembre 1956 - mars 1957 ; Cliopatria compte les deux années entières).
  - Golan : occupé depuis 1967 ; annexion de 1981 déclarée nulle et non avenue (résolution 497 du Conseil de sécurité).
  - Les découpes sont approximatives : Sinaï = Égypte de Natural Earth à l'est du canal et de l'axe du golfe de Suez ; Golan = Israël de Natural Earth à l'est du Jourdain, du lac de Tibériade et de la Houla.
  - De 1973 à 1975, Cliopatria donne aussi le Sinaï à l'Égypte : la forme « occupée » s'y superpose. En réalité l'Égypte ne reprend qu'une bande à l'est du canal après 1973-1975.
  - Voisins : les petits États (côté de 12° au plus) gardent après 1900 les dates exactes de Cliopatria au lieu d'une forme par décennie. Avant, la forme d'Israël de 1980 (Sinaï compris) restait jusqu'en 1989, et celle de 1960 laissait le Sinaï vide de 1967 à 1969.
- **Ce qui trancherait :** dates de 1956-1957 au mois près si la frise passe un jour au mois ; découpe du Sinaï de 1973-1982 (lignes de désengagement).
- **Action :** relecture ; étape 6 pour les lignes de 1973-1982.
- **Statut :** à vérifier

### AV-6-009 — Nord de Chypre : couleur d'une zone contestée tenue par un État hors de l'atlas

- **Entité :** zone nord de Chypre (depuis 1974)
- **Constat :** la forme existe dans Natural Earth (`ne_10m_admin_0_disputed_areas`, « N. Cyprus », « Self admin.; Claimed by Cyprus »), avec la zone tampon de l'ONU à part. Mais la décision 0005 (« hachuré `conteste` depuis 1974 », nom « Zone non contrôlée par la République de Chypre », note sur la résolution 541 et la reconnaissance par la seule Turquie) ne dit pas dans quelle couleur la dessiner. Chypre est un voisin en gris, hors de l'atlas ; la Turquie est dans l'atlas. Deux lectures :
  1. **gris hachuré** (voisin), nommé selon l'ONU, avec la note : rien n'est attribué à la Turquie ;
  2. **couleur de la Turquie hachurée `occupe`**, comme le Golan pour la Syrie mais à l'inverse (puissance qui tient le territoire) : c'est le contrôle de fait, mais la carte l'attribuerait visuellement à la Turquie.
- **Ce qui trancherait :** une mise à jour de la décision 0005 (règle : « un cas qui ne rentre pas dans le tableau est tranché par une mise à jour de cette décision, pas au fil du code »).
- **Action :** tranché par l'utilisateur le 2026-12-13 : lecture 1, gris hachuré (décision 0005 mise à jour). Zone tampon de l'ONU dessinée à part.
- **Statut :** résolu

### AV-6-010 — Cachemire et Haut-Karabagh : pas de forme sourcée disponible

- **Entité :** Jammu-et-Cachemire (zones administrées par l'Inde, le Pakistan et la Chine) ; Haut-Karabagh (1991-2023)
- **Constat :** la version actuelle de Natural Earth ne donne plus ces zones en formes séparées.
  - **Cachemire :** seul le glacier de Siachen est une zone « indéterminée ». Le reste suit les frontières de fait des pays (ligne de contrôle) : le Pakistan (dans l'atlas) couvre déjà l'Azad Cachemire et le Gilgit-Baltistan dans sa couleur, l'Inde et la Chine sont des voisins en gris. Il manque la hachure `conteste` et la note prévues par la décision 0005.
  - **Haut-Karabagh :** il a été retiré des zones contestées après 2023 ; la forme de 1991-2023 n'est plus dans les fichiers.
  - Tracer à la main sans source contredirait la décision 0004.
- **Ce qui trancherait :**
  - Cachemire : les régions administratives (`ne_10m_admin_1_states_provinces` : Jammu-et-Cachemire et Ladakh, Azad Cachemire, Gilgit-Baltistan ; environ 40 Mo) ;
  - Haut-Karabagh : une version datée de Natural Earth (avant 2023) ou la carte de l'oblast autonome de 1923, figée par empreinte dans `data/sources.lock.json`.
- **Action (2026-12-13) :** la couche détaillée `ne_10m_admin_0_disputed_areas` (v5.1.2, figée) donne bien ces formes : Jammu-et-Cachemire, Azad Cachemire, Gilgit-Baltistan, Aksai Chin, Demchok, glacier de Siachen et Artsakh. Tracées hachurées avec leur note. Restent à vérifier :
  - le tracé actuel de la ligne de contrôle est appliqué dès 1949 (ligne de cessez-le-feu, peu différente) ;
  - Haut-Karabagh : seule l'étendue d'après le cessez-le-feu de novembre 2020 existe ; la période 1991-2020 (étendue plus grande, districts voisins) n'est pas dessinée, faute de forme sourcée.
- **Statut :** à vérifier (période 1991-2020 du Haut-Karabagh)

### AV-6-011 — Personnalités modernes du monde musulman

- **Entité :** 279 lignes de `data/curated/famous-figures.csv` (de 1850 à aujourd'hui)
- **Méthode et règle du domaine « Crime et justice » :** les mêmes que pour les Amériques (AV-A-1-010).
- **Critère d'appartenance :** le pays, pas la religion. Des personnalités chrétiennes, juives ou sans religion y figurent (Fairuz, Khalil Gibran, Youssef Chahine).
- **Rattachement :** à l'État de l'époque (Khalil Gibran aux Ottomans, Sayed Darwich au royaume d'Égypte, Forough Farrokhzad à l'Iran Pahlavi).
- **Exception :** l'Union soviétique n'est pas un État de cet atlas. Les écrivains et musiciens d'Asie centrale et d'Azerbaïdjan sont donc rattachés au pays actuel.
- **À confirmer :**
  - Mouloud Feraoun, mort en mars 1962, rattaché à l'Algérie indépendante ;
  - Ghassan Kanafani et Naji al-Ali, rattachés à la Palestine, dont la fiche commence en 1988 ;
  - Battling Siki, né au Sénégal colonial, sans rattachement.
- **Sources :** ouvrage de référence général, Wikipédia pour les moins connus ; l'article précis n'a pas été relu.
- **Ce qui trancherait :** une relecture par pays.
- **Statut :** à vérifier

### AV-6-012 — Dirigeants rattachés au pays où ils sont morts

- **Entité :** 27 lignes de `data/curated/figures.csv`
- **Constat :** sans correction, un personnage découvert sur Wikidata est rattaché à l'État qui contient son lieu principal, souvent celui de sa mort ou de son exil. Zine el-Abidine Ben Ali était en Arabie saoudite, Pervez Musharraf aux Émirats arabes unis, Shirin Neshat au Maroc.
- **Choix :** rattachement à l'État dirigé, ou au pays d'origine.
- **Sans rattachement :** les dirigeants du Front Polisario (Brahim Ghali, Mohamed Abdelaziz), un dirigeant tchétchène et ceux de pays absents de l'atlas (Cameroun, Singapour).
- **Noms arabes corrigés :** Mohamed Hussein Tantawi et Abdrabbo Mansour Hadi, faux sur Wikidata.
- **Ce qui trancherait :** déduire le pays de la fonction exercée (P39) avant le lieu.
- **Statut :** à vérifier
