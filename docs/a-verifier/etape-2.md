# Étape 2 — données à vérifier

Cas repérés pendant le pipeline de données (v0.2.0). Format et statuts : [README](README.md).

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
- **Action :** Choisir la borne affichée (1250 pour l'Égypte, en signalant Hama) ; correction par `overrides.yaml` en 2.5, écart versé dans `disputes`.
- **Statut :** à vérifier

### AV-2-003 — Q12183875 est l'Empire chérifien, pas la dynastie alaouite

- **Entité :** Empire chérifien (Q12183875)
- **Constat :** L'identifiant utilisé par Cliopatria désigne l'État marocain 1510-1912 (Saadiens puis Alaouites), pas la dynastie alaouite. Le slug a été renommé `empire-cherifien` ; ses souverains mêlent donc Saadiens et Alaouites.
- **Ce qui trancherait :** Wikidata (dynastie alaouite, à identifier) ; Cliopatria
- **Action :** Décider s'il faut une fiche « Alaouites » distincte (dynastie) en plus de l'État.
- **Statut :** à vérifier

### AV-2-004 — État de Médine (622-632) sans forme

- **Entité :** État de Médine (pas d'entrée Cliopatria)
- **Constat :** Cliopatria commence avec les Rashidun en 633 : rien entre l'Hégire et 632.
- **Ce qui trancherait :** Une carte historique citée (par ex. Kennedy, _An Historical Atlas of Islam_)
- **Action :** Tracer une forme manuelle (jeu `manual`, confiance faible) avec sa source, et créer l'entité.
- **Statut :** à vérifier

### AV-2-005 — Mérinides : un seul souverain

- **Entité :** Mérinides (Q582861), fonction « sultan of Morocco » (Q14566713)
- **Constat :** La fonction est partagée par quatre dynasties et filtrée par années ; la plupart des sultans mérinides n'ont pas de dates de règne sur cette fonction, donc ils sont écartés.
- **Ce qui trancherait :** Wikidata (qualificatifs P580/P582 sur P39) ; Bosworth
- **Action :** Ajouter les dates de règne sur Wikidata, ou une fonction propre (« Marinid sultan ») à `ruler-positions.csv`.
- **Statut :** à vérifier

### AV-2-006 — Ilkhanat : un seul titulaire de « Ilkhan »

- **Entité :** Ilkhanat (Q178084), fonction « Ilkhan » (Q3796438)
- **Constat :** Seul un khan porte la fonction sur Wikidata.
- **Ce qui trancherait :** Wikidata
- **Action :** Compléter P39 sur Wikidata pour les ilkhans, ou trouver une autre fonction.
- **Statut :** à vérifier

## Dynasties sans souverain

Aucune fonction de souverain trouvée sur Wikidata (ni « juridiction » P1001, ni nom de fonction reconnaissable, ni chef d'État P35). Pour chacune : trouver la fonction (ex. « Aghlabid emir ») et l'ajouter à `data/curated/ruler-positions.csv`, ou compléter Wikidata.

### AV-2-007 — Aghlabides : aucun souverain

- **Entité :** Aghlabides (Q207600), 800-909
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-008 — Idrissides : aucun souverain

- **Entité :** Idrissides (Q431575), 788-974
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-009 — Rostémides : aucun souverain

- **Entité :** Rostémides (Q940123), 767-909
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-010 — Toulounides : aucun souverain

- **Entité :** Toulounides (Q726798), 868-905
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-011 — Zirides : aucun souverain

- **Entité :** Zirides (Q205718), 972-1148
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-012 — empire samanide : aucun souverain

- **Entité :** empire samanide (Q12150341), 819-999
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-013 — Bouyides : aucun souverain

- **Entité :** Bouyides (Q273874), 934-1062
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-014 — Hamdanides : aucun souverain

- **Entité :** Hamdanides (Q837187), 890-1004
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-015 — Qarakhanides : aucun souverain

- **Entité :** Qarakhanides (Q494354), 840-1212
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-016 — Almoravides : aucun souverain

- **Entité :** Almoravides (Q75613), 1040-1147
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-017 — Ghorides : aucun souverain

- **Entité :** Ghorides (Q199443), 1011-1215
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-018 — Hafsides : aucun souverain

- **Entité :** Hafsides (Q752662), 1229-1574
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-019 — Horde d'or : aucun souverain

- **Entité :** Horde d'or (Q79965), 1243-1502
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-020 — Empire timouride : aucun souverain

- **Entité :** Empire timouride (Q484195), 1370-1507
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-021 — Séfévides : aucun souverain

- **Entité :** Séfévides (Q161205), 1501-1736
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-022 — Sultanat bahmanide : aucun souverain

- **Entité :** Sultanat bahmanide (Q374521), 1347-1527
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-023 — sultanat du Bengale : aucun souverain

- **Entité :** sultanat du Bengale (Q4083686), 1352-1576
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-024 — Empire songhaï : aucun souverain

- **Entité :** Empire songhaï (Q202687), 1464-1591
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-025 — Royaume du Kanem-Bornou : aucun souverain

- **Entité :** Royaume du Kanem-Bornou (Q1139762), 1100-1900
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-026 — Adal : aucun souverain

- **Entité :** Adal (Q2365048), 1415-1577
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-027 — Empire de Sokoto : aucun souverain

- **Entité :** Empire de Sokoto (Q600524), 1804-1903
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

### AV-2-028 — Empire de Brunei : aucun souverain

- **Entité :** Empire de Brunei (Q887803), 1368-1888
- **Constat :** Aucune fonction de souverain liée à la dynastie sur Wikidata.
- **Ce qui trancherait :** Wikidata ; Bosworth, _The New Islamic Dynasties_
- **Action :** Trouver la fonction de souverain et l'ajouter à `ruler-positions.csv` (ou créer P1001 sur Wikidata).
- **Statut :** à vérifier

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
- **Statut :** à vérifier

### AV-2-031 — Événements et lieux sans position

- **Entité :** plusieurs
- **Constat :** 65 batailles et sièges sans coordonnées (ni P625, ni lieu P276 situé), 38 lieux sans coordonnées : ils ne pourront pas être placés sur la carte.
- **Ce qui trancherait :** Wikidata (P625, P276)
- **Action :** Compléter sur Wikidata ; liste détaillée produite par `etl:check` (2.5).
- **Statut :** à vérifier
