# Données à vérifier — atlas des Amériques, étape 2 (civilisations précolombiennes)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-18-atlas-ameriques.md` (dépôt docs).

### AV-A-2-001 — 43 civilisations et peuples absents de Cliopatria

- **Entité :** `data/curated/polities.csv` et `polity-points.csv` (56 sièges), lignes « absent de Cliopatria, zone reconstituée ».
- **Méthode :** la même que pour les autres zones reconstituées (décision 0006) :
  - un ou plusieurs sites attestés, avec leur position sur Wikipédia ;
  - une zone ronde autour de chaque site, coupée aux côtes et aux territoires connus ;
  - un contour en pointillé, car ce n'est pas une frontière.
- **Par région :**
  - Andes : Nazca, Moche, Lima, Recuay, Tiwanaku, Wari, Sicán, Chachapoyas, Chancay, Chincha, royaumes aymaras, Cañaris, Manteño-Huancavilca, Diaguitas, Mapuches ;
  - Colombie : Muiscas, Taironas, Quimbayas, San Agustín ;
  - Amazonie et Brésil : Marajoara, Tapajós, Tupinambas, Guaranis ;
  - Caraïbes : Taïnos, Kalinagos ;
  - Mésoamérique et Amérique centrale : Huastèques, Mixtèques, Totonaques, Xochicalco, Tlaxcala, Teuchitlán, Lencas, Nicaraos, Gran Coclé, Diquís ;
  - Amérique du Nord : culture mississippienne, Hopewell, Fremont, Hohokams, Mogollon, Paquimé ;
  - Arctique : Dorset, Thulé.
- **Ce qu'une zone veut dire :** la présence d'une culture ou d'un peuple, pas un État. Une même culture archéologique réunit souvent plusieurs groupes indépendants (Mississippiens, Moche, Mixtèques).
- **Dates :** archéologiques, arrondies au siècle ou au demi-siècle.
  - Les peuples encore vivants (Mapuches, Guaranis, Taïnos, Kalinagos…) n'ont pas de date de fin sur leur fiche. Les années de la zone disent seulement quand la carte les montre.
  - Mapuches jusqu'en 1882 : occupation de l'Araucanie par le Chili (1861-1883).
  - Taïnos jusqu'en 1510 : fin des chefferies d'Hispaniola et de Porto Rico, pas du peuple.
- **À confirmer :**
  - rayons, choisis d'après l'aire décrite et non d'après une carte précise ;
  - Quimbayas (dates très discutées), Tapajós, Marajoara, début des Mapuches, des Guaranis et des Tupinambas ;
  - noms arabes, translittérés à la main pour la plupart.
- **Sources :** manuels de référence par région, saisis à la main ; les pages précises n'ont pas été relues.
- **Ce qui trancherait :** une carte publiée pour chaque culture, et les pages exactes des manuels.
- **Statut :** à vérifier

### AV-A-2-002 — Début des Provinces-Unies de Nouvelle-Grenade

- **Entité :** `Q2249661` dans `data/curated/overrides.yaml`.
- **Constat :** Wikidata donne 181 comme année de début, une année à laquelle il manque un chiffre. L'entité apparaissait donc parmi les contemporains des civilisations antiques.
- **Correction :** 1811, année de l'acte de fédération des Provinces-Unies (27 novembre 1811).
- **Ce qui trancherait :** la correction de la date sur Wikidata.
- **Statut :** corrigé à la main
