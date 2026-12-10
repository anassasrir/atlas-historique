# 05 — Couverture de Cliopatria pour l'Atlas du monde musulman

Essai mené le 2026-12-10 sur `cliopatria.geojson` (dépôt `Seshat-Global-History-Databank/cliopatria`, version v0.2.2, licence **CC BY 4.0**). Scripts dans `scripts/spike/` :

```sh
node --max-old-space-size=4096 scripts/spike/coverage.mjs <chemin>/cliopatria.geojson
node --max-old-space-size=4096 scripts/spike/probe.mjs <chemin>/cliopatria.geojson
node --max-old-space-size=4096 scripts/spike/contemporary-extents.mjs <chemin>/cliopatria.geojson
```

## Résultat global

- 13 246 formes, 1 644 entités (12 869 formes `POLITY`, 377 `RELATION`).
- Champs par forme : `Name`, `FromYear`, `ToYear`, `Area`, `Type`, `Wikipedia`, `Wikidata`, `SeshatID`, `Components`, `MemberOf`.
- **Zone du monde musulman entre 610 et 2024 : 1 170 entités, toutes avec un identifiant Wikidata.** La correspondance avec Wikidata est donc déjà faite ; la table `geo-mapping.csv` ne servira qu'aux exceptions.
- **Granularité :** 314 années de changement entre 610 et 2024, un écart moyen de 4,5 ans et un maximum de 17 ans. Exemples :
  - Almoravides : 10 formes entre 1056 et 1205 ;
  - Ottomans : 142 formes, souvent un changement tous les 1 à 5 ans.
- Le type `RELATION` décrit déjà les liens de suzeraineté (« nominally subject to », « subject to », « alliance between »). Il alimente directement `territories.control` (`nominal`, `vassal`) et `overlord_id`.

## Dynasties témoins

| Dynastie                 | Cliopatria                                                                                                                                            | Années       | Formes | Remarque                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------ | -------------------------------------------- |
| État de Médine (622-632) | **absent**                                                                                                                                            |              |        | Forme à dessiner à la main                   |
| Rashidun                 | Q12490507                                                                                                                                             | 633 – 665    | 8      | Début à corriger (632)                       |
| Omeyyades                | Q8575586                                                                                                                                              | 656 – 756    | 15     | Bornes à vérifier (661-750)                  |
| Omeyyades de Cordoue     | émirat puis califat                                                                                                                                   | 757 – 1033   | 27     |                                              |
| Abbassides               | Q12536                                                                                                                                                | 750 – 1259   | 73     | Relations de souveraineté nominale présentes |
| Aghlabides               | Q207600                                                                                                                                               | 800 – 910    | 8      |                                              |
| Idrissides               | Q431575                                                                                                                                               | 793 – 979    | 4      | Peu de formes                                |
| Rostémides               | Q940123                                                                                                                                               | 778 – 910    | 1      | Une seule forme                              |
| Toulounides              |                                                                                                                                                       | 875 – 910    | 2      | Ikhchidides **absents**                      |
| Fatimides                | Q160307                                                                                                                                               | 911 – 1176   | 20     |                                              |
| Zirides                  | Q205718                                                                                                                                               | 1056 – 1151  | 2      | Période 972-1056 absente                     |
| Samanides                | Q12150341                                                                                                                                             | 886 – 999    | 25     |                                              |
| Bouyides                 | Q273874                                                                                                                                               | 644 – 1055   | 14     |                                              |
| Ghaznévides              | Q249578                                                                                                                                               | 962 – 1209   | 15     |                                              |
| Almoravides              | Q75613                                                                                                                                                | 1056 – 1205  | 10     | Fin à vérifier (1147, puis Banu Ghaniya)     |
| Almohades                | Q199688                                                                                                                                               | 1139 – 1259  | 14     |                                              |
| Seldjoukides             | Q3708255, Q3708094                                                                                                                                    | 990 – 1201   | 20     |                                              |
| Ayyoubides               | Q180114                                                                                                                                               | 1177 – 1249  | 14     |                                              |
| Mamelouks                | Q282428                                                                                                                                               | 1210 – 1518  | 24     |                                              |
| Hafsides                 | Q752662                                                                                                                                               | 1236 – 1571  | 12     |                                              |
| Mérinides                | Q582861                                                                                                                                               | 1250 – 1467  | 7      |                                              |
| Nasrides                 | Q238445                                                                                                                                               | jusqu'à 1492 |        | Taïfas présentes (une vingtaine)             |
| Ottomans                 | Q12560                                                                                                                                                | 1305 – 1923  | 142    |                                              |
| Timourides               | Q484195                                                                                                                                               | 1375 – 1528  | 32     |                                              |
| Safavides                | Q161205                                                                                                                                               | 1502 – 1737  | 31     |                                              |
| Moghols                  | Q33296                                                                                                                                                | 1529 – 1858  | 51     |                                              |
| Sultanat de Delhi        | Q229411                                                                                                                                               | 1210 – 1528  | 40     |                                              |
| Empire du Mali           | Q184536                                                                                                                                               | dès 1236     |        |                                              |
| Songhaï                  | Q202687                                                                                                                                               | 1463 – 1608  | 7      |                                              |
| Saadiens                 | Q1136188                                                                                                                                              | 1556 – 1669  | 7      |                                              |
| Alaouites (Maroc)        | Q12183875 puis Q1028                                                                                                                                  | 1670 – 2024  | 19     |                                              |
| Périphéries              | Kanem, Bornou, Sokoto, Adal, Malacca, Aceh, Mataram, Brunei, Bengale, Bahmanides, Qarakhanides, Khwarazm, Ilkhanat, Horde d'or, Hamdanides, Ghourides |              |        | Présents                                     |

## Manques et anomalies

1. **610-632 :** l'État de Médine n'existe pas. Il faut une forme manuelle dans `data/curated/geo-overrides/`.
2. **Dynasties absentes ou trop pauvres :**
   - Ikhchidides absents ;
   - Rostémides et Zirides avec une ou deux formes ;
   - Oman, Kilwa et Zanzibar à vérifier, la recherche n'a rien donné de fiable.
3. **Bornes approximatives :** Rashidun, Omeyyades et Almoravides. Les dates des fiches viennent de Wikidata, et les écarts avec les formes vont dans `disputes`.
4. **Période contemporaine, peu fiable :**
   - **Sahara occidental :** ni rattaché au Maroc (sa forme s'arrête à 27,7° N) ni entité propre. La zone est vide entre 1976 et 2024.
   - **Palestine :** une seule forme « Palestinians » en 1948 ; la Cisjordanie semble rester dans la forme de la Jordanie jusqu'en 2024 (emprise jusqu'à 34,9° E).
   - **Pakistan :** son emprise va jusqu'à 90° E après 1971, ce qui laisse penser que le Bangladesh y est encore inclus.
   - **Cachemire :** pas de découpage après 1947.
   - **Chypre-Nord :** présente.

## Conclusion

**On poursuit avec Cliopatria comme source principale pour 610-1924.** La couverture est bonne, l'identifiant Wikidata est natif, la granularité suffit et la licence CC BY 4.0 ne demande qu'une attribution.

Pour la période contemporaine, Cliopatria ne suffit pas :

- après 1886, base CShapes 2.0 (jusqu'en 2019, CC BY-NC-SA) ;
- puis des formes de 2020 à aujourd'hui et des zones contestées dessinées à la main, selon la décision 0005.
