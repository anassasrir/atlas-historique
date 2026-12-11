# Contrôle automatique des données

Rapport produit par `pnpm etl:check` à partir de `data/build/`. Ne pas modifier à la main :
le relancer après le pipeline. Les cas relus à la main sont dans les fichiers `etape-N.md`.

## Bilan

- Manques bloquants (dynasties témoins) : aucun
- Dynasties : 48, souverains : 579, batailles et sièges : 1604, lieux : 1137
- Dates disputées : 18
- Sans résumé Wikipédia : 330 entités (FR 1400, EN 464, AR 1268)
- Sans nom français : 84 souverains, 811 batailles, 135 lieux
- Sans nom arabe : 53 souverains, 862 batailles, 273 lieux
- Sans position : 105 batailles et lieux
- Images introuvables sur Commons : 0

## Dynasties

| Dynastie | Témoin | Formes | Souverains | Résumé FR | EN | AR | Périodes sans forme |
| --- | --- | --- | --- | --- | --- | --- | --- |
| rashidun | oui | 8 | 5 | oui | oui | oui |  |
| omeyyades | oui | 15 | 14 | oui | oui | oui |  |
| emirat-de-cordoue |  | 18 | 12 | oui | oui | oui |  |
| califat-de-cordoue |  | 9 | 12 | oui | oui | oui |  |
| abbassides | oui | 39 | 43 | oui | oui | oui | 970-1201 |
| aghlabides | oui | 8 | 11 | oui | oui | oui |  |
| idrissides | oui | 4 | 13 | oui | oui | oui | 936-946 |
| rostemides |  | 1 | 6 | oui | oui | oui |  |
| toulounides |  | 2 | 3 | oui | oui | oui |  |
| fatimides | oui | 20 | 14 | oui | oui | oui |  |
| zirides |  | 2 | 6 | oui | oui | oui |  |
| samanides |  | 12 | 11 | **non** | oui | oui |  |
| bouyides |  | 8 | 17 | oui | oui | oui | 947-969 |
| hamdanides |  | 7 | 2 | oui | oui | oui |  |
| ghaznevides |  | 15 | 17 | oui | oui | oui | 1192-1201 |
| qarakhanides |  | 18 | 2 | oui | oui | oui |  |
| almoravides | oui | 10 | 8 | oui | oui | oui |  |
| almohades | oui | 14 | 13 | oui | oui | oui |  |
| seldjoukides | oui | 20 | 18 | oui | oui | oui |  |
| khwarazmchahs |  | 11 | 7 | oui | oui | oui |  |
| ghourides |  | 6 | 1 | oui | oui | oui |  |
| ayyoubides | oui | 9 | 11 | oui | oui | oui |  |
| mamelouks | oui | 17 | 30 | oui | oui | oui |  |
| mamelouks-de-delhi |  | 7 | 12 | oui | oui | oui |  |
| sultanat-de-delhi | oui | 27 | 21 | oui | oui | oui |  |
| hafsides |  | 12 | 28 | oui | oui | oui | 1352-1362 |
| merinides | oui | 7 | 23 | oui | oui | oui |  |
| wattassides |  | 8 | 6 | oui | oui | oui |  |
| nasrides | oui | 14 | 4 | oui | oui | oui |  |
| ilkhanat |  | 4 | 1 | oui | oui | oui |  |
| horde-d-or |  | 16 | **0** | oui | oui | oui | 1363-1384 |
| ottomans | oui | 135 | 43 | oui | oui | oui |  |
| timourides |  | 19 | 1 | oui | oui | oui |  |
| safavides | oui | 31 | 11 | oui | oui | oui |  |
| moghols | oui | 51 | 20 | oui | oui | oui |  |
| bahmanides |  | 5 | 7 | oui | oui | oui |  |
| sultanat-du-bengale |  | 10 | 12 | oui | oui | oui |  |
| empire-du-mali | oui | 8 | 1 | oui | oui | oui |  |
| songhai | oui | 7 | 1 | oui | oui | oui |  |
| kanem-bornou |  | 12 | **0** | oui | oui | oui |  |
| sultanat-d-adal |  | 6 | 9 | oui | oui | oui |  |
| califat-de-sokoto |  | 8 | 12 | oui | oui | oui |  |
| saadiens | oui | 7 | 15 | oui | oui | oui |  |
| alaouites | oui | 11 | 24 | oui | oui | oui |  |
| sultanat-de-malacca |  | 3 | 7 | oui | oui | oui |  |
| sultanat-d-aceh |  | 12 | 35 | oui | oui | oui |  |
| sultanat-de-brunei |  | 19 | 25 | oui | oui | oui |  |
| sultanat-de-mataram |  | 6 | 8 | oui | oui | oui |  |

## Dates disputées

Chargées dans la table `disputes` ; la fiche de la dynastie affichera les variantes et leurs sources.

| Dynastie | Champ | Variantes | Note |
| --- | --- | --- | --- |
| rostemides ([Q940123](https://www.wikidata.org/wiki/Q940123)) | start_year | 767 (wikidata), 777 (wikidata) |  |
| zirides ([Q205718](https://www.wikidata.org/wiki/Q205718)) | start_year | 972 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| samanides ([Q12150341](https://www.wikidata.org/wiki/Q12150341)) | start_year | 819 (wikidata), 886 (cliopatria) | Les formes de Cliopatria commencent en 886. |
| hamdanides ([Q837187](https://www.wikidata.org/wiki/Q837187)) | start_year | 890 (wikidata), 936 (cliopatria) | Les formes de Cliopatria commencent en 936. |
| qarakhanides ([Q494354](https://www.wikidata.org/wiki/Q494354)) | end_year | 1212 (wikidata), 1138 (cliopatria) | Les formes de Cliopatria finissent en 1138. |
| almoravides ([Q75613](https://www.wikidata.org/wiki/Q75613)) | end_year | 1147 (wikidata), 1205 (cliopatria) | Les formes de Cliopatria finissent en 1205. |
| seldjoukides ([Q3708094](https://www.wikidata.org/wiki/Q3708094)) | start_year | 1037 (wikidata), 990 (cliopatria) | Les formes de Cliopatria commencent en 990. |
| ghourides ([Q199443](https://www.wikidata.org/wiki/Q199443)) | start_year | 1011 (wikidata), 1152 (cliopatria) | Les formes de Cliopatria commencent en 1152. |
| ayyoubides ([Q180114](https://www.wikidata.org/wiki/Q180114)) | end_year | 1250 (bosworth-nid), 1341 (wikidata) | Fin du sultanat d'Égypte (assassinat de Turanshah). La branche de Hama, vassale des Mamelouks, dure jusqu'en 1341 (AV-2-002). |
| merinides ([Q582861](https://www.wikidata.org/wiki/Q582861)) | start_year | 1215 (wikidata), 1250 (cliopatria) | Les formes de Cliopatria commencent en 1250. |
| ilkhanat ([Q178084](https://www.wikidata.org/wiki/Q178084)) | start_year | 1256 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| horde-d-or ([Q79965](https://www.wikidata.org/wiki/Q79965)) | start_year | 1243 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| bahmanides ([Q374521](https://www.wikidata.org/wiki/Q374521)) | end_year | 1527 (wikidata), 1491 (cliopatria) | Les formes de Cliopatria finissent en 1491. |
| sultanat-du-bengale ([Q4083686](https://www.wikidata.org/wiki/Q4083686)) | end_year | 1576 (wikidata), 1533 (cliopatria) | Les formes de Cliopatria finissent en 1533. |
| empire-du-mali ([Q184536](https://www.wikidata.org/wiki/Q184536)) | end_year | 1670 (wikidata), 1611 (cliopatria) | Les formes de Cliopatria finissent en 1611. |
| kanem-bornou ([Q1139762](https://www.wikidata.org/wiki/Q1139762)) | start_year | 1100 (wikidata), 1072 (cliopatria) | Les formes de Cliopatria commencent en 1072. |
| saadiens ([Q1136188](https://www.wikidata.org/wiki/Q1136188)) | start_year | 1510 (bosworth-nid), 1549 (wikidata), 1556 (cliopatria) | Proclamation au Souss ; Wikidata retient 1549, prise de Fès (AV-2-003). Les formes de Cliopatria commencent en 1556. |
| alaouites ([Q1129036](https://www.wikidata.org/wiki/Q1129036)) | start_year | 1631 (bosworth-nid), 1666 (wikidata), 1670 (cliopatria) | Pouvoir au Tafilalet ; sur tout le Maroc à partir de la prise de Fès (1666) et de Marrakech (1668), date retenue par Wikidata (AV-2-003). Les formes de Cliopatria commencent en 1670. |

## Batailles et lieux sans position

- [Q22690035](https://www.wikidata.org/wiki/Q22690035) bataille d'al-Qarn (bataille)
- [Q4870393](https://www.wikidata.org/wiki/Q4870393) bataille de Balanjar (bataille)
- [Q1264833](https://www.wikidata.org/wiki/Q1264833) Battle of Dulu (bataille)
- [Q22949292](https://www.wikidata.org/wiki/Q22949292) bataille de Hama (bataille)
- [Q23710152](https://www.wikidata.org/wiki/Q23710152) Battle of Blood Lake (bataille)
- [Q61138213](https://www.wikidata.org/wiki/Q61138213) Battle of Rekha (bataille)
- [Q4870395](https://www.wikidata.org/wiki/Q4870395) bataille de Balanjar (bataille)
- [Q4870396](https://www.wikidata.org/wiki/Q4870396) bataille de Balanjar (bataille)
- [Q139761114](https://www.wikidata.org/wiki/Q139761114) Siege of Sozopetra (bataille)
- [Q140357841](https://www.wikidata.org/wiki/Q140357841) Battle of Kibyrrhaiotai coast (bataille)
- [Q136446347](https://www.wikidata.org/wiki/Q136446347) Siege of Bhatiya (bataille)
- [Q130642054](https://www.wikidata.org/wiki/Q130642054) Battle of Diyarbakır (bataille)
- [Q119185133](https://www.wikidata.org/wiki/Q119185133) Battle of Al Rahlayn (bataille)
- [Q120354966](https://www.wikidata.org/wiki/Q120354966) Battle of Botori (bataille)
- [Q141478276](https://www.wikidata.org/wiki/Q141478276) Battle of Malham and Sulaysil (bataille)
- [Q4870985](https://www.wikidata.org/wiki/Q4870985) Battle of Ertsukhi (bataille)
- [Q136497695](https://www.wikidata.org/wiki/Q136497695) Battle of Batawa (bataille)
- [Q31199061](https://www.wikidata.org/wiki/Q31199061) Q31199061 (bataille)
- [Q52257000](https://www.wikidata.org/wiki/Q52257000) Battle of Romhány (bataille)
- [Q52775547](https://www.wikidata.org/wiki/Q52775547) Battle of the Seesaw (bataille)
- [Q54352953](https://www.wikidata.org/wiki/Q54352953) Q54352953 (bataille)
- [Q117621513](https://www.wikidata.org/wiki/Q117621513) bataille d'Angad (bataille)
- [Q12866500](https://www.wikidata.org/wiki/Q12866500) Battle of Maltakva (bataille)
- [Q12880453](https://www.wikidata.org/wiki/Q12880453) Battle of Agios Vlasios (bataille)
- [Q13565998](https://www.wikidata.org/wiki/Q13565998) bataille de Sharon (bataille)
- [Q16841208](https://www.wikidata.org/wiki/Q16841208) bataille de Hareira and Sheria (bataille)
- [Q16934180](https://www.wikidata.org/wiki/Q16934180) bataille de Tel el Khuweilfe (bataille)
- [Q20526633](https://www.wikidata.org/wiki/Q20526633) Battle of Slunj (bataille)
- [Q111784462](https://www.wikidata.org/wiki/Q111784462) Battle of Jalowaz (bataille)
- [Q4872380](https://www.wikidata.org/wiki/Q4872380) Battle of Simnitza (bataille)
- [Q4872398](https://www.wikidata.org/wiki/Q4872398) bataille de Smilevo (bataille)
- [Q4872528](https://www.wikidata.org/wiki/Q4872528) bataille de Tell 'Asur (bataille)
- [Q6060342](https://www.wikidata.org/wiki/Q6060342) Battle of the Jałomica River (bataille)
- [Q130283806](https://www.wikidata.org/wiki/Q130283806) Battle of Hannik (bataille)
- [Q130641228](https://www.wikidata.org/wiki/Q130641228) Battle of Qarahamid (1510 ) (bataille)
- [Q1995601](https://www.wikidata.org/wiki/Q1995601) Battle of Dilman (bataille)
- [Q2237751](https://www.wikidata.org/wiki/Q2237751) bataille de Rovine (bataille)
- [Q131934896](https://www.wikidata.org/wiki/Q131934896) siège de Benambre (bataille)
- [Q700880](https://www.wikidata.org/wiki/Q700880) bataille de Dubravnica (bataille)
- [Q835180](https://www.wikidata.org/wiki/Q835180) bataille de Wofla (bataille)
- [Q136702627](https://www.wikidata.org/wiki/Q136702627) Siege of Sarai (bataille)
- [Q137662205](https://www.wikidata.org/wiki/Q137662205) Siege of Mytilene (bataille)
- [Q1120842](https://www.wikidata.org/wiki/Q1120842) Battle of Krasno (bataille)
- [Q1296769](https://www.wikidata.org/wiki/Q1296769) Battle of Sânandrei (bataille)
- [Q1414195](https://www.wikidata.org/wiki/Q1414195) bataille de Dimbos (bataille)
- [Q3401311](https://www.wikidata.org/wiki/Q3401311) Battle of Leskovac (bataille)
- [Q4069868](https://www.wikidata.org/wiki/Q4069868) Battle of Arpachai (bataille)
- [Q4870686](https://www.wikidata.org/wiki/Q4870686) Battle of Cenei (bataille)
- [Q4870952](https://www.wikidata.org/wiki/Q4870952) Battle of El Burj (bataille)
- [Q4871471](https://www.wikidata.org/wiki/Q4871471) Battle of Kokovo (bataille)
- [Q4677280](https://www.wikidata.org/wiki/Q4677280) Action of 18 May 1657 (bataille)
- [Q4677333](https://www.wikidata.org/wiki/Q4677333) Battle of Nauplia (bataille)
- [Q16330219](https://www.wikidata.org/wiki/Q16330219) Battle of Patras (1822) (bataille)
- [Q136483678](https://www.wikidata.org/wiki/Q136483678) Battle of Lekarawa (bataille)
- [Q136483682](https://www.wikidata.org/wiki/Q136483682) Battle of Dimurwa (bataille)
- [Q118900298](https://www.wikidata.org/wiki/Q118900298) Battle of Sangrana (bataille)
- [Q131360015](https://www.wikidata.org/wiki/Q131360015) Battle of Burmi (bataille)
- [Q116345741](https://www.wikidata.org/wiki/Q116345741) bataille de Tednest (bataille)
- [Q135741959](https://www.wikidata.org/wiki/Q135741959) Battle of Sembulan (bataille)
- [Q108030121](https://www.wikidata.org/wiki/Q108030121) Siege of Hubat (bataille)
- [Q112871976](https://www.wikidata.org/wiki/Q112871976) Siege of Mukha (bataille)
- [Q114607967](https://www.wikidata.org/wiki/Q114607967) Battle of Hubat (bataille)
- [Q61984210](https://www.wikidata.org/wiki/Q61984210) bataille du mont Negrón (bataille)
- [Q61984258](https://www.wikidata.org/wiki/Q61984258) Combat de Samsa (bataille)
- [Q107349282](https://www.wikidata.org/wiki/Q107349282) bataille d'Agueddin (bataille)
- [Q1374114](https://www.wikidata.org/wiki/Q1374114) bataille d'Artah (bataille)
- [Q68169717](https://www.wikidata.org/wiki/Q68169717) Hashimiyya (lieu)
- [Q7856199](https://www.wikidata.org/wiki/Q7856199) Fîrouz-Kôh (lieu)
- [Q477152](https://www.wikidata.org/wiki/Q477152) Saraï (lieu)
- [Q1061338](https://www.wikidata.org/wiki/Q1061338) Sarai Berke (lieu)
- [Q3342340](https://www.wikidata.org/wiki/Q3342340) Njimi (lieu)
- [Q12184223](https://www.wikidata.org/wiki/Q12184223) El Baten (lieu)
- [Q3446210](https://www.wikidata.org/wiki/Q3446210) royaume de Pampelune (lieu)
- [Q3960268](https://www.wikidata.org/wiki/Q3960268) Siffin (lieu)
- [Q31306343](https://www.wikidata.org/wiki/Q31306343) Ajnadayn (lieu)
- [Q651082](https://www.wikidata.org/wiki/Q651082) Balanjar (lieu)
- [Q12195000](https://www.wikidata.org/wiki/Q12195000) Q12195000 (lieu)
- [Q17008430](https://www.wikidata.org/wiki/Q17008430) Wei Zhou (lieu)
- [Q28716383](https://www.wikidata.org/wiki/Q28716383) Wadi al-Zahir (lieu)
- [Q13054367](https://www.wikidata.org/wiki/Q13054367) Q13054367 (lieu)
- [Q26890](https://www.wikidata.org/wiki/Q26890) Debal (lieu)
- [Q12868351](https://www.wikidata.org/wiki/Q12868351) Rekha (lieu)
- [Q21082072](https://www.wikidata.org/wiki/Q21082072) Dayr al-Jathaliq (lieu)
- [Q18280896](https://www.wikidata.org/wiki/Q18280896) Sozopetra (lieu)
- [Q1740801](https://www.wikidata.org/wiki/Q1740801) Cibyrrhéotes (lieu)
- [Q5285024](https://www.wikidata.org/wiki/Q5285024) Diyar Bakr (lieu)
- [Q11904614](https://www.wikidata.org/wiki/Q11904614) Al-Dāmūs (lieu)
- [Q4165357](https://www.wikidata.org/wiki/Q4165357) Arabie orientale (lieu)
- [Q2920405](https://www.wikidata.org/wiki/Q2920405) Saingilo (lieu)
- [Q2849245](https://www.wikidata.org/wiki/Q2849245) plaine de l'Angad (lieu)
- [Q12866493](https://www.wikidata.org/wiki/Q12866493) Maltakva (lieu)
- [Q125127814](https://www.wikidata.org/wiki/Q125127814) Commune of Aghios Vlassios (lieu)
- [Q353608](https://www.wikidata.org/wiki/Q353608) Ștefănești (lieu)
- [Q5648756](https://www.wikidata.org/wiki/Q5648756) gorge d'Hanna (lieu)
- [Q15580346](https://www.wikidata.org/wiki/Q15580346) Lower Danubian Plain (lieu)
- [Q12046593](https://www.wikidata.org/wiki/Q12046593) bassin du Danube (lieu)
- [Q3276835](https://www.wikidata.org/wiki/Q3276835) Maghreb Al Aqsa (lieu)
- [Q136457721](https://www.wikidata.org/wiki/Q136457721) Bornu (lieu)
- [Q31787108](https://www.wikidata.org/wiki/Q31787108) Sangrana (lieu)
- [Q111942882](https://www.wikidata.org/wiki/Q111942882) Mbormi Battle Ground (lieu)
- [Q28885843](https://www.wikidata.org/wiki/Q28885843) Tednest (lieu)
- [Q61113555](https://www.wikidata.org/wiki/Q61113555) Q61113555 (lieu)
- [Q108240443](https://www.wikidata.org/wiki/Q108240443) Hubat (lieu)
- [Q456555](https://www.wikidata.org/wiki/Q456555) amba (lieu)
- [Q2864770](https://www.wikidata.org/wiki/Q2864770) Artah (lieu)

## Images introuvables sur Commons

