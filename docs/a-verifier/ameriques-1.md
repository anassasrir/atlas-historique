# Données à vérifier — atlas des Amériques, étape 1 (registre et territoires)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-18-atlas-ameriques.md` (dépôt docs).

### AV-A-1-001 — Registre des Amériques tiré de Cliopatria (103 États)

- **Entité :** `data/curated/polities.csv`, lignes « ajout atlas des Amériques ».
- **Méthode :**
  - sont retenues les formes Cliopatria de type POLITY, de 250 à aujourd'hui, qui couvrent au moins une case d'un degré de terres à l'ouest de 30° O (centre de la case), Groenland compris ;
  - une forme de moins de 12 000 km² compte aussi si le centre de son emprise est dans le cadre (petites Antilles).
- **Identifiants et noms :** identifiant Wikidata donné par Cliopatria ; noms FR/EN/AR tirés de Wikidata ; slug tiré du nom français.
- **Type** (`subtype`) : déduit du nom anglais (empire, royaume, confédération, civilisation, colonie). Il n'est pas affiché.
- **Exclus :**
  - insurgés, qui restent en voisins gris :
    - insurgés mexicains de 1811-1819 ;
    - nationalistes cubains de 1895-1899 ;
  - royaume et république d'Hawaï : ils relèvent de l'Océanie et sont laissés au futur atlas mondial.
- **Avant 1500 :** Cliopatria ne donne qu'une quinzaine d'entités :
  - Cités-États mayas, Zapotèques, Teotihuacan, Veracruz classique ;
  - Toltèques, Chimor, Pueblos ancestraux, Groenland norrois ;
  - Tezcoco, Tenochtitlan, Empire aztèque ;
  - royaume tarasque, Cuzco, Empire inca, Confédération iroquoise.
  - Les grands absents (Tiwanaku, Wari, Moche, Mississippiens, Muiscas, Taïnos) font l'objet de l'étape 2 (v0.8).
- **Ce qui trancherait :**
  - une relecture des petits États des indépendances : Cundinamarca, Los Altos, Rio Grande, Basse-Californie ;
  - le choix d'une seule entité par pays ou d'une par régime : Haïti a six éléments Wikidata.
- **Statut :** à vérifier

### AV-A-1-002 — Noms corrigés à la main (17 entrées)

- **Entité :** `data/curated/overrides.yaml`, section `names`, entrées « Atlas des Amériques ».
- **Constat :**
  - Cliopatria renvoie pour certains États à un élément Wikidata d'histoire ou d'événement : « histoire de la Guyane », « guerre d'indépendance de l'Équateur », « dynastie des Duvalier » ;
  - d'autres ont un libellé générique ou vieilli : « Anasazis », « Iroquois », « possession anglaise d'outre-mer », « civilisation maya » pour les seules cités-États ;
  - certains n'ont pas de nom arabe : Chimor, Cuzco, Veracruz classique, république riograndense, État de Buenos Aires.
- **Action :** nom donné en français, en anglais et en arabe, d'après le nom Cliopatria :
  - « Pueblos ancestraux » ;
  - « Confédération iroquoise (Haudenosaunee) » ;
  - « Cités-États mayas » ;
  - « Haïti (régime des Duvalier) ».
- **Ce qui trancherait :** une relecture des noms arabes, translittérés à la main.
- **Statut :** à vérifier

### AV-A-1-003 — Ères de la frise américaine

- **Entité :** `src/atlases/eras.ts` (`ameriques`), messages `eras.ameriques` et `erasShort.ameriques`.
- **Découpage :**
  - de 250 à 899, période classique ;
  - de 900 à 1491, période postclassique ;
  - de 1492 à 1571, contact et conquêtes, jusqu'à la chute de Vilcabamba ;
  - de 1572 à 1775, empires coloniaux ;
  - de 1776 à 1825, révolutions et indépendances ;
  - de 1826 à 1913, jeunes nations et expansion ;
  - depuis 1914, Amériques contemporaines.
- **Ce qui trancherait :** les périodes classique et postclassique sont mésoaméricaines. Les Andes suivent une autre chronologie (Horizon moyen, Intermédiaire récent, Horizon récent), l'Amérique du Nord une autre encore.
- **Statut :** à vérifier

### AV-A-1-004 — États européens partagés avec l'atlas des Amériques

- **Entité :** sphère `americas` ajoutée à 23 États déjà au registre, qui tiennent au moins trois cases des Amériques :
  - Empire britannique, États-Unis, Empire russe (Alaska) ;
  - Danemark et Groenland ;
  - Espagne : couronne de Castille, Restauration, Première République ;
  - France : royaume, Restauration, Deuxième, Troisième, Quatrième et Cinquième Républiques, Second Empire, régime de Vichy (Antilles et Guyane) ;
  - Pays-Bas : Provinces-Unies, République batave, Indes orientales néerlandaises (Suriname) ;
  - Norvège, Suède et établissements vikings (Groenland et Vinland).
- **Ce qui trancherait :** le seuil de trois cases. La France y entre par ses Antilles et sa Guyane.
- **Statut :** à vérifier

### AV-A-1-005 — Siège de Mombasa (1696) et bataille de Surate (1704) : imamat ya'rubide d'Oman

- **Entité :** `data/curated/events.csv`, Q17070460 et Q118904192.
- **Constat :**
  - Wikidata donne comme belligérants l'Empire portugais (Q200464) et l'« Empire omanais » (Q22684779).
  - Q22684779 est rattaché au sultanat d'Oman à partir de 1814 seulement.
  - Depuis l'entrée de l'Empire portugais au registre (atlas des Amériques), les deux batailles ne relevaient plus que de cet atlas, alors qu'elles ont eu lieu au Kenya et en Inde.
- **Action :**
  - les deux batailles sont rattachées à l'imamat ya'rubide (Ya'ariba, 1624-1742), qui régnait sur Oman à ces dates ;
  - en règle générale, une bataille liée à une dynastie ne figure plus que dans les atlas dont le cadre contient son lieu ;
  - l'atlas européen perd ainsi les 1 217 batailles hors de son cadre (Inde, Corée, Nubie…), dont les pages publiées en v0.6.0 disparaissent.
- **Ce qui trancherait :** confirmer dans une histoire d'Oman (Wilkinson, _The Imamate Tradition of Oman_) le rôle des Ya'ariba dans les deux combats.
- **Statut :** à vérifier

### AV-A-1-006 — Colonie et métropole superposées (Nouvelle-France et royaume de France)

- **Entité :** `nouvelle-france` et `royaume-de-france` dans l'atlas des Amériques.
- **Constat :**
  - Cliopatria donne une forme « New France » autour de Québec, et une forme du royaume de France qui couvre aussi ce territoire ; au survol, c'est le royaume qui l'emporte.
  - La forme de la Nouvelle-France est très petite : Montréal et les Grands Lacs n'y sont pas.
- **Ce qui trancherait :**
  - une carte de l'étendue de la Nouvelle-France (Trudel, _Atlas de la Nouvelle-France_) ;
  - le traitement des colonies comme dépendances de leur métropole, à l'étape des vassalités.
- **Statut :** à vérifier

### AV-A-1-007 — Personnages célèbres des Amériques et de l'Europe

- **Entité :** `data/curated/regional-figures.csv` (182 personnages pour les Amériques, 190 pour l'Europe).
- **Constat :** les deux atlas n'avaient aucun personnage propre ; Moctezuma II n'était qu'un souverain de Tenochtitlan, sans fiche, et Hernán Cortés manquait.
- **Méthode :**
  - liste choisie à la main, sans personne vivante ; identifiants trouvés par l'article Wikipédia en anglais ;
  - dates, rôles et œuvres tirés de Wikidata, biographies de Wikipédia ;
  - lieu et dynastie fixés à la main : un seul lieu par personnage, le plus lié à son action ;
  - chefs autochtones sans État dans l'atlas (Lautaro, Tecumseh, Sitting Bull…) : sans dynastie, jusqu'à l'étape des nations autochtones.
- **Source :** ouvrage de référence général par domaine, sans page ni article consultés ligne à ligne.
- **Limites :**
  - plusieurs noms arabes manquent sur Wikidata (souverains mayas, Hatuey, Lautaro…) : le nom latin s'affiche ;
  - le choix est subjectif et reste ouvert aux ajouts.
- **Ce qui trancherait :** l'article de chaque personnage dans l'ouvrage cité.
- **Statut :** à vérifier

### AV-A-1-008 — Souverains des États européens et américains

- **Entité :** `data/curated/ruler-positions.csv`, lignes ajoutées après « maroc ».
- **Constat :** les fonctions de souverain n'étaient saisies que pour l'atlas musulman ; les autres fiches disaient à tort « non renseignés dans Wikidata ».
- **Méthode :** fonction du chef de l'État donnée par Wikidata (P1906) pour chaque État, plus quelques fonctions trouvées par leur nom (Huey tlatoani, Sapa Inca, empereur byzantin, doge de Venise…).
- **Règnes saisis à la main** (`data/curated/rulers.csv`) : souverains aztèques d'Itzcoatl à Cuauhtémoc, rangés sous Tenochtitlan sur Wikidata, et Maximilien Ier du Mexique (années de Wikidata) ; Soundiata Keïta, Mansa Moussa et Mansa Souleymane pour l'Empire du Mali, dont la seule entrée était le mot « mansa » (années usuelles, à confirmer chez Levtzion).
- **Écartés :**
  - personnages de fiction, juntes et pages de listes, que Wikidata donne aussi comme chefs d'État ;
  - titres génériques (consul, roi des rois, khagan…) et listes ;
  - collèges : Conseil fédéral suisse, capitaines-régents de Saint-Marin, présidence bosnienne ;
  - monarque britannique des États du Commonwealth.
- **Ce qui trancherait :** une liste de référence par État, pour les règnes manquants ou en double.
- **Statut :** à vérifier

### AV-A-1-009 — Entités nommées seulement en arabe

- **Entité :** 26 lignes de `data/curated/entity-names.csv` (trois atlas)
- **Constat :** ces entités n'avaient qu'un nom arabe dans les données : noms multilingues absents du cache de Wikidata (Jacques Chirac, Almería, Malcolm X…), ou princes peu documentés (Uyunides, Jabrides, Banu Khalid).
- **Action :** noms français et anglais saisis à la main. Les noms d'usage sont sûrs ; ceux des princes sont des translittérations simples.
- **Ce qui trancherait :** pour les Uyunides, les Jabrides et les Banu Khalid, la graphie d'un ouvrage de référence.
- **Statut :** à vérifier

### AV-A-1-010 — Personnalités modernes des Amériques

- **Entité :** 364 lignes de `data/curated/regional-figures.csv` (pays actuels des Amériques, de 1850 à aujourd'hui)
- **Constat :** les fiches des pays actuels ne montraient presque aucune personnalité moderne : ni musique, ni cinéma, ni sport.
- **Méthode :** candidats classés par nombre d'éditions de Wikipédia (Wikidata, nationalité et naissance après 1850), puis choix à la main pour varier les domaines. Les petits pays gardent des personnes moins connues ailleurs.
- **Règle du domaine « Crime et justice » :** une ou deux personnes par pays, trois ou quatre pour les plus grands, seulement mortes ou condamnées définitivement, et celles qui les ont combattues (Kiki Camarena, Luis Carlos Galán, Eliot Ness). Aucun personnage de fiction.
- **Rattachements à confirmer :**
  - lieu principal imposé, souvent la ville liée à l'œuvre ou à la carrière, sinon la ville natale ;
  - Carlos Gardel placé à Buenos Aires et rattaché à l'Uruguay, alors que son lieu de naissance (Toulouse ou Tacuarembó) est discuté ;
  - Luis Buñuel et Chavela Vargas rattachés au Mexique, où ils ont fait leur carrière ;
  - Jamaïque, Porto Rico et Bahamas : aucune fiche de pays dans l'atlas, donc aucun rattachement.
- **Sources :** ouvrage de référence général pour les plus connus, Wikipédia pour les autres ; l'article précis n'a pas été relu.
- **Rôles et noms arabes :** 80 rôles et une cinquantaine de noms arabes saisis à la main (rôles de Wikidata trompeurs, noms absents).
- **Ce qui trancherait :** une relecture par pays, et l'article de chaque personne dans l'ouvrage cité.
- **Statut :** à vérifier
