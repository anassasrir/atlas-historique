# Données à vérifier — étape 3 (carte et frise)

Format et statuts : voir [README.md](README.md).

### AV-3-001 — Mamelouks de Delhi et sultanat de Delhi superposés

- **Entité :** dynastie des esclaves / Mamelouks de Delhi (`mamelouks-de-delhi`), sultanat de Delhi (Q229411, `sultanat-de-delhi`)
- **Constat :** de 1206 à 1290, la carte dessine deux formes sur le même territoire : celle de la dynastie et celle du sultanat. Les couleurs se mélangent et l'infobulle ne montre que la forme du dessus. Le sultanat est un État gouverné successivement par cinq dynasties (Mamelouks, Khaljis, Tughluqs, Sayyids, Lodis) ; Cliopatria fournit des formes pour les deux niveaux.
- **Ce qui trancherait :** un choix éditorial. Soit une forme par dynastie (on retire les formes du sultanat quand une dynastie a la sienne), soit une forme par État (on retire celles de la dynastie et l'on garde les dynasties dans la fiche du sultanat). Bosworth, _The New Islamic Dynasties_, traite les cinq dynasties séparément.
- **Action :** tranché par l'utilisateur le 2026-12-11 : une forme par dynastie. La forme « (Delhi Sultanate) » de Cliopatria n'est plus dessinée (slug `-` dans `geo-mapping.csv`), le sultanat reste une entrée pour sa fiche ; Khaljis, Tughluqides, Sayyides et Lodis ajoutés, chacun avec sa forme Cliopatria (1294-1528). Perte connue : la suzeraineté nominale abbasside sur Delhi (1210-1259), décrite par Cliopatria au nom du sultanat, ne s'applique plus aux Mamelouks de Delhi. À vérifier aussi pour les autres couples État et dynastie que `etl:check` pourrait signaler.
- **Statut :** tranché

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

### AV-3-005 — Royaumes berbères et Midrarides : repères nommés

- **Entité :** royaume de l'Aurès (Q56376888, `royaume-de-l-aures`), Midrarides (Q4292856, `midrarides`)
- **Constat :** Cliopatria ne dessine aucun royaume berbère au Maghreb entre 610 et 710 (seulement Byzance, les Wisigoths, les Rachidun et les Omeyyades), ni l'émirat midraride de Sijilmassa. Plutôt qu'inventer des frontières, la carte place un repère rond au centre attesté (`data/curated/polity-points.csv`), avec « étendue inconnue » au survol.
  - Aurès : dates Wikidata 484-703 (P571, P576), affiché de 610 à 703, en gris (hors de l'atlas). Position du massif de l'Aurès (35,25° N, 6,35° E).
  - Midrarides : Wikidata ne donne aucune date ; retenu 757-977 (fondation de Sijilmassa en 140 H, prise par les Maghraouas en 366-367 H) dans `overrides.yaml`, d'après Bosworth, à vérifier. Repère à Sijilmassa (31,28° N, 4,27° O).
- **Écartés pour l'instant :** royaumes maures et romains d'Altava, du Hodna et de la Dorsale (fins avant 610) ; royaume de l'Ouarsenis (existence discutée, sans dates sur Wikidata) ; Awraba de Koceïla. Les Banou Ifren et les Maghraouas sont ajoutés par siège (AV-3-024).
- **Ce qui trancherait :** Camps, _Les Berbères_ ; Abun-Nasr, _A History of the Maghrib in the Islamic Period_ ; Bosworth, _The New Islamic Dynasties_ (Midrarides).
- **Action :** lignes à ajouter ou corriger dans `data/curated/polity-points.csv`.
- **Statut :** à vérifier

### AV-3-006 — Maroc alaouite après 1956

- **Entité :** Alaouites (Q1129036, `alaouites`) ; forme Cliopatria « Morocco » (Q1028), 1956-2024
- **Constat :** la forme du Maroc indépendant est rattachée aux Alaouites, comme le « Sharifian Empire » avant 1912. Elle s'arrête vers 27,7° N et ne comprend pas le Sahara occidental : aucun tracé contesté n'est dessiné. Les autres États contemporains attendent l'étape 6 et la décision 0005 sur les frontières contestées.
- **Ce qui trancherait :** la décision 0005 (étape 6).
- **Action :** ligne `Q1028` de `data/curated/geo-mapping.csv`.
- **Statut :** à vérifier

### AV-3-007 — Berghouata : identifiant Wikidata erroné dans Cliopatria

- **Entité :** Berghouata (Q808139, `berghouata`)
- **Constat :** la forme Cliopatria « Barghawata Conference » porte l'identifiant Q7903, qui est celui de Casablanca : la légende affichait « Casablanca ». La liste utilise désormais Q808139 (Berghouata, 744-1058 sur Wikidata) et rattache la forme Cliopatria par `geo-mapping.csv`. Relecture des noms des 125 dynasties ajoutées : pas d'autre identifiant faux. Reste ambigu le slug `qasimides`, qui pointe vers la « dynastie rasside » (imams zaydites depuis 897), alors que l'imamat qasimide (1597-1872) est `imamat-du-yemen` (voir AV-3-003).
- **Ce qui trancherait :** signaler l'erreur à Cliopatria (Seshat) ; Bosworth, _The New Islamic Dynasties_, pour le découpage Rassides et Qasimides.
- **Action :** `data/curated/polities.csv` et `data/curated/geo-mapping.csv`.
- **Statut :** à vérifier

### AV-3-008 — Emblèmes dans l'infobulle

- **Entité :** plusieurs (133 entrées sur 244 ont un emblème ; `public/atlas/musulman/polities.json`)
- **Constat :** décision de l'utilisateur (2026-12-11) : l'emblème (armoiries Wikidata P94, à défaut drapeau P41, image Commons autorisée par la décision 0005) s'affiche dans l'infobulle avec son auteur et sa licence ; les couleurs de la carte restent la palette neutre (lisibilité, voisins distincts, daltonisme, neutralité politique). Avant 1800, l'infobulle précise que l'emblème est souvent tardif ou reconstitué : par exemple les armoiries ottomanes de 1882 montrées en 1520, des drapeaux nommés « reconstruction » ou « possible flag » sur Commons (sultanat du Bengale, royaume d'Alodia). Les mentions « Unknown author » de Commons s'affichent « auteur inconnu » dans la langue de la page (Mali, Bouyides, Hyderabad…). Une pastille claire rend lisibles les emblèmes au trait noir ou à fond transparent.
- **Ce qui trancherait :** pour chaque dynastie ancienne, une source sur ses bannières (chroniques, numismatique, Bosworth) ; à défaut, masquer l'emblème dans `overrides.yaml`.
- **Action :** vérifier les emblèmes des dynasties témoins ; prévoir un masquage par dynastie si un emblème est jugé fantaisiste.
- **Statut :** à vérifier

### AV-3-009 — Formes prolongées après la fin de la dynastie

- **Entité :** Fatimides (`fatimides`) et 86 autres dynasties (liste dans `controle-automatique.md`, « Formes prolongées après la date de fin »)
- **Constat :** relevé par l'utilisateur dans la légende de 1176. La dernière forme Cliopatria des Fatimides (Hedjaz) va de 1169 à 1176, alors que le califat prend fin en 1171 (mort d'al-Adid). 87 dynasties ont des formes qui dépassent leur date de fin retenue, de 1 à 146 ans.
- **Tranché (2026-12-11, option B) :** couper laissait un trou de quelques années dans 85 cas sur 87 (le successeur commence souvent plus tard dans Cliopatria : Égypte vide de 1172 à 1176), et le « remplacé par » de Wikidata ne couvre que 23 cas, avec des erreurs. Les formes sont donc gardées mais atténuées, hors légende, avec au survol « Dynastie finie en … ; la carte de Cliopatria prolonge sa forme jusqu'en … ». Phases tardives reconnues, affichées normalement (`data/curated/late-phases.csv`) : Almoravides des Banu Ghaniya, Timourides de Kaboul, Songhaï du Dendi, Malacca en exil, deuxièmes et troisièmes taïfas (Valence, Dénia, Cordoue), imamat du Yémen jusqu'en 1872. Les dates disputées ne changent pas (écart de plus de 25 ans seulement) ; la trace complète est dans le rapport automatique.
- **Ce qui trancherait :** relecture des écarts de plus de 10 ans (Ahmadnagar, Régence d'Alger, Sarbedariens, émirat du Nejd, Saadiens, sultanat d'Aceh) : erreur de la source, ou phase tardive à ajouter à `late-phases.csv`.
- **Action :** relecture.
- **Statut :** tranché (règle) ; à vérifier (cas de plus de 10 ans)

### AV-3-010 — Noms des mers sur la carte

- **Entité :** mers nommées sur la carte (`src/atlases/seas.ts`, messages `map.seas`)
- **Constat :** le golfe Persique est nommé « Golfe Persique » en français et « Persian Gulf » en anglais (usage de l'ONU et de l'Organisation hydrographique internationale), et « الخليج العربي » en arabe (usage courant des pays arabes et de la Ligue arabe). Le nom est disputé entre l'Iran et les pays arabes. De même, la « mer d'Arabie » (« بحر العرب ») et l'« océan Indien ». Les noms sont placés à une position fixe, pas selon l'époque (le nom médiéval « mer de Perse » ou « بحر فارس » n'est pas utilisé).
- **Ce qui trancherait :** décision éditoriale (0005) : nom de l'ONU dans toutes les langues, nom usuel par langue, ou les deux (« الخليج العربي (الفارسي) »).
- **Décision (utilisateur, 2026-12-13) :** nom usuel par langue, soit « الخليج العربي » en arabe, « Golfe Persique » en français et « Persian Gulf » en anglais. Déjà en place, aucun changement.
- **Statut :** tranché

### AV-3-011 — Batailles et capitales du panneau de dynastie

- **Entité :** toutes les dynasties (`public/atlas/musulman/panel.<langue>.json`)
- **Constat :** les batailles viennent des relations « participant » (P710) de Wikidata ; le panneau en liste 8, choisies par notoriété approximative (nombre de langues où la bataille a un nom, puis noms alternatifs), et indique le nombre des autres (40 pour les Almoravides). Ce critère n'est pas historique : une bataille décisive peu documentée sur Wikidata peut manquer. Les capitales viennent de P36 avec leurs dates quand Wikidata les donne (Azougui sans date pour les Almoravides). Une bataille sans coordonnées est placée à son lieu (P276).
- **Ce qui trancherait :** une liste choisie à la main pour les dynasties témoins (batailles décisives selon Bosworth ou Kennedy), prioritaire sur le critère automatique.
- **Action :** relecture des dynasties témoins ; prévoir `data/curated/key-battles.csv` si des manques sont relevés.
- **Statut :** à vérifier

### AV-3-012 — Illustrations des dynasties

- **Entité :** 74 dynasties (`panel.<langue>.json`, champ `image`) ; choix à la main dans `data/curated/polity-images.csv` (17 dynasties témoins)
- **Constat :** les illustrations automatiques viennent de Wikidata (P18) ou de l'image de tête de Wikipédia, après tri (cartes, drapeaux, blasons, catégories « Maps… », et tout fichier ou catégorie qui nomme le Prophète, décision 0005). Le tri laisse passer des images discutables : photos contemporaines pour des sultanats anciens (sultan actuel de Perak, Andi Maddusila pour Gowa), vues modernes pour les États contemporains (gratte-ciel de Doha), cartes au nom peu explicite (« Uyunids.jpg », cartes aux noms arabes pour Bani Khalid et le troisième État saoudien). Les catégories Commons ne sont pas toujours renseignées.
- **Ce qui trancherait :** relecture de la liste des 74 ; pour chaque image discutable, une œuvre ou un monument d'époque dans `polity-images.csv`, ou rien (bandeau orné).
- **Action :** relecture ; compléter `polity-images.csv` pour les dynasties sans illustration les plus consultées.
- **Statut :** à vérifier

### AV-3-020 — Années de construction des monuments

- **Entité :** `data/curated/monuments.csv` (74 monuments)
- **Constat :** Wikidata date plusieurs monuments au siècle près, ou à une reconstruction plutôt qu'à la fondation. L'année affichée a été saisie à la main pour 14 d'entre eux : al-Haram 610, Grande mosquée d'Alep 715, Madinat al-Zahra 936, Ukhaidir 775, mosquée du Vendredi d'Ispahan 771, Aljafería 1065, Qutb Minar 1199, sanctuaire de l'imam Reza 818, Mustansiriya 1227, Soltaniyeh 1302, Bou Inania 1350, Grande mosquée de Xi'an 1384, mausolée de Yasavi 1389, Sainte-Sophie (mosquée) 1453. al-Haram à 610 marque le début de la période, pas une construction.
- **Ce qui trancherait :** une date de fondation sourcée (Encyclopaedia of Islam, Creswell, Blair et Bloom) pour chacun.
- **Action :** relecture des 14 dates ; ajouter la source dans la colonne `note`.
- **Statut :** à vérifier

### AV-3-021 — Routes commerciales : tracés, dates et sources

- **Entité :** `data/curated/trade-routes.yaml` (8 routes)
- **Constat :** tracés indicatifs (étapes principales), dates arrondies : route de la soie 650-1500, Sijilmassa-Ghana 750-1100, Sijilmassa-Tombouctou 1100-1600, Tripoli-Kanem 800-1900, océan Indien 750-1500, mer Rouge 1060-1500, côte swahilie 900-1500, Volga 900-1240. Sources citées : Abu-Lughod, Chaudhuri, Levtzion et Hopkins, Bovill, Frankopan, Horton et Middleton, Ibn Fadlan, Ibn Battuta ; aucune page n'est donnée.
- **Ce qui trancherait :** pour chaque route, le passage précis (chapitre, pages) qui fonde les dates et les étapes.
- **Action :** relecture ; compléter les emplacements dans `trade-routes.yaml`.
- **Statut :** à vérifier

### AV-3-022 — Bataille de Tondibi : position approchée

- **Entité :** Q589285 (bataille de Tondibi, 1591), `data/curated/events.csv`
- **Constat :** Wikidata ne donne ni position ni belligérant. Position saisie au nord de Gao (-0,17 ; 16,55), d'après la localisation habituelle du site sur le Niger.
- **Ce qui trancherait :** une localisation sourcée (Hunwick, _Timbuktu and the Songhay Empire_).
- **Action :** vérifier la position.
- **Statut :** à vérifier

### AV-3-023 — Belligérants incomplets des batailles ajoutées à la main

- **Entité :** les 13 batailles de `data/curated/events.csv`
- **Constat :** ces batailles n'ont pas de belligérant sur Wikidata. Seules les dynasties de l'atlas sont donc nommées dans l'infobulle : « Califat fatimide » pour le siège de Jérusalem en 1099, sans les croisés ; Rashidun seuls au Yarmouk, sans l'Empire byzantin. Badr, Uhud et la bataille du Fossé ne sont pas sur la carte : avant 632, aucune dynastie de l'atlas n'y prend part sur Wikidata.
- **Ce qui trancherait :** une colonne des autres belligérants (identifiants Wikidata) dans `events.csv`, avec les noms lus sur Wikidata ; une décision sur les batailles de l'époque du Prophète (décision 0005 : aucune représentation figurative, mais un marqueur de bataille n'en est pas une).
- **Action :** ajouter les autres belligérants ; décider pour Badr, Uhud et le Fossé.
- **Statut :** à vérifier

### AV-3-024 — Maghraouas et Banou Ifren : repères par siège

- **Entité :** Maghraouas (Q1642579, `maghraouas`) et Banou Ifren (Q672740, `banou-ifren`), `data/curated/polity-points.csv`
- **Constat :** en 1042, le nord du Maroc et l'ouest de l'Algérie apparaissaient vides : Cliopatria et historical-basemaps n'y tracent aucune forme, et aucune carte libre et sourcée n'a été trouvée. Ce sont des émirats zénètes musulmans. Pas de frontière inventée : quatre repères, un par siège attesté, avec leurs dates et leur source.
  - Maghraouas à Fès, 987-1069. La fin, à l'arrivée des Almoravides, vient de l'Encyclopédie berbère (A. Khelifa, « Maghraoua - Maghrâwa », vol. 30, 2010). Le début (installation de Ziri ibn Atiyya, 987-988) vient de Wikipédia. Fès est perdue de 998 à 1001 et vers 1033-1038 (Banou Ifren) : la carte ne le montre pas.
  - Maghraouas à Sijilmassa, 976-1056 (Encyclopédie berbère). Le repère des Midrarides finit en 977 : les deux se recouvrent un an.
  - Banou Ifren à Salé, 1029-1066. L'Encyclopédie berbère (C. Agabi, « Ifren (Beni) », vol. 24, 2001) place la capitale d'Abou l-Kamal à Salé, sans date. 1029 (prise de la Tamesna) vient de Wikipédia, 1066 de Wikidata (P576).
  - Banou Ifren au Tadla, 955-1066. Le Tadla est pris par les Banou Ifren de Hammama après 954-955 (Encyclopédie berbère). La fin vient de Wikidata.
- **Écartés :**
  - Tlemcen : les deux articles se contredisent. Pour l'un, les derniers Banou Ifren y sont massacrés par Youssef ben Tachfine ; pour l'autre, ce sont les Banou Yala, Maghraoua, exterminés en 1080.
  - Aghmat (Maghraouas) : aucune date de début.
- **Ce qui trancherait :** T. Lewicki, « Maghrāwa », et C. Yver, « Ifren », dans l'_Encyclopaedia of Islam_ ; Ibn Khaldoun, _Histoire des Berbères_ (trad. de Slane, t. III) ; al-Bakri, _Description de l'Afrique septentrionale_.
- **Action :** vérifier les débuts de Fès et Salé et la fin des Banou Ifren ; trancher Tlemcen ; ajouter Aghmat si une date est trouvée.
- **Statut :** à vérifier

### AV-3-025 — Zones reconstituées du Maghreb : rayons et royaume sufrite de Tlemcen

- **Entité :** zones de `public/atlas/musulman/zones.json` (décision 0006), rayons de `data/curated/polity-points.csv` (colonne `radius_km`)
- **Constat :** l'étendue des États sans forme est calculée autour de leurs sièges. Les rayons ont été choisis d'après l'étendue décrite par les sources : 200 km autour de Fès et 160 km autour de Sijilmassa, pour couvrir l'axe Fès-Sijilmassa des Maghraouas ; 110 km autour de Salé et 130 km autour du Tadla (Banou Ifren) ; 150 km pour Tlemcen et les Midrarides ; 120 km pour l'Aurès. Les limites entre dynasties tombent à mi-chemin des sièges, ce qui est un choix de calcul et non un fait historique.
  - Royaume sufrite de Tlemcen (Q3446273), ajouté : les dates 742-789 viennent de Wikidata, la capitale Tlemcen de Wikidata (P36). L'Encyclopédie berbère (« Ifren (Beni) ») cite Tlemcen comme capitale d'un royaume kharijite (Abou Qurra, 765).
- **Ce qui trancherait :** les descriptions de territoire d'Ibn Khaldoun et d'al-Bakri (tribus soumises, villes tributaires) pour ajuster chaque rayon ; une carte savante, comme l'_Historical Atlas of Islam_ de Kennedy, pour comparer.
- **Action :** relire les rayons ; ajouter les sièges secondaires attestés (Aghmat, Oujda, Taza…) avec leurs dates.
- **Statut :** à vérifier

### AV-3-026 — États vassaux et protectorats du Maghreb et d'Égypte

- **Entité :** `data/curated/dependencies.csv` (plan `2026-12-12-atlas-vassaux`, lot 1)
- **Constat :** Cliopatria fond les protectorats dans l'empire colonial : le Maroc de 1912 à 1955 apparaissait comme « Troisième République française », la Tunisie de 1885 à 1955 comme « Afrique française », l'Égypte de 1885 à 1921 comme « Empire britannique ». Ils sont désormais dans leur couleur, avec la mention entre parenthèses jusqu'à l'indépendance :
  - **Maroc (Alaouites), 1912-1955 :** la zone française « (protectorat français) » reprend la forme de l'empire chérifien de 1911 sans les formes espagnoles de Cliopatria ; la zone espagnole, « (protectorat espagnol) », est son intersection avec elles. Les parties de moins de 500 km² sont écartées, dont Tanger (zone internationale, 1923-1956), laissée sans couleur. Ifni et le sud de Tarfaya ne sont qu'à peu près tracés.
  - **Tunisie (beys husseinites) :** « vassal des Ottomans » de 1705 à 1880, puis « protectorat français » de 1881 à 1955 (forme du beylicat de 1884). La date de fin du beylicat passe à 1957 (proclamation de la République) ; Wikidata retient 1881, valeur gardée comme variante.
  - **Égypte (dynastie de Méhémet Ali) :** « vassal des Ottomans » de 1805 à 1913, avec une note sur l'occupation britannique à partir de 1882 ; « protectorat britannique » de 1914 à 1921. De 1885 à 1921, la forme est celle du royaume d'Égypte de 1922 : le Soudan, perdu face aux mahdistes en 1885 puis condominium anglo-égyptien, n'est pas compté. Le khédivat de Cliopatria (Q127861, 1866-1884) est rattaché à la dynastie par `geo-mapping.csv`.
  - **Régence d'Alger (jusqu'en 1830) et Karamanli de Tripoli (1711-1835) :** « vassal des Ottomans ».
  - **Hors du périmètre**, faute d'État local (choix de l'utilisateur) : l'Algérie française (1830-1962) et la Libye italienne (1911-1951) restent dans l'empire colonial.
- **Sources :** Abun-Nasr, _A History of the Maghrib in the Islamic Period_ (Maghreb) ; Hourani, _Histoire des peuples arabes_ (Égypte) ; Bosworth, _The New Islamic Dynasties_ (Karamanli, Husseinites).
- **Ce qui trancherait :** pour la zone espagnole, la carte des traités franco-espagnols (1904, 1912) ; pour la suzeraineté ottomane sur Alger et Tunis au XVIIIe siècle, la frontière entre vassalité et suzeraineté nominale.
- **Action :** relire les dates (Fès, 30 mars 1912 ; Bardo, 12 mai 1881 ; protectorat égyptien, 18 décembre 1914 - 28 février 1922 ; indépendances du Maroc, 2 mars et 7 avril 1956, et de la Tunisie, 20 mars 1956) ; dire si Alger et Tunis au XVIIIe siècle relèvent de « vassal » ou de « suzeraineté nominale ».
- **Statut :** à vérifier

### AV-3-027 — Saadiens sur le Niger et pachalik de Tombouctou

- **Entité :** `data/curated/derived-shapes.csv`, pachalik de Tombouctou (Q3360048, `pachalik-de-tombouctou`), `dependencies.csv` et `polity-points.csv`
- **Constat :** Cliopatria ne donne la boucle du Niger aux Saadiens que de 1595 à 1599, et laisse l'Empire songhaï entier jusqu'en 1594. Or, après la bataille de Tondibi (mars 1591), Jawdar Pacha prend Gao et Tombouctou, et des pachas nommés par Marrakech gouvernent jusque vers 1618. Corrections :
  - **Songhaï, 1591-1594 :** réduit à sa forme Cliopatria de 1595, le Dendi. Cette forme est très petite et devrait être vérifiée.
  - **Saadiens, 1591-1594 et 1600-1617 :** le Niger saadien est repris de la forme de 1595, moins celle de 1600. Il couvre aussi le Sahara jusqu'à Teghazza, tel que Cliopatria le trace.
  - **Pachalik de Tombouctou, 1618-1736 :** même étendue. Il est sous « suzeraineté nominale du Maroc » jusqu'en 1659, à la fin des Saadiens : prière et monnaie au nom du sultan. Il est indépendant ensuite. L'étendue est sans doute trop large après le milieu du XVIIe siècle.
  - **1737-1833 :** les pachas sont réduits à Tombouctou sous la domination touarègue, après la bataille de Toya. Un repère est placé à Tombouctou, avec une zone reconstituée de 100 km (décision 0006), jusqu'à la prise de la ville par la Dina du Macina.
- **Sources :** Hunwick, _Timbuktu and the Songhay Empire_ ; Abun-Nasr, _A History of the Maghrib in the Islamic Period_.
- **Ce qui trancherait :** al-Saʿdi, _Tarikh al-Sudan_, et le _Tarikh al-Fattash_ (chroniques de Tombouctou), sur la date à partir de laquelle Marrakech ne nomme plus les pachas, et sur la reconnaissance des sultans alaouites par les Arma (Moulay Ismaïl).
- **Action :** vérifier 1618 et 1659 ; dire si la reconnaissance nominale des Alaouites doit apparaître après 1659 ; borner l'étendue du pachalik au fleuve.
- **Statut :** à vérifier

### AV-3-028 — Personnages : sélection automatique et rattachement aux dynasties

- **Entité :** `scripts/etl/figures.ts`, `scripts/etl/map/figures.ts`, `data/curated/figures.csv` (plan `2026-12-13-atlas-personnages`)
- **Constat :** 1 102 personnes trouvées sur Wikidata (religion musulmane, 30 éditions de Wikipédia ou plus, nées entre 560 et 1960), plus les ajouts et corrections de `figures.csv`. 882 personnages et 195 souverains connus ; 850 sont situés et affichés. Points à relire :
  - **Seuil de 30 éditions :** il laisse de côté des figures régionales importantes. Fatima al-Fihriya, Maïmonide, Judar Pacha et Moha ou Hammou ont été ajoutés à la main ; d'autres manquent sûrement (savants maghrébins, saints, femmes).
  - **Lieu principal :** le lieu d'activité de Wikidata, sinon le lieu de mort. Beaucoup de contemporains sont morts en exil ou à l'étranger (Arafat à Paris, Mohamed Ali aux États-Unis) et ne sont donc pas affichés. Certains lieux d'activité sont discutables : Ibn Khaldoun est au Caire (Mamelouks) et non à Tunis ou Fès.
  - **Dynastie liée :** celle du territoire au milieu de la vie. Ibn Rushd est ainsi rattaché aux Almohades à Marrakech, Avicenne aux Bouyides à Hamadan.
  - **Le Prophète (tranché par l'utilisateur) :** il est affiché à Médine, sans dynastie, puisqu'aucun territoire de l'atlas n'existe avant 633. Son rôle est « prophète, fondateur de l'islam ». Aucune figuration (décision 0005 ; l'icône est un livre ouvert).
  - **Noms (demande de l'utilisateur) :** le nom arabe vient d'abord, le nom latin entre parenthèses : « Ibn Rushd (Averroès) ». La même règle pourrait s'appliquer à Avicenne (Ibn Sina) et Rhazès (al-Razi).
  - **Souverains connus :** ils sont aussi sur le calque (195, dont Saladin et Abdelkrim), mais pas dans la section « Personnages » de leur propre fiche, qui a déjà sa frise des souverains. Saladin est rattaché aux Zengides (Damas, au milieu de sa vie) et non aux Ayyoubides : la règle du milieu de vie est à revoir pour les fondateurs.
  - **Abdelkrim el-Khattabi :** il est placé à Ajdir et rattaché à la république du Rif, et non au Caire, où il est mort en exil.
  - **Rôles :** ce sont les deux premières occupations de Wikidata. Elles sont parfois anachroniques (« anthropologue » pour Ibn Khaldoun). 16 personnes n'en ont aucune.
- **Sources :** Wikidata (CC0) et Wikipédia (CC BY-SA). Pour les ajouts : _Encyclopaedia of Islam_ (2e éd.), Hunwick, Abun-Nasr.
- **Ce qui trancherait :** une liste de référence par région, par exemple les index de Bosworth ou de l'_Encyclopaedia of Islam_ ; pour le Maroc, la vidéo « The Entire History of Morocco » signalée par l'utilisateur.
- **Action :** proposer des ajouts à `figures.csv` (identifiant Wikidata, source, note) ; signaler un lieu ou une dynastie faux ; décider pour le Prophète.
- **Statut :** à vérifier

### AV-3-029 — Émirat d'Iligh et zaouïa de Dila

- **Entité :** `polities.csv`, `polity-points.csv`, `overrides.yaml` (dates et noms) : émirat d'Iligh (Q3516517, région du Tazeroualt faute d'entité pour l'émirat) et zaouïa de Dila (Q1225399)
- **Constat :** à partir de 1609, Cliopatria réduit le Maroc saadien au nord du 28e parallèle : guerre civile après la mort d'al-Mansour (1603). Le sud passe à des pouvoirs locaux. Ils sont ajoutés en repères, avec une zone reconstituée (décision 0006), à la demande de l'utilisateur :
  - **Iligh, 1614-1670 :** Abou Hassoun as-Semlali, maître du Souss depuis Iligh (Tazeroualt), jusqu'à la prise d'Iligh par Moulay Rachid. Rayon de 200 km. Position : sanctuaire de Sidi Ahmed ou Moussa.
  - **Dila, 1637-1668 :** les Dilaïtes du Moyen Atlas, maîtres de Fès en 1641, jusqu'à la destruction de la zaouïa par Moulay Rachid. Rayon de 150 km. Position approximative au sud-ouest de Khénifra ; les coordonnées de Wikidata (près de Mohammedia) semblent fausses.
  - Le repère porte désormais le nom corrigé de la dynastie (« Émirat d'Iligh (Tazeroualt) », « Zaouïa de Dila (Dilaïtes) »), comme la légende et l'infobulle ; le siège n'est plus répété sous Dila.
- **Sources :** Abun-Nasr, _A History of the Maghrib in the Islamic Period_.
- **Ce qui trancherait :** al-Ifrani, _Nuzhat al-hadi_ ; al-Nasiri, _Kitab al-Istiqsa_ ; l'article « Dilāʾ » de l'_Encyclopaedia of Islam_.
- **Action :** vérifier les dates de début (1614 et 1637), la position de Dila, et l'étendue réelle (Iligh tenait aussi le Draa et le Tafilalet par moments).
- **Statut :** à vérifier

### AV-3-030 — Noms français des batailles déduits de l'anglais

- **Entité :** `scripts/etl/map/names.ts` (appliqué par `etl:export-map`)
- **Constat :** Wikidata ne nomme que 1 006 des 1 948 batailles en français ; les autres s'affichaient en anglais (« Action of 2 July 1518 »). 948 noms sont désormais déduits par des règles fixes, sans LLM : « Battle of X » → « Bataille de X », « Siege of » → « Siège de », « Action of 2 July 1518 » → « Combat du 2 juillet 1518 », « Capture of » → « Prise de »… Le nom de lieu reste celui de Wikidata, souvent en anglais (« Bataille d'Oxus River »). Les noms sans date (« Action of 1440 ») restent en anglais. La page arabe garde le repli sur l'anglais.
- **Ce qui trancherait :** les libellés français à ajouter sur Wikidata même (contribution communautaire).
- **Action :** relever les noms faux ou maladroits ; les corriger de préférence sur Wikidata.
- **Statut :** à vérifier

### AV-3-031 — Personnages célèbres (modèle Lumni)

- **Entité :** `data/curated/famous-figures.csv` (175 personnages, domaine et nom), `data/curated/world-contemporaries.csv` (42 repères mondiaux), `public/atlas/musulman/famous.<langue>.json`
- **Constat :** à la demande de l'utilisateur, la page Lumni « Personnages célèbres » sert de modèle (et non de texte : son contenu est protégé). Les 13 personnages de Lumni sont repris, puis complétés jusqu'à 175, choisis par domaine et par région :
  - **domaines :** sciences, médecine, philosophie, lettres, histoire, géographie et voyages, mystique, droit et théologie, arts et architecture, souverains et politique, résistance. Les femmes ne forment pas un domaine à part : elles sont classées dans le leur (Mariam al-Asturlabi en sciences, Wallada en lettres, Rabia al-Adawiyya en mystique, Shajar al-Durr et Razia en politique, Lalla Fatma N'Soumer et Cut Nyak Dhien en résistance, Fatima al-Fihriya en arts et architecture, comme fondatrice) ;
  - **identifiants :** résolus par l'API de Wikipédia (titre anglais vers Wikidata), puis vérifiés un par un : être humain, dates, lieu. Aucun n'a été deviné ;
  - **noms :** le nom arabe d'abord, le nom latin entre parenthèses quand l'Occident l'a connu ainsi : Ibn Sina (Avicenne), Ibn al-Haytham (Alhazen), Abu Bakr al-Razi (Rhazès), al-Zahrawi (Albucasis), al-Ghazali (Algazel)… ; libellés français peu usuels de Wikidata remplacés (« Abu Al-Qasim » → « al-Zahrawi (Albucasis) ») ;
  - **lieux imposés :** Aurangzeb à Delhi et Babur à Agra (Wikidata donne l'Empire moghol, sans position), Mansa Moussa à Tombouctou (Wikidata donne l'Empire du Mali) ;
  - **écarté :** Mohamed El Mokrani, sans entité Wikidata trouvée ;
  - **Companions :** aucun Compagnon du Prophète n'est ajouté à cette liste (choix éditorial sensible, à trancher).
- **Fiche :** biographie = introduction Wikipédia (3 paragraphes au plus, repli sur une autre langue signalé) ; œuvres majeures = Wikidata P800 (4 au plus) ; « contemporain de » = le repère mondial dont la vie recouvre le plus la sienne (au moins 10 ans), sans texte rédigé.
- **Repères mondiaux :** 42 figures européennes et américaines, de Dagobert Ier à Charles de Gaulle, noms et dates tirés de Wikidata. Naissance du Cid (vers 1043) ajoutée à la main.
- **Sources :** _Encyclopaedia of Islam_ (2e éd.) pour le choix ; Wikidata et Wikipédia pour les données.
- **Ce qui trancherait :** les index de l'_Encyclopaedia of Islam_ et de Bosworth ; l'avis de l'utilisateur sur la liste.
- **Action :** ajouter ou retirer des noms (une ligne dans `famous-figures.csv`) ; corriger un domaine ou un nom ; proposer d'autres repères mondiaux (Asie, Afrique).
- **Statut :** à vérifier

### AV-3-032 — Maroc : rois depuis 1957, El Herri, Anoual, Agadir

- **Entité :** `ruler-positions.csv` (fonction « roi du Maroc », Q14566719, pour `maroc`), `events.csv` (Q5432140, Q2887939, Q1138460)
- **Constat :** corrections tirées de la vidéo « The Entire History of Morocco » signalée par l'utilisateur :
  - **rois :** le royaume du Maroc n'avait que Mohammed VI (chef de l'État, P35). Avec la fonction « roi du Maroc » : Mohammed V (1957-1961), Hassan II (1961-1999), Mohammed VI (depuis 1999). De 1956 à 1957, Mohammed V portait encore le titre de sultan : la fiche ne le montre qu'à partir de 1957 ;
  - **prise d'Agadir (1541) :** Santa Cruz do Cabo de Gué enlevée aux Portugais, rattachée aux Saadiens (aucun belligérant sur Wikidata) ;
  - **El Herri (13 novembre 1914) :** victoire des Zayanes de Moha ou Hammou sur la colonne française près de Khénifra. Rattachée au sultanat alaouite (sous protectorat), faute d'entité pour la confédération zayane ;
  - **Anoual (juillet 1921) :** victoire d'Abdelkrim, rattachée à la république du Rif (Wikidata cite les « Rifains », pas la république) ;
  - **noms :** ceux de Wikidata (« Chute d'Agadir », « Bataille d'el-Hri »).
- **Carte :** la république du Rif était dessinée sous la zone espagnole du protectorat, donc invisible et inaccessible au clic. Les formes les plus petites sont maintenant dessinées et choisies au-dessus.
- **Sources :** Abun-Nasr, _A History of the Maghrib in the Islamic Period_ ; Wikidata.
- **Ce qui trancherait :** Daniel Rivet, _Lyautey et l'institution du protectorat français au Maroc_ (El Herri) ; C. R. Pennell, _A Country with a Government and a Flag_ (Anoual).
- **Action :** vérifier le rattachement d'El Herri, et les noms français des trois batailles.
- **Statut :** à vérifier

### AV-3-033 — États dépendants, lot 2 (Proche-Orient et Golfe)

- **Entité :** `dependencies.csv` (7 lignes) ; messages `map.dependency.mandat.*`
- **Constat :** même mécanisme que le lot 1 (AV-3-026) : l'État garde sa couleur, avec la mention jusqu'à son indépendance.
  - **Koweït :** protectorat britannique de l'accord du 23 janvier 1899 à 1960 (indépendance le 19 juin 1961) ; forme de 1900 reprise pour 1899.
  - **Bahreïn :** protectorat britannique de 1861 (traité perpétuel) à 1970 (indépendance le 15 août 1971). Le début est discutable : 1861, ou les accords exclusifs de 1880 et 1892.
  - **États de la Trêve :** protectorat britannique de l'accord exclusif de 1892 à 1970 (Émirats arabes unis le 2 décembre 1971).
  - **Qatar :** vassal des Ottomans de 1871 à 1915 (garnison de Doha), forme de 1913 reprise pour 1905-1912 ; protectorat britannique du traité de 1916 à 1970.
  - **Défaut relevé (antérieur) :** les formes Cliopatria rattachées au Qatar de 1820 à 1904 couvrent la côte de la Trêve (Ras el-Khaïmah, Musandam, vers 56° E) et non la péninsule de Qatar ; la mention « vassal des Ottomans » s’y affiche donc au mauvais endroit entre 1871 et 1904. À corriger dans `geo-mapping.csv` (forme des Qawasim, sans doute).
  - **Irak :** mandat britannique de 1921 (couronnement de Fayçal Ier ; début de la dynastie dans l'atlas) à 1931 ; forme du royaume de 1932.
  - **Syrie :** mandat français de 1930 (constitution de la République syrienne, début de l'entrée dans l'atlas) à 1945 ; forme de 1946.
- **Non traités :** le Liban et la Transjordanie (leurs entrées commencent à l'indépendance, en 1943 et 1946), le chérifat de La Mecque, Aden et Mascate et Oman (protectorat de fait, sans traité de protectorat). L'État de Syrie de 1920 à 1929 n'a pas d'entrée.
- **Sources :** Hourani, _A History of the Arab Peoples_.
- **Ce qui trancherait :** Rosemarie Said Zahlan, _The Making of the Modern Gulf States_ ; Peter Sluglett, _Britain in Iraq_ ; Philip Khoury, _Syria and the French Mandate_.
- **Action :** vérifier les bornes (Bahreïn surtout) ; dire s'il faut ajouter des entrées pour le Grand Liban, la Transjordanie et l'État de Syrie.
- **Statut :** à vérifier

### AV-3-034 — États dépendants, lot 3 (Asie centrale, Inde, océan Indien)

- **Entité :** `dependencies.csv` (8 lignes) ; messages `map.dependency.protectorat.russie`, `protectorat.italie`, `vassal.russie`, `vassal.royaumeUni`
- **Constat :** même mécanisme que AV-3-026 et AV-3-033.
  - **Émirat de Boukhara :** protectorat russe de 1868 (traité après la prise de Samarcande) à 1919 (révolution de 1920). Cliopatria fond l'émirat dans l'Empire russe de 1868 à 1917 : la forme de 1918 est reprise pour ces années.
  - **Khanat de Khiva :** protectorat russe du traité de Gandomian (1873) à 1919 ; forme de 1918 reprise.
  - **Khanat de Kokand :** vassal de la Russie de 1868 à 1875, annexé en 1876.
  - **Principauté d'Hyderabad :** suzeraineté britannique de l'alliance subsidiaire (1798, mention à partir de 1799) à 1946. Cliopatria fond l'État dans l'Inde britannique : la forme de 1947 est reprise, ce qui reste approximatif (frontières de 1947, pas celles de 1800, avant la cession des Circars et du Bérar).
  - **Émirat d'Afghanistan :** « protectorat britannique » du traité de Gandamak (1879) à 1918 (indépendance au traité de Rawalpindi, 1919). Le terme est discuté : les Britanniques ne contrôlaient que la politique étrangère.
  - **Sultanat de Zanzibar :** protectorat britannique de 1890 à l'indépendance (10 décembre 1963) ; forme de 1889.
  - **Sultanat de Johor :** protectorat britannique de 1914 (conseiller général) à 1945 ; forme de 1884.
  - **Sultanat Majeerteen :** protectorat italien de 1889 à 1926 ; forme de 1889.
- **Non traités :** Bhopal, Rampur, Junagadh et les autres États princiers (pas d'entrée dans l'atlas) ; les autres sultanats malais et les sultanats indonésiens sous tutelle néerlandaise (pas d'entrée, ou entrée sans forme).
- **Sources :** Bosworth, _The New Islamic Dynasties_.
- **Ce qui trancherait :** Seymour Becker, _Russia's Protectorates in Central Asia_ ; Barbara Ramusack, _The Indian Princes and their States_ ; Abdul Sheriff, _Slaves, Spices and Ivory in Zanzibar_.
- **Action :** vérifier les bornes ; dire si « protectorat » convient pour l'Afghanistan et s'il faut garder la forme de 1947 pour Hyderabad.
- **Statut :** à vérifier

### AV-3-035 — États dépendants, lot 4 (vassalités anciennes)

- **Entité :** `dependencies.csv` (6 lignes) ; suzerains `abbassides` et `moghols` ajoutés à `OVERLORDS` ; messages `map.dependency.nominal.abbassides` et `nominal.moghols`
- **Constat :**
  - **Khanat de Crimée :** vassal des Ottomans de 1478 (Mengli Giray) à 1773 ; indépendance au traité de Küçük Kaynarca (1774), annexion russe en 1783.
  - **Aghlabides (800-909), Toulounides (868-905), Samanides (819-999) :** émirs héréditaires qui reconnaissent le calife abbasside (khutba, monnaie). « Suzeraineté nominale » et non « vassal » : le calife n'a ni armée ni impôt chez eux. Les Toulounides ont parfois refusé cette reconnaissance (rupture avec al-Muwaffaq, 882-883).
  - **Nawabs du Bengale (1717-1757) et d'Awadh (1732-1818) :** gouverneurs devenus héréditaires, sous la suzeraineté nominale de l'empereur moghol ; fin à Plassey (1757) pour le Bengale, au titre royal de Ghazi al-Din Haydar (1819) pour Awadh. Après 1765 (Bengale) et 1801 (Awadh), la tutelle réelle est britannique : non indiquée.
- **Non traités :**
  - Zirides, vassaux des Fatimides de 972 à 1048 : pas de forme avant 1056 ;
  - Valachie et Moldavie : hors de l'atlas ;
  - Tahirides du Khorasan : pas d'entrée ;
  - Hamdanides et Ghaznévides : reconnaissance abbasside à vérifier avant de l'ajouter.
- **Sources :** Bosworth, _The New Islamic Dynasties_.
- **Ce qui trancherait :** Hugh Kennedy, _The Prophet and the Age of the Caliphates_ ; Alan Fisher, _The Crimean Tatars_ ; Richard Barnett, _North India between Empires_.
- **Action :** vérifier les bornes ; dire si la tutelle britannique des nawabs doit être ajoutée.
- **Statut :** à vérifier

### AV-3-036 — Égypte, Syrie et Yémen de 1169 à 1176 : Fatimides, Saladin et Ayyoubides

- **Entité :** fatimides, zengides, ayyoubides, mahdides, zurayides
- **Constat :** Cliopatria n'a qu'une forme pour 1169-1176 : l'Égypte y est zengide dès 1169, le califat fatimide est prolongé au Hedjaz jusqu'en 1176, les Ayyoubides n'apparaissent qu'en 1177 et les Mahdides et Zurayides restent au Yémen jusqu'en 1176. En 1175, la carte montrait donc l'Égypte « zengide » et aucun Ayyoubide. Corrigé par `derived-shapes.csv` (Bosworth) :
  - 1169-1171 : Égypte fatimide (forme de 1168), Saladin vizir ; Zengides réduits à la Syrie et à la Djézireh ;
  - 1172-1173 : Égypte ayyoubide (même forme), Saladin gouvernant au nom de Nur ad-Din ;
  - 1174-1176 : forme ayyoubide de 1177 (Égypte, Damas, Yémen conquis par Turan-Shah, Hedjaz) ; Zengides réduits à Alep, Mossoul et la Djézireh ; Fatimides, Mahdides et Zurayides retirés.
- **Ce qui trancherait :** la suzeraineté de Nur ad-Din sur l'Égypte en 1172-1173 (vassalité ou simple prière en son nom) et le statut du Hedjaz (chérifs de La Mecque, prière pour les Abbassides) : à préciser avec Humphreys ou l'_Encyclopaedia of Islam_.
- **Action :** formes dérivées ; une ligne sans forme retire désormais une dynastie prolongée à tort.

### AV-3-037 — Maghreb de 740 à 800 : révolte berbère, Fihrides, sufrites et ibadites

- **Entité :** omeyyades, fihrides, berghouata, idrissides, abbassides ; ajoutés : warfajuma, imamat-d-abu-l-khattab
- **Constat (signalé par l'utilisateur) :** Cliopatria laisse le Maroc omeyyade jusqu'en 749, puis l'Afrique du Nord se vide d'un coup jusqu'aux Abbassides (Ifriqiya vide de 757 à 762, ouest du Maghreb sans nom jusqu'aux Idrissides). Les pouvoirs musulmans, arabes et berbères, de cette période manquaient. Corrigé (Abun-Nasr, _Encyclopédie berbère_) :
  - **Omeyyades** : Maroc et Maghreb central retirés dès 742 (révolte berbère, bataille des Nobles en 740, Bagdoura en 741), Ifriqiya retirée dès 745. Découpe approchée par les formes idrisside, berghouata, de Nekor et rostémide, plus trois rectangles (Maroc, Algérie jusqu'à 7,5° E, Sahara au sud de 30,5° N) faute de forme sourcée pour la perte du Maghreb occidental ;
  - **Fihrides** : Ifriqiya dès 745 (Abd al-Rahman ibn Habib), au lieu de 750 ;
  - **Berghouata** : forme de 793 dès 744 (Salih ibn Tarif) ;
  - **Warfajuma** (sufrites) : Kairouan en 757-758, repère et zone approximative ;
  - **imamat ibadite d'Abu al-Khattab** : forme Cliopatria « Kharijites » (Tripolitanie et Ifriqiya) de 757 à 761, qui était dessinée en gris, hors de l'atlas, sous le nom « kharidjisme » ; sa partie de 751-754 en Tripolitanie est rendue aux Fihrides ;
  - **Abbassides** : Ifriqiya dès 761 (Ibn al-Ash'ath), au lieu de 763 ;
  - **Idrissides** : forme de 793 dès 789, sans doute trop large ;
  - déjà présents : émirat de Nekor (depuis 710), royaume sufrite de Tlemcen des Banou Ifren (742-789, AV-3-025), Midrarides de Sijilmassa (757), Rostémides de Tahert (778).
- **Ce qui trancherait :** le début des Rostémides (Abd al-Rahman ibn Rustam imam en 776-778), et les étendues : aucune n'est connue précisément (repères à rayon fixe, décision 0006). La révolte de 739-743 elle-même (Maysara al-Matghari, Khalid ibn Hamid az-Zanati) n'a pas d'État ni de repère : l'ouest du Maghreb reste gris en 742-743.
- **Action :** formes dérivées et repères nommés ; identifiants Wikidata de la tribu ou de l'imam faute d'entité pour l'État, noms corrigés dans `overrides.yaml`, désormais repris aussi par les zones reconstituées (qui montraient le libellé Wikidata).
- **Statut :** à vérifier

### AV-3-038 — États musulmans dessinés en gris « hors de l'atlas »

- **Entité :** ajoutés : ziyadides, nabhanides, usfurides, jarwanides, jabrides, yarubides, imamat-d-oman, nawabs-du-carnatic, talpurs, moghulistan, khanat-de-tourfan, khanat-de-yarkand, horde-nogai, khanats-du-caucase, sultanat-de-riau-lingga, pahang, sultanat-de-bulungan, republique-democratique-d-azerbaidjan ; formes rattachées : sultanat-du-bengale, ottomans, sultanat-d-oman, empire-durrani, horde-d-or
- **Constat (relevé par l'audit des vides et la question de l'utilisateur sur l'Arabie en 1175) :** plusieurs États musulmans de Cliopatria n'étaient pas dans `polities.csv`. Ils étaient donc dessinés en gris comme voisins non musulmans (par exemple, à Qatif, les Usfurides, Jarwanides et Jabrides apparaissaient « hors de l'atlas »).
- **Ajoutés avec leur forme Cliopatria :**
  - Arabie et Golfe : Ziyadides (Zabid, 819-1018), Nabhanides (Oman), Usfurides, Jarwanides et Jabrides (al-Hasa et Bahreïn), Ya'ariba (Oman, dès 1624), imamat d'Oman (1913-1920) ;
  - Inde : nawabs du Carnatic (Arcot), Talpurs du Sind (jusqu'en 1843) ;
  - Asie centrale et steppes : Moghulistan, khanats de Tourfan et de Yarkand, Horde nogaï ;
  - Caucase : khanats du Caucase (1747-1828), République démocratique d'Azerbaïdjan ;
  - Insulinde : Riau-Lingga, Pahang, Bulungan.
- **Formes rattachées à une dynastie existante :** Hussain Shahi (sultanat du Bengale), Tripolitaine ottomane (Ottomans), côte swahilie omanaise (sultanat d'Oman), Durrani de Hérat 1840-1845 (empire durrani), Horde blanche et Horde bleue 1363-1384 (Horde d'or, pendant la « grande discorde »).
- **Dates corrigées (`overrides.yaml`) :**
  - Ziyadides 819-1018 et début des Ya'ariba en 1624 (Bosworth) ;
  - fin des Talpurs en 1843 (_Encyclopaedia of Islam_) ;
  - khanats du Caucase 1747-1828 (Wikipédia) ;
  - khanat de Tourfan aux bornes de Cliopatria (1519-1686), faute de date Wikidata.
- **Ce qui trancherait :**
  - les dates du khanat de Tourfan (fondation vers 1487 ou 1514 selon les auteurs) ;
  - les noms arabes saisis à la main (Tourfan, Horde nogaï, Pahang) ;
  - le rattachement des Hordes blanche et bleue à la Horde d'or ;
  - les États restés hors de l'atlas parce que leur forme couvre d'autres entités (le « Delhi Sultanate » générique, remplacé par ses cinq dynasties, et « Taifas of Iberia »).
- **Action :** `polities.csv`, `geo-mapping.csv`, `overrides.yaml`.
- **Statut :** à vérifier

### AV-3-039 — Vides du Sahara et du Najd : tribus et émirats musulmans nommés

- **Entité :** ajoutés en repères nommés avec une zone approximative (décision 0006) : banou-hilal, banou-sulaym, banou-khattab, awlad-muhammad, sultanat-de-l-air, kel-ahaggar, ukhaydirides
- **Constat (audit des vides, `docs/a-verifier/vides-carte.md`) :** plusieurs régions restaient vides, sans aucun pouvoir nommé, alors que des pouvoirs musulmans, tribaux ou princiers, y sont attestés :
  - l'intérieur de l'Ifriqiya de 1070 à 1169, après l'invasion hilalienne ;
  - la Cyrénaïque intérieure de 1075 à 1849 ;
  - le Fezzan de 850 à 1849 ;
  - l'Aïr et le Hoggar jusqu'à la colonisation ;
  - le Najd dès 900.
- **Ajouts :**
  - **Banou Hilal** (1057-1160, intérieur de l'Ifriqiya) : de Haydaran et du sac de Kairouan jusqu'à la soumission aux Almohades (Abun-Nasr) ;
  - **Banou Sulaym** (1075-1849, Cyrénaïque) : tribus de Barqa (Ibn Khaldoun). Une seule zone couvre huit siècles de pouvoir tribal, et 1849 n'est qu'une borne de la carte ;
  - **Banou Khattab de Zawila** (918-1172) et **Awlad Muhammad** de Mourzouk (1550-1812), au Fezzan (_Encyclopaedia of Islam_) ;
  - **sultanat de l'Aïr** (Agadez, 1449-1900, dates Wikidata) ;
  - **Kel Ahaggar** (1750-1902, bataille de Tit) ;
  - **Ukhaydirides** de la Yamama (867 jusque vers 1050).
- **Ce qui trancherait :**
  - les étendues, toutes approximatives (rayon fixe) ;
  - la fin des Ukhaydirides ;
  - la domination du Kanem sur le Fezzan (vers 1240-1350), non tracée ;
  - le Fezzan de 1172 à 1550 et le Najd après 1050, encore vides : pouvoirs tribaux sans dynastie attestée (à justifier ou à nommer) ;
  - les noms arabes, saisis à la main.
- **Action :** `polities.csv`, `polity-points.csv`, `overrides.yaml` ; sous-types `tribu` et `confederation` ajoutés.
- **Statut :** à vérifier

### AV-3-040 — Dynasties sans nom français ; imams zaydites du Yémen

- **Entité :** emirat-de-sicile, sultanat-du-cachemire, sultanat-de-kedah, qasimides, sultanat-de-jambi, sultanat-majeerteen
- **Constat (signalé par l'utilisateur) :** six dynasties n'avaient pas de libellé français dans Wikidata. Deux conséquences :
  - l'infobulle affichait le nom anglais (« Rassid dynasty » au Yémen en 1745) ;
  - leur entrée de l'index de recherche n'avait pas de nom, et taper « ra » faisait planter toute l'application (v0.4.0).
- **Action :**
  - noms français dans `overrides.yaml` ;
  - l'index de recherche reprend un autre nom connu quand celui de la langue manque ;
  - un test vérifie que chaque dynastie a un nom dans les trois langues.
- **Ce qui trancherait :** `qasimides` (Q5261548, « Rassid dynasty ») désigne en fait l'ensemble des imams zaydites du Yémen depuis Yahya al-Hadi (897, Bosworth), alors que `imamat-du-yemen` (Q85816686) porte le nom « Qasimides ». Faut-il renommer le slug, ou fusionner les deux entrées sur la période qasimide ?
- **Statut :** à vérifier

### AV-3-041 — Intérieur de l'Arabie de 1258 à 1800 : tribus, sultanats et province ottomane

- **Entité :** ajoutés en repères nommés avec une zone approximative : banou-lam, al-fadl, shammar, sultanat-kathiri, sultanat-de-mahra, sultanat-de-lahej, bani-yas ; repère ottoman de Lahsa
- **Constat (signalé par l'utilisateur) :** de la chute des Abbassides à l'émirat de Diriyah, l'intérieur de l'Arabie restait vide. Il s'agit du Najd, du Qasim, du Jabal Shammar, du nord de l'Arabie, du Hadramaout, de Mahra, de Lahej et de Liwa.
- **Ajouts :**
  - **Najd** :
    - Banou Lam au Najd central et au Qasim (1258-1699, bornes de la carte) ;
    - Al Fadl, émirs des Arabes reconnus par les Mamelouks, au nord (1260-1600) ;
    - Shammar au Jabal Shammar (1600-1799) ;
  - **Golfe** :
    - province ottomane de Lahsa (1550-1639) avant les Banou Khalid ;
    - Bani Yas à Liwa et à Abou Dhabi (1700-1819) ;
  - **Sud** :
    - sultanats kathiri (Say'oun) et de Mahra (Qishn), de 1525 à 1874 : entre les Tahirides et les protectorats britanniques, en dehors du passage des imams zaydites (1675-1700) ;
    - Lahej (1740-1839).
- **Laissé vide :** le Rub al-Khali, désert de sable sans État ni population sédentaire.
- **Ce qui trancherait :**
  - les bornes tribales, conventionnelles (aucune tribu n'a de date de début ou de fin) ;
  - les lignages des bourgs du Najd, non tracés : Al Mu'ammar à 'Uyayna, Al Muqrin à Diriyah dès 1446, Al Dawwas à Riyad ;
  - le recouvrement des zones kathiri et de Mahra avec les formes rassoulide et tahiride avant 1525.
- **Action :** `polities.csv`, `polity-points.csv`, `overrides.yaml`.
- **Statut :** à vérifier

### AV-3-042 — Routes commerciales : 12 nouvelles routes, principaux échanges, tracés courbes

- **Entité :** `data/curated/trade-routes.yaml`, nouvelles routes : darb-zubayda, route-du-hajj-egyptien, route-du-hajj-syrien, route-tlemcen-touat-tombouctou, route-tripoli-ghadames-kano, darb-al-arbain, route-mediterraneenne-geniza, route-istanbul-alexandrie, route-de-la-soie-tabriz-bursa, route-ghazni-delhi, route-mascate-zanzibar, route-des-epices-moluques
- **Constat (signalé par l'utilisateur) :** peu de routes, tracées en segments droits, sans indication de ce qui y circulait.
- **Ajouts :**
  - douze routes, avec leurs étapes principales et des points en mer pour les routes maritimes ;
  - pour chacune des 20 routes, les principaux échanges (`goods`), pris dans un vocabulaire fermé de 36 clés ;
  - le lissage des tracés à l'export, sans changer les étapes.
- **Ce qui trancherait :**
  - les bornes de dates, conventionnelles. Par exemple Darb Zubayda de 780 (aménagement sous Harun al-Rashid) à 1258 ; le hajj égyptien depuis le mahmal de Baybars (vers 1270) ; le Darb al-Arba'in jusqu'à la fin de la traite (vers 1880) ;
  - les sources rattachées : pour le Darb al-Arba'in et les routes du hajj, l'_Encyclopaedia of Islam_ (articles « Ḥadjdj », « Dār Fūr ») et Hourani sont génériques. Une référence précise (Faroqhi, _Pilgrims and Sultans_ ; O'Fahey pour le Darfour) serait à ajouter dans `sources.yaml` ;
  - la liste des échanges de chaque route, indicative (les plus cités par les sources de la route, pas un inventaire) ;
  - le tracé lissé, qui peut frôler une côte entre deux points en mer (Tunisie entre Mahdia et Palerme, Indonésie).
- **Action :** `trade-routes.yaml`, `scripts/etl/trade-routes.ts` (`GOODS`), `scripts/etl/map/curve.ts`.
- **Statut :** relu ; dates, échanges et sources arbitrés dans AV-3-043

### AV-3-043 — Routes commerciales : relecture appliquée, sources précises, six routes de plus

- **Origine :** relecture d'AV-3-042 fournie par l'utilisateur (propositions éditoriales, pages des ouvrages à confirmer).
- **Appliqué :**
  - **bornes** :
    - Darb Zubayda 780-1258 ;
    - hajj égyptien 1266-1882 (mahmal de Baybars, puis vapeurs en mer Rouge) ;
    - hajj syrien 1516-1908 (chemin de fer du Hedjaz) ;
    - Tlemcen – Touat – Tombouctou 1250-1591 (expédition saadienne) ;
    - Tripoli – Ghadamès – Kano 1450-1903 ;
    - Darb al-Arba'in 1600-1880 ;
    - route de la Geniza 969-1200 ;
    - Istanbul – Alexandrie 1517-1869 (canal de Suez) ;
    - Tabriz – Bursa 1350-1639 (traité de Qasr-e Chirin) ;
    - Ghazni – Delhi 1000-1739 (Nader Chah) ;
    - Mascate – Zanzibar 1698-1890 ;
    - Malacca – Moluques 1400-1667 (traité de Bongaya) ;
  - **échanges** : ceux de la relecture, avec 18 clés de plus dans le vocabulaire (54 en tout) : girofle, muscade, santal, copal, gomme arabique, natron, tamarin, lin, laine, corail, riz, fer, étain, céramique, ambre gris, pierres précieuses, fruits secs, parfums ;
  - **sources précises** ajoutées à `sources.yaml` et rattachées aux routes :
    - al-Rashid (Darb Zubayda) ;
    - Jomier (mahmal) ;
    - Faroqhi (hajj ottoman) ;
    - O'Fahey et Walz (Darfour) ;
    - Goitein (Geniza) ;
    - Constable (al-Andalus) ;
    - Lovejoy (kola) ;
    - İnalcık et Quataert, Panzac (axes ottomans) ;
    - Sheriff (Zanzibar) ;
    - Reid (Asie du Sud-Est) ;
    - Margariti (Aden) ;
    - G. Hourani (navigation arabe) ;
    - Golden (Volga) ;
    - Le Strange (grande route du Khorassan) ;
  - **routes existantes ajustées** :
    - Sijilmassa – Ghana : part de Fès, 800-1240 ;
    - côte swahilie jusqu'en 1505 (sac de Kilwa) ;
    - Volga jusqu'en 1395 (Horde d'or) ;
  - **six routes nouvelles** :
    - mer Rouge ottomane Aden – Moka – Djeddah – Qusayr – Suez (1500-1869) ;
    - Ormuz – Mascate – Cambay (750-1622, prise d'Ormuz) ;
    - Fès – Ceuta – Séville – Cordoue (800-1236) ;
    - pèlerinage maghrébin Fès – Kairouan – Tripoli – Barqa – Alexandrie – Fostat (800-1850) ;
    - Calicut – Chittagong – Aceh – Malacca (1400-1641) ;
    - en tout, 25 routes ;
  - **tracés** : la spline était déjà centripète (α = 0,5). Un test contrôle maintenant chaque tronçon maritime, en ligne droite et une fois lissé, sur les terres de Natural Earth. Il a relevé seize passages, que des points en mer ont corrigés : golfe Persique, Oman, cap Comorin, Socotra, Pemba, Bangka, Bawean, Selayar, Naxos, Anambas, golfe de Suez, Sri Lanka, Nicobar, Sumatra. Seuls restent exemptés les tronçons fluviaux ou terrestres voulus : Chatt al-Arab, rivière des Perles, Nil et piste d'Aydhab.
- **Non retenu, et pourquoi :**
  - « eau / ravitaillement » (Darb Zubayda) : un service rendu, pas un bien échangé ;
  - routes proposées déjà présentes :
    - Sijilmassa – Aoudaghost – Kumbi (c'est Sijilmassa – Ghana) ;
    - Kilwa – Sofala (côte swahilie) ;
    - Samarcande – Kachgar et Bagdad – Rayy – Nichapour (route de la soie) ;
    - Khwarezm – Bolghar (Volga). Celles-ci ont été prolongées ou ont reçu les sources proposées ;
  - Marrakech en tête de la route vers Cordoue : la ville est fondée vers 1070, après le début de la route (800) ;
  - Le Caire au bout de la route maghrébine dès 800 : la ville est fondée en 969, l'étape est donc Fostat ;
  - Saraï (Horde d'or) : à placer avec une source sur l'emplacement de Saraï Batou et de Saraï Berké ;
  - Aubin, _Mare Luso-Indicum_ (revue) et Beckwith : pas rattachés, faute de route propre ;
  - mer Rouge 969-1500 par Djeddah : la route d'Aydhab couvre déjà 1060-1500, et la nouvelle commence en 1500.
- **Ce qui trancherait :**
  - les pages et chapitres de chaque ouvrage, à saisir à l'étape 4 dans `data/curated/citations/` ;
  - le recouvrement de Tlemcen – Touat (après 1591, le commerce continue sous d'autres formes) ;
  - la route d'Ormuz avant 1300 (Ormuz ancien, sur le continent).
- **Action :** `trade-routes.yaml`, `sources.yaml`, `GOODS`, test `routes maritimes : aucun tronçon ne coupe les terres`.
- **Statut :** à vérifier

### AV-3-044 — Nûl Lamta (Asrir), cité caravanière de l'oued Noun

- **Entité :** `nul-lamta` (repère et zone, identifiant de la commune d'Asrir faute d'entité pour la cité médiévale) ; route `route-de-l-or-nul-lamta`
- **Constat (demande de l'utilisateur) :** Asrir doit être bien identifié dans l'atlas. L'oued Noun était vide sur la carte avant 1056.
- **Source principale :** _Nûl Lamta_, Grands sites archéologiques, ministère de la Culture (direction scientifique Jorge Onrubia Pintado, Youssef Bokbot). La page situe la cité « dans l'oasis d'Asrir, à 13 km au Sud-Est de la ville de Guelmim » et la dit occupée du VIIIe au XIIIe siècle. Elle mentionne :
  - l'essor sous les Almoravides (XIe-XIIe siècles), après la conquête d'Abu Bakr ;
  - des dinars frappés à Nûl Lamta (XIIe siècle) ;
  - les boucliers de Lamta, en peau d'antilope, cités par al-Idrisi ;
  - le commerce du sel, du cuivre et des tissus contre l'or, les esclaves et l'ivoire, vers Awdaghust et Koumbi Saleh.
- **Sur la carte :**
  - de 750 à 1055 : repère et zone « Nûl Lamta (Asrir) », avec sa propre couleur ;
  - de 1056 à 1255 : le repère seul, dans le territoire almoravide puis almohade ;
  - de 900 à 1200 : route de l'or Aghmat – Nûl Lamta – Awdaghust – Koumbi Saleh.
- **Non retenu :**
  - une date précise pour la conquête almoravide : la page dit seulement « XIe siècle ». 1056, début de la campagne d'Abu Bakr ibn Umar, est une borne conventionnelle, et aucun événement daté n'est ajouté ;
  - la prise par les Almohades : la page précise qu'« aucun texte ne mentionne la prise de la ville de Nûl Lamta par les Almohades » ;
  - l'étymologie d'Asrir et l'identification de la tribu, non sourcées ;
  - un jeu vidéo (Knights of Honor), qui n'est pas une source.
- **Ce qui trancherait :**
  - les bornes 750 et 1255 (« VIIIe siècle », « XIIIe siècle ») ;
  - le rayon de la zone (90 km, oued Noun) ;
  - l'identification de la cité avec Asrir plutôt qu'avec Tagaost ;
  - les publications de la mission maroco-espagnole, pour une référence imprimée ;
  - la date de la route de l'or (900-1200).
- **Action :** `polities.csv`, `polity-points.csv`, `overrides.yaml`, `sources.yaml`, `trade-routes.yaml`.
- **Statut :** à vérifier
