# Étape 2 — données à vérifier

Cas repérés pendant le pipeline de données (v0.2.0). Format et statuts : [README](README.md). Les listes produites automatiquement (dates disputées, langues, positions) sont dans [controle-automatique.md](controle-automatique.md).

## Dynasties

### AV-2-001 — Omeyyades : la fonction « Umayyad Caliph » n'a pas de juridiction

- **Entité :** Omeyyades (Q8575586), fonction « Umayyad Caliph » (Q67497236)
- **Constat :** Les califes omeyyades (Abd al-Malik, Q36788, etc.) occupent la fonction Q67497236, mais celle-ci n'a pas de propriété « juridiction » (P1001) vers le califat : la découverte automatique ne les trouvait pas.
- **Ce qui trancherait :** Wikidata
- **Action :** Fonction ajoutée à `data/curated/ruler-positions.csv` : les 14 califes sont chargés. À la source : ajouter P1001 = Q8575586 sur Q67497236.
- **Statut :** corrigé

### AV-2-002 — Ayyoubides : fin en 1341 sur Wikidata

- **Entité :** Ayyoubides (Q180114)
- **Constat :** Wikidata donne 1171-1341 : la fin compte la branche de Hama. Le sultanat d'Égypte s'achève en 1250.
- **Ce qui trancherait :** Bosworth, _The New Islamic Dynasties_ ; Humphreys, _From Saladin to the Mongols_
- **Décision (2026-12-11) :** fin affichée en 1250 (assassinat de Turanshah, avènement des Mamelouks). La branche de Hama, vassale des Mamelouks jusqu'en 1341, est versée dans `disputes` avec la borne de Wikidata.
- **Action :** `overrides.yaml` et `disputes` (2.5).
- **Suite (2.5) :** `overrides.yaml` fixe la fin en 1250 (source : Bosworth) ; la valeur 1341 de Wikidata est chargée dans `disputes` avec la note sur Hama.
- **Statut :** corrigé

### AV-2-003 — Q12183875 est l'Empire chérifien, pas la dynastie alaouite

- **Entité :** Empire chérifien (Q12183875)
- **Constat :** L'identifiant utilisé par Cliopatria désigne l'État marocain 1510-1912 (Saadiens puis Alaouites), pas la dynastie alaouite. Le slug a été renommé `empire-cherifien` ; ses souverains mêlent donc Saadiens et Alaouites.
- **Ce qui trancherait :** Wikidata (dynastie alaouite, à identifier) ; Cliopatria
- **Décision (2026-12-11) :** deux dynasties distinctes, avec les bornes de Bosworth : Saadiens 1510-1659 et Alaouites à partir de 1631 (pouvoir local au Tafilalet ; pouvoir sur tout le Maroc à partir de la prise de Fès en 1666, puis de Marrakech en 1668, à signaler dans la fiche). L'Empire chérifien reste l'entité des formes Cliopatria.
- **Action :** ajouter Saadiens et Alaouites à `polities.csv` (identifiants Wikidata vérifiés), répartir les titulaires de « sultan of Morocco » par années.
- **Suite :** Alaouites ajoutés (Q1129036, 20 sultans). Saadiens : 13 sultans. L'Empire chérifien n'a plus de souverain en propre : ils passent par les deux dynasties.
- **Suite (2.5) :** Saadiens à partir de 1510 et Alaouites à partir de 1631 (`overrides.yaml`, source : Bosworth), avec les valeurs de Wikidata dans `disputes`. Les formes Cliopatria « Sharifian Empire » (1670-1911) sont rattachées aux Alaouites (`geo-mapping.csv`), ainsi que les batailles citées avec l'Empire chérifien, quand elles tombent dans leurs dates. L'entité « Empire chérifien », devenue vide, est retirée de la liste et de la base.
- **Statut :** corrigé

### AV-2-004 — État de Médine (622-632) sans forme

- **Entité :** État de Médine (pas d'entrée Cliopatria)
- **Constat :** Cliopatria commence avec les Rashidun en 633 : rien entre l'Hégire et 632.
- **Ce qui trancherait :** Une carte historique citée : Kennedy (éd.), _An Historical Atlas of Islam_, Brill, 2002 ; à défaut Brice (1981), Ruthven et Nanji (2004), Roolvink (1957). Planche à identifier.
- **Décision (2026-12-11) :** tracé reporté jusqu'à la consultation d'une planche. Découpage prévu : 622-629 (oasis de Médine, puis Khaybar), 630-632 (Hedjaz puis péninsule Arabique). À ces dates, le pouvoir de Médine passe surtout par des alliances tribales : forme en confiance faible.
- **Action :** tracer la forme manuelle (jeu `manual`) avec la planche citée.
- **Statut :** validé (tracé en attente de la source)

### AV-2-005 — Mérinides : un seul souverain

- **Entité :** Mérinides (Q582861), fonction « sultan of Morocco » (Q14566713)
- **Constat :** La fonction est partagée par quatre dynasties et filtrée par années ; la plupart des sultans mérinides n'ont pas de dates de règne sur cette fonction, donc ils sont écartés.
- **Ce qui trancherait :** Wikidata (qualificatifs P580/P582 sur P39) ; Bosworth
- **Action :** Famille mérinide (P53) ajoutée à `ruler-families.csv` : 23 sultans, par le titre « sultan ». Les membres d'une famille régnante ne sont plus rattachés par une fonction partagée aux autres dynasties.
- **Statut :** corrigé

### AV-2-006 — Ilkhanat : un seul titulaire de « Ilkhan »

- **Entité :** Ilkhanat (Q178084), fonction « Ilkhan » (Q3796438)
- **Constat :** Seul un khan porte la fonction sur Wikidata.
- **Ce qui trancherait :** Wikidata
- **Action :** Compléter P39 sur Wikidata pour les ilkhans, ou trouver une autre fonction.
- **Statut :** à vérifier

## Dynasties sans souverain

Après 2.3, 22 dynasties n'avaient aucun souverain : aucune fonction trouvée sur Wikidata (ni « juridiction » P1001, ni nom de fonction reconnaissable, ni chef d'État P35). Deux ajouts ont suivi : des fonctions propres à la dynastie (`data/curated/ruler-positions.csv`), et la règle de famille (`data/curated/ruler-families.csv`) : un membre de la famille régnante (P53) qui porte un titre générique (sultan, émir, imam…) pendant la période de la dynastie compte comme souverain. Les fonctions et les familles ont été trouvées par requête sur Wikidata et vérifiées par leurs titulaires. Il en reste 3 sans souverain. Les nombres attendus viennent d'une liste de contrôle à confirmer dans Bosworth.

### AV-2-007 — Aghlabides : souverains retrouvés

- **Entité :** Aghlabides (Q207600), 800-909
- **Constat :** 11 émirs (800-909), par la fonction « Emir of Ifriqiya » (Q51680298) ; liste complète (11 attendus).
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonction ajoutée à `ruler-positions.csv`, famille à `ruler-families.csv`.
- **Statut :** corrigé

### AV-2-008 — Idrissides : souverains retrouvés

- **Entité :** Idrissides (Q431575), 788-974
- **Constat :** 13 souverains (788-974), par la famille (P53) et le titre « sultan ».
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Famille ajoutée à `ruler-families.csv`.
- **Statut :** corrigé

### AV-2-009 — Rostémides : souverains incomplets

- **Entité :** Rostémides (Q940123), 767-909
- **Constat :** 6 imams par la famille et le titre « imam » ; Bosworth en compte 9 (les derniers imams manquent sur Wikidata).
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Compléter P39 ou P53 des derniers imams sur Wikidata.
- **Statut :** à vérifier

### AV-2-010 — Toulounides : souverains incomplets

- **Entité :** Toulounides (Q726798), 868-905
- **Constat :** 3 émirs par la famille et le titre « amir » ; 5 attendus (Jaysh et Shayban manquent).
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Compléter P39 de Jaysh et Shayban ibn Ahmad sur Wikidata.
- **Statut :** à vérifier

### AV-2-011 — Zirides : souverains incomplets

- **Entité :** Zirides (Q205718), 972-1148
- **Constat :** 6 émirs (« Emir of Ifriqiya » et famille), dont Tamim ben Bologhin, de la branche de Grenade ; 8 attendus en Ifriqiya.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Compléter les émirs Yahya ibn Tamim et Ali ibn Yahya sur Wikidata ; décider si la branche de Grenade reste rattachée.
- **Statut :** à vérifier

### AV-2-012 — empire samanide : souverains retrouvés

- **Entité :** empire samanide (Q12150341), 819-999
- **Constat :** 11 émirs (865-1005), par la fonction « Emir of Samanid state » (Q72647786) ; liste complète.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonction ajoutée à `ruler-positions.csv`, famille (Q486181) à `ruler-families.csv`.
- **Statut :** corrigé

### AV-2-013 — Bouyides : souverains retrouvés

- **Entité :** Bouyides (Q273874), 934-1062
- **Constat :** 17 émirs, par « Emir of Fars » (Q52372451), « Emir of Ray » (Q52372476) et la famille : les trois branches apparaissent, un même émir peut régner sur plusieurs.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonctions et famille ajoutées.
- **Statut :** corrigé

### AV-2-014 — Hamdanides : souverains incomplets

- **Entité :** Hamdanides (Q837187), 890-1004
- **Constat :** 2 émirs d'Alep seulement (Sayf al-Dawla, Sa'd al-Dawla) ; la branche de Mossoul et les derniers émirs d'Alep manquent.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Compléter P39 sur Wikidata (Nasir al-Dawla, Abu Taghlib, Sa'id al-Dawla).
- **Statut :** à vérifier

### AV-2-015 — Qarakhanides : souverains incomplets

- **Entité :** Qarakhanides (Q494354), 840-1212
- **Constat :** 2 khans seulement, par la famille et le titre « king ».
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver ou créer une fonction de khagan qarakhanide sur Wikidata.
- **Statut :** à vérifier

### AV-2-016 — Almoravides : souverains retrouvés

- **Entité :** Almoravides (Q75613), 1040-1147
- **Constat :** 8 émirs (1042-1147), par la fonction « Almoravid emir » (Q14959045).
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonction ajoutée à `ruler-positions.csv`.
- **Statut :** corrigé

### AV-2-017 — Ghorides : souverains incomplets

- **Entité :** Ghorides (Q199443), 1011-1215
- **Constat :** 1 sultan seulement (Muhammad de Ghor), par la famille.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Compléter P39 des souverains ghourides sur Wikidata.
- **Statut :** à vérifier

### AV-2-018 — Hafsides : souverains retrouvés

- **Entité :** Hafsides (Q752662), 1229-1574
- **Constat :** 28 sultans (1229-1574), par la fonction « Hafsid sultan » (Q50975712).
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonction ajoutée à `ruler-positions.csv`.
- **Statut :** corrigé

### AV-2-019 — Horde d'or : souverains incomplets

- **Entité :** Horde d'or (Q79965), 1243-1502
- **Constat :** Toujours aucun khan : pas de fonction « khan de la Horde d'or » ni de famille sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Créer ou trouver la fonction sur Wikidata (avec ses titulaires).
- **Statut :** à vérifier

### AV-2-020 — Empire timouride : souverains incomplets

- **Entité :** Empire timouride (Q484195), 1370-1507
- **Constat :** 1 seul souverain (Tamerlan) par la famille « Timurid dynasty » (Q20737645), qui compte aussi les Moghols.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Compléter P39 des souverains timourides sur Wikidata.
- **Statut :** à vérifier

### AV-2-021 — Séfévides : souverains retrouvés

- **Entité :** Séfévides (Q161205), 1501-1736
- **Constat :** 11 chahs (1501-1736). Wikidata emploie l'élément « list of Safavid monarchs » (Q20110796) comme fonction.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonction ajoutée à `ruler-positions.csv` ; à la source, une vraie fonction « Safavid shah » serait préférable.
- **Statut :** corrigé

### AV-2-022 — Sultanat bahmanide : souverains incomplets

- **Entité :** Sultanat bahmanide (Q374521), 1347-1527
- **Constat :** 7 sultans par la fonction « Bahmani Sultan » (Q27803789), dont 4 sans dates ; environ 18 attendus.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Compléter P39 et dates sur Wikidata.
- **Statut :** à vérifier

### AV-2-023 — sultanat du Bengale : souverains retrouvés

- **Entité :** sultanat du Bengale (Q4083686), 1352-1576
- **Constat :** 12 sultans par la fonction « Sultan of Bengal » (Q28051747), des Ilyas Shahi aux Karrani.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonction et familles (Ilyas Shahi, Hussain Shahi) ajoutées.
- **Statut :** corrigé

### AV-2-024 — Empire songhaï : souverains incomplets

- **Entité :** Empire songhaï (Q202687), 1464-1591
- **Constat :** Toujours aucun souverain : la famille Askia (Q731557) n'a que 2 membres avec une fonction, sans titre reconnu.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Créer une fonction « Askia of Songhai » sur Wikidata, ou compléter P39.
- **Suite (2.5) :** La famille Askia porte sur Wikidata les titres génériques « emperor » et « monarch », désormais reconnus : Askia Mohammed est chargé. Les autres Askias et les Sonnis manquent toujours (titre P39 absent).
- **Statut :** à vérifier

### AV-2-025 — Royaume du Kanem-Bornou : souverains incomplets

- **Entité :** Royaume du Kanem-Bornou (Q1139762), 1100-1900
- **Constat :** Toujours aucun souverain : la famille Sayfawa (Q2265851) n'a pas de titre reconnu.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Compléter P39 (titre « mai ») sur Wikidata.
- **Statut :** à vérifier

### AV-2-026 — Adal : souverains retrouvés

- **Entité :** Adal (Q2365048), 1415-1577
- **Constat :** 9 sultans par la famille Walashma (Q2919791) et le titre « sultan », sans dates de règne.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Famille ajoutée ; dates de règne à compléter sur Wikidata.
- **Statut :** corrigé

### AV-2-027 — Empire de Sokoto : souverains retrouvés

- **Entité :** Empire de Sokoto (Q600524), 1804-1903
- **Constat :** 12 sultans (1804-1903), par la fonction « Sultan of Sokoto » (Q28064643) ; les sultans nés après 1903 sont écartés par leurs dates de vie.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonction ajoutée à `ruler-positions.csv`.
- **Statut :** corrigé

### AV-2-028 — Empire de Brunei : souverains retrouvés

- **Entité :** Empire de Brunei (Q887803), 1368-1888
- **Constat :** 25 sultans par la fonction « Sultan of Brunei Darussalam » (Q889927), dont beaucoup sans dates de règne.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Fonction ajoutée ; dates à compléter sur Wikidata.
- **Statut :** corrigé

## Événements et lieux

### AV-2-029 — Siège de Jérusalem (1099) sans participants

- **Entité :** Siège de Jérusalem (Q456993)
- **Constat :** Aucun participant (P710) sur Wikidata : le siège n'est relié ni aux Fatimides ni aux croisés, donc absent du graphe.
- **Ce qui trancherait :** Wikidata
- **Action :** Ajouter P710 (Fatimides Q160307, croisés) sur Wikidata ; les autres batailles importantes peuvent avoir le même manque.
- **Statut :** à vérifier

### AV-2-030 — Noms manquants en français et en arabe

- **Entité :** plusieurs
- **Constat :** Sans nom français : 791 batailles et sièges sur 1567, 134 lieux sur 1120, 54 souverains sur 372. Sans nom arabe : 836 batailles, 272 lieux, 25 souverains. L'affichage se replie sur l'anglais.
- **Ce qui trancherait :** Wikidata (libellés fr et ar)
- **Action :** Compléter les libellés sur Wikidata ; liste détaillée produite par `etl:check` (2.5).
- **Suite (2.5) :** Listes détaillées tenues à jour dans [controle-automatique.md](controle-automatique.md), produit par `pnpm etl:check`.
- **Statut :** à vérifier

### AV-2-031 — Événements et lieux sans position

- **Entité :** plusieurs
- **Constat :** 65 batailles et sièges sans coordonnées (ni P625, ni lieu P276 situé), 38 lieux sans coordonnées : ils ne pourront pas être placés sur la carte.
- **Ce qui trancherait :** Wikidata (P625, P276)
- **Action :** Compléter sur Wikidata ; liste détaillée produite par `etl:check` (2.5).
- **Suite (2.5) :** Listes détaillées tenues à jour dans [controle-automatique.md](controle-automatique.md), produit par `pnpm etl:check`.
- **Statut :** à vérifier

### AV-2-032 — Ottomans : prétendants et chefs de la maison impériale

- **Entité :** Ottomans (Q12560)
- **Constat :** Sans dates de règne, des prétendants (Cem Sultan, Musa Çelebi, İsa Çelebi) et des chefs de la maison après 1922 (Osman Fuad, Ertuğrul Osman) sont comptés comme souverains, car leur vie recoupe la période.
- **Ce qui trancherait :** Wikidata (qualificatifs P580/P582 sur P39) ; Bosworth
- **Action :** Ajouter les dates de règne sur Wikidata, ou écarter la fonction de chef de maison.
- **Statut :** à vérifier

## Textes et images (2.4)

### AV-2-033 — Marwân Ier compté parmi les Compagnons

- **Entité :** Marwân Ier (Q298577)
- **Constat :** Né vers 623, il était enfant du vivant du Prophète. Son statut de Compagnon est discuté. Ses images figuratives sont masquées par précaution (`overrides.yaml`).
- **Ce qui trancherait :** Ibn Hajar, _al-Isaba fi tamyiz al-Sahaba_ ; _Encyclopaedia of Islam_, art. « Marwan I »
- **Action :** Garder ou retirer l'entrée de `overrides.yaml`.
- **Suite (2.5) :** Décision du 2026-12-11 : Marwân reste dans la liste par précaution.
- **Statut :** validé

### AV-2-034 — Illustrations de batailles représentant des Compagnons

- **Entité :** Siffin (Q735876), al-Qadisiyya (Q836844), Dhat al-Sawari (Q1278576)
- **Constat :** Leurs illustrations (miniature du _Tarikhnama_ de Bal'ami, manuscrit du _Shahnameh_, illustration moderne) représentent probablement des Compagnons. Elles sont masquées par précaution (groupe `scene`). Les 582 illustrations de batailles n'ont pas été regardées une à une ; le relevé a porté sur les événements jusqu'en 680.
- **Ce qui trancherait :** Lecture des images sur Commons
- **Action :** Confirmer les trois cas ; relire les illustrations des événements où figurent des Compagnons ou des Ahl al-Bayt (Karbala, par exemple) quand elles apparaissent.
- **Suite (2.5) :** Décision du 2026-12-11 : les trois illustrations restent masquées ; les nouvelles illustrations d'événements de la période des Compagnons sont à relire quand elles apparaissent.
- **Statut :** validé

### AV-2-035 — Portée de « Ahl al-Bayt »

- **Entité :** décision 0005
- **Constat :** La liste retient le sens restreint (Ali, Fatima, al-Hassan, al-Hussein), pas l'ensemble des descendants du Prophète (chérifs : Idrissides, Saadiens, Alaouites, Fatimides selon leur revendication), dont les portraits restent affichés.
- **Ce qui trancherait :** Décision éditoriale
- **Action :** Confirmer le sens restreint, ou étendre la liste.
- **Suite (2.5) :** Décision du 2026-12-11 : sens restreint (Ali, Fatima, al-Hassan, al-Hussein).
- **Statut :** validé

### AV-2-036 — Entités sans résumé Wikipédia

- **Entité :** plusieurs
- **Constat :** 317 entités n'ont d'article dans aucune des trois langues : 231 batailles et sièges, 77 lieux, 9 souverains. Sans article français : 1 373 entités sur 3 317 ; sans article arabe : 1 240.
- **Ce qui trancherait :** Wikipédia (création ou liaison d'articles sur Wikidata)
- **Action :** Liste détaillée produite par `etl:check` (2.5) ; lier sur Wikidata les articles existants mais non reliés.
- **Suite (2.5) :** Listes détaillées tenues à jour dans [controle-automatique.md](controle-automatique.md), produit par `pnpm etl:check`.
- **Statut :** à vérifier

### AV-2-037 — Fichiers Commons introuvables

- **Entité :** plusieurs
- **Constat :** 33 fichiers cités sur Wikidata (P18, P41, P94, P109) sont absents de Commons ou sans licence lisible : l'image n'est pas chargée.
- **Ce qui trancherait :** Wikimedia Commons
- **Action :** Liste détaillée produite par `etl:check` (2.5) ; corriger le nom du fichier sur Wikidata.
- **Suite (2.5) :** Erreur de comptage en 2.4 : un même fichier, partagé par plusieurs entités, était compté plusieurs fois. Le contrôle automatique compte 0 image introuvable.
- **Statut :** corrigé

## Références et contrôle (2.5)

### AV-2-038 — Notices de sources.yaml à relire

- **Entité :** `data/curated/sources.yaml` (24 ouvrages et jeux de données)
- **Constat :** Les notices (auteur, titre, année, éditeur) ont été saisies de mémoire, sans ISBN ni pagination. Aucune citation précise n'est encore rattachée à une fiche.
- **Ce qui trancherait :** Catalogue d'une bibliothèque (BnF, WorldCat)
- **Action :** Relire chaque notice et compléter éditions et ISBN ; les citations avec volume et page viendront à l'étape 4.
- **Statut :** à vérifier

### AV-2-039 — Écarts entre Wikidata et les formes Cliopatria

- **Entité :** 16 dynasties
- **Constat :** Pour 16 dynasties, les formes de Cliopatria commencent ou finissent plus de 25 ans avant ou après les dates de Wikidata (Ghourides : 1011 contre 1152 ; Almoravides : 1147 contre 1205…). Les deux valeurs sont chargées dans `disputes`.
- **Ce qui trancherait :** Bosworth ; cartes historiques
- **Action :** Liste dans [controle-automatique.md](controle-automatique.md) ; pour chaque cas, retenir une date dans `overrides.yaml` avec sa source, ou garder l'écart comme débat.
- **Statut :** à vérifier

### AV-2-040 — Compagnons et proches du Prophète absents de la liste

- **Entité :** 45 personnes et la bataille de Kerbala (Q626058)
- **Constat :** `no_figurative_images` ne contenait que les huit personnes connues à l'étape 2. Les Compagnons ajoutés ensuite n'y étaient pas : une miniature de Fatima, un dessin d'al-Khansa et une image de Salman le Perse étaient publiés. L'illustration de Kerbala représente des proches du Prophète.
- **Correction (2026-12-21) :** relevé de toutes les personnes musulmanes de l'atlas nées avant 641 ; les 43 Compagnons et proches sont inscrits, avec ou sans image. Oqba ibn Nafi et Zaynab bint Ali, enfants du vivant du Prophète, le sont par précaution, comme Marwan Ier (AV-2-033). La photo d'un lieu (mosquée d'Amr, sanctuaire de Zaynab) est retirée avec le reste.
- **Reste ouvert :** les imams alides suivants (Ali Zayn al-Abidin, Jafar al-Sadiq, Ali al-Hadi) gardent leur image, selon le sens restreint retenu en AV-2-035.
- **Action :** inscrire tout nouveau Compagnon à la liste dès son ajout à l'atlas.
- **Statut :** corrigé
