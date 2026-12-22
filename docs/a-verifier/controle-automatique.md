# Contrôle automatique des données

Rapport produit par `pnpm etl:check` à partir de `data/build/`. Ne pas modifier à la main :
le relancer après le pipeline. Les cas relus à la main sont dans les fichiers `etape-N.md`.

## Bilan

- Manques bloquants (dynasties témoins) : aucun
- Dynasties : 1682, souverains : 6535, batailles et sièges : 6802, lieux : 5685
- Dates disputées : 723
- Dynasties aux formes prolongées après leur date de fin : 427
- Sans résumé Wikipédia : 1660 entités (FR 5648, EN 2177, AR 9455)
- Sans nom français : 287 souverains, 2802 batailles, 692 lieux
- Sans nom arabe : 1346 souverains, 5020 batailles, 2063 lieux
- Sans position : 590 batailles et lieux
- Images introuvables sur Commons : 3

## Dynasties

| Dynastie | Témoin | Formes | Souverains | Résumé FR | EN | AR | Périodes sans forme |
| --- | --- | --- | --- | --- | --- | --- | --- |
| rashidun | oui | 9 | 5 | oui | oui | oui |  |
| omeyyades | oui | 17 | 14 | oui | oui | oui |  |
| emirat-de-cordoue |  | 19 | 12 | oui | oui | oui |  |
| califat-de-cordoue |  | 10 | 12 | oui | oui | oui |  |
| abbassides | oui | 41 | 43 | oui | oui | oui | 970-1201 |
| aghlabides | oui | 9 | 11 | oui | oui | oui |  |
| idrissides | oui | 6 | 13 | oui | oui | oui | 936-946 |
| rostemides |  | 2 | 6 | oui | oui | oui |  |
| toulounides |  | 3 | 3 | oui | oui | oui |  |
| fatimides | oui | 20 | 14 | oui | oui | oui |  |
| zirides |  | 3 | 6 | oui | oui | oui |  |
| samanides |  | 12 | 11 | **non** | oui | oui |  |
| bouyides |  | 8 | 17 | oui | oui | oui | 947-969 |
| hamdanides |  | 8 | 2 | oui | oui | oui |  |
| ghaznevides |  | 15 | 17 | oui | oui | oui | 1192-1201 |
| qarakhanides |  | 18 | 2 | oui | oui | oui |  |
| almoravides | oui | 11 | 8 | oui | oui | oui |  |
| almohades | oui | 14 | 13 | oui | oui | oui |  |
| seldjoukides | oui | 21 | 18 | oui | oui | oui |  |
| khwarazmchahs |  | 12 | 7 | oui | oui | oui |  |
| ghourides |  | 6 | 1 | oui | oui | oui |  |
| ayyoubides | oui | 11 | 29 | oui | oui | oui |  |
| mamelouks | oui | 18 | 28 | oui | oui | oui |  |
| mamelouks-de-delhi |  | 8 | 11 | oui | oui | oui |  |
| sultanat-de-delhi | oui | 32 | 4 | oui | oui | oui |  |
| hafsides |  | 12 | 28 | oui | oui | oui | 1352-1362 |
| merinides | oui | 8 | 23 | oui | oui | oui |  |
| wattassides |  | 9 | 6 | oui | oui | oui |  |
| nasrides | oui | 14 | 4 | oui | oui | oui |  |
| ilkhanat |  | 5 | 2 | oui | oui | oui |  |
| horde-d-or |  | 21 | **0** | oui | oui | oui |  |
| ottomans | oui | 143 | 43 | oui | oui | oui |  |
| timourides |  | 20 | 1 | oui | oui | oui |  |
| safavides | oui | 32 | 11 | oui | oui | oui |  |
| moghols | oui | 52 | 20 | oui | oui | oui |  |
| bahmanides |  | 5 | 7 | oui | oui | oui |  |
| sultanat-du-bengale |  | 11 | 12 | oui | oui | oui |  |
| empire-du-mali | oui | 8 | 3 | oui | oui | oui |  |
| songhai | oui | 9 | 1 | oui | oui | oui |  |
| kanem-bornou |  | 12 | **0** | oui | oui | oui |  |
| sultanat-d-adal |  | 7 | 9 | oui | oui | oui |  |
| califat-de-sokoto |  | 9 | 12 | oui | oui | oui |  |
| saadiens | oui | 10 | 15 | oui | oui | oui |  |
| alaouites | oui | 13 | 24 | oui | oui | oui |  |
| sultanat-de-malacca |  | 3 | 7 | oui | oui | oui |  |
| sultanat-d-aceh |  | 13 | 35 | oui | oui | oui |  |
| sultanat-de-brunei |  | 20 | 25 | oui | oui | oui |  |
| sultanat-de-mataram |  | 6 | 8 | oui | oui | oui |  |
| emirat-de-nekor |  | 5 | **0** | oui | oui | oui |  |
| fihrides |  | 4 | **0** | oui | oui | oui |  |
| berghouata |  | 5 | **0** | oui | oui | oui |  |
| chirvanchahs |  | 16 | **0** | oui | oui | oui | 840-865, 1085-1125, 1236-1343, 1385-1414 |
| emirat-de-crete |  | 1 | **0** | oui | oui | oui |  |
| emirat-de-sicile |  | 10 | **0** | **non** | oui | oui | 911-959 |
| saffarides |  | 11 | **0** | oui | oui | oui |  |
| habbarides |  | 12 | **0** | oui | oui | oui |  |
| alides-du-tabaristan |  | 8 | **0** | oui | oui | oui | 911-921 |
| sajides |  | 3 | **0** | oui | oui | oui |  |
| qarmates |  | 3 | **0** | oui | oui | oui |  |
| ziyarides |  | 2 | **0** | oui | oui | oui |  |
| taifa-de-grenade |  | 7 | **0** | oui | oui | oui |  |
| taifa-de-seville |  | 6 | **0** | oui | oui | oui |  |
| taifa-de-saragosse |  | 9 | **0** | oui | oui | oui |  |
| taifa-de-tolede |  | 9 | **0** | oui | oui | oui |  |
| taifa-de-badajoz |  | 10 | **0** | oui | oui | oui | 1094-1146 |
| taifa-de-valence |  | 8 | **0** | oui | oui | oui | 1066-1084, 1099-1146, 1152-1235 |
| taifa-de-denia |  | 10 | **0** | oui | oui | oui | 1126-1146, 1152-1235 |
| taifa-d-almeria |  | 5 | **0** | oui | oui | oui |  |
| taifa-de-cordoue |  | 3 | **0** | oui | oui | oui | 1072-1146 |
| taifa-de-murcie |  | 6 | **0** | oui | oui | oui | 1034-1065, 1085-1146, 1177-1235 |
| uqaylides |  | 5 | **0** | oui | oui | oui |  |
| hammadides |  | 5 | 1 | oui | oui | oui |  |
| tekrour |  | 3 | **0** | oui | oui | oui |  |
| sulayhides |  | 1 | **0** | oui | oui | oui |  |
| najahides |  | 6 | **0** | oui | oui | oui |  |
| uyunides |  | 2 | 5 | **non** | oui | oui |  |
| zurayides |  | 1 | **0** | oui | oui | oui |  |
| sultanat-de-roum |  | 16 | **0** | oui | oui | oui | 1260-1304 |
| danichmendides |  | 6 | **0** | oui | oui | oui |  |
| zengides |  | 16 | **0** | oui | oui | oui |  |
| mahdides |  | 1 | **0** | oui | oui | oui |  |
| rassoulides |  | 2 | **0** | oui | oui | oui |  |
| zianides |  | 7 | 22 | oui | oui | oui | 1344-1362 |
| sultanat-de-pasai |  | 4 | **0** | oui | oui | oui | 1352-1362 |
| sultanat-d-ifat |  | 3 | **0** | oui | oui | oui |  |
| khanat-de-djaghatai |  | 15 | **0** | oui | oui | oui |  |
| aydinides |  | 3 | **0** | oui | oui | oui |  |
| karasides |  | 2 | **0** | oui | oui | oui |  |
| hamidides |  | 4 | **0** | oui | oui | oui |  |
| isfendiyarides |  | 11 | **0** | oui | oui | oui |  |
| germiyanides |  | 13 | **0** | oui | oui | oui |  |
| mentechides |  | 1 | **0** | oui | oui | oui |  |
| karamanides |  | 12 | **0** | oui | oui | oui |  |
| saroukhanides |  | 3 | **0** | oui | oui | oui |  |
| tekkeogullari |  | 4 | **0** | oui | oui | oui |  |
| dulkadirides |  | 4 | **0** | oui | oui | oui |  |
| ramazanides |  | 4 | **0** | oui | oui | oui |  |
| sarbedariens |  | 6 | **0** | oui | oui | oui |  |
| sultanat-du-cachemire |  | 13 | **0** | **non** | oui | oui |  |
| indjouides |  | 2 | **0** | oui | oui | oui |  |
| tchoupanides |  | 2 | **0** | oui | oui | oui |  |
| sammas |  | 5 | 3 | **non** | oui | oui |  |
| djalayirides |  | 7 | **0** | oui | oui | oui | 1402-1414 |
| muzaffarides |  | 5 | **0** | oui | oui | oui |  |
| kartides |  | 4 | **0** | oui | oui | oui |  |
| qara-qoyunlu |  | 10 | 1 | oui | oui | oui |  |
| aq-qoyunlu |  | 9 | **0** | oui | oui | oui |  |
| sultanat-de-jaunpur |  | 3 | **0** | oui | oui | oui |  |
| khanat-de-sibir |  | 15 | **0** | oui | oui | oui |  |
| khanat-de-kazan |  | 4 | **0** | oui | oui | oui |  |
| khanat-de-crimee |  | 24 | **0** | oui | oui | oui |  |
| khanat-de-kassimov |  | 4 | **0** | oui | oui | **non** |  |
| khanat-d-astrakhan |  | 3 | **0** | oui | oui | oui |  |
| tahirides-du-yemen |  | 1 | **0** | oui | oui | oui |  |
| sultanat-de-sulu |  | 6 | **0** | oui | oui | oui | 1507-1528 |
| sultanat-de-palembang |  | 3 | **0** | oui | oui | oui |  |
| khanat-kazakh |  | 43 | **0** | oui | oui | oui |  |
| sultanat-de-demak |  | 3 | **0** | oui | oui | oui |  |
| sultanat-de-cirebon |  | 2 | **0** | oui | oui | oui |  |
| sultanat-d-ahmadnagar |  | 9 | **0** | oui | oui | oui |  |
| sultanat-de-berar |  | 5 | **0** | oui | oui | oui |  |
| sultanat-de-bijapur |  | 13 | **0** | oui | oui | oui |  |
| sultanat-de-bidar |  | 7 | **0** | oui | oui | oui |  |
| sultanat-de-golconde |  | 9 | **0** | oui | oui | oui |  |
| empire-suri |  | 3 | **0** | oui | oui | oui |  |
| chaybanides |  | 3 | 33 | oui | oui | oui |  |
| sultanat-de-sennar |  | 6 | **0** | oui | oui | oui |  |
| sultanat-de-gowa |  | 1 | **0** | oui | oui | oui |  |
| sultanat-de-bone |  | 2 | **0** | oui | oui | oui |  |
| khanat-de-khiva |  | 20 | **0** | oui | oui | oui |  |
| khanat-de-boukhara |  | 21 | **0** | oui | oui | oui |  |
| sultanat-de-maguindanao |  | 2 | **0** | oui | oui | oui |  |
| sultanat-de-banjar |  | 1 | **0** | **non** | oui | oui |  |
| sultanat-de-banten |  | 5 | **0** | oui | oui | oui |  |
| sultanat-de-perak |  | 4 | **0** | **non** | oui | oui |  |
| sultanat-de-johor |  | 20 | **0** | **non** | oui | oui | 1885-1913 |
| sultanat-de-kedah |  | 12 | **0** | **non** | oui | oui | 1822-1841 |
| sultanat-de-patani |  | 3 | **0** | oui | oui | oui |  |
| sultanat-du-darfour |  | 4 | **0** | oui | oui | oui |  |
| qasimides |  | 8 | **0** | **non** | oui | oui |  |
| empire-du-ouaddai |  | 5 | **0** | oui | oui | oui |  |
| sultanat-de-jambi |  | 2 | **0** | **non** | oui | oui |  |
| bani-khalid |  | 3 | 4 | **non** | oui | oui |  |
| regence-d-alger |  | 7 | **0** | oui | oui | oui |  |
| beylicat-de-tunis |  | 4 | **0** | oui | oui | oui |  |
| karamanli |  | 3 | **0** | oui | oui | oui |  |
| hotaki |  | 6 | 2 | oui | oui | oui |  |
| khanat-de-kokand |  | 12 | **0** | oui | oui | oui |  |
| afcharides |  | 6 | **0** | **non** | oui | oui |  |
| nawabs-du-bengale |  | 6 | **0** | **non** | oui | oui |  |
| nawabs-d-awadh |  | 12 | **0** | **non** | oui | oui |  |
| etat-d-hyderabad |  | 14 | **0** | oui | oui | oui |  |
| sultanat-d-oman |  | 22 | 1 | oui | oui | oui | 1900-1972 |
| emirat-de-diriyah |  | 23 | 4 | oui | oui | oui |  |
| sultanat-de-yogyakarta |  | 1 | **0** | oui | oui | oui |  |
| empire-durrani |  | 19 | **0** | oui | oui | oui | 1828-1839 |
| zand |  | 10 | **0** | oui | oui | oui |  |
| emirat-du-koweit |  | 10 | 3 | oui | oui | oui | 1873-1898 |
| emirat-de-boukhara |  | 10 | **0** | **non** | oui | oui |  |
| qadjars |  | 27 | 8 | oui | oui | oui |  |
| dynastie-de-mehemet-ali |  | 12 | **0** | oui | oui | oui |  |
| imamat-du-yemen |  | 4 | **0** | oui | oui | oui |  |
| empire-du-macina |  | 2 | **0** | oui | oui | oui |  |
| emirat-du-nejd |  | 16 | **0** | oui | oui | oui |  |
| emirat-de-hail |  | 12 | **0** | oui | oui | oui | 1828-1839, 1846-1865 |
| emirat-d-afghanistan |  | 16 | **0** | oui | oui | oui |  |
| imamat-du-caucase |  | 2 | **0** | oui | oui | oui |  |
| sultanat-de-zanzibar |  | 2 | **0** | oui | oui | oui |  |
| sultanat-majeerteen |  | 4 | **0** | **non** | oui | oui |  |
| sultanat-d-hobyo |  | 2 | 2 | oui | oui | oui |  |
| etat-mahdiste |  | 3 | **0** | oui | oui | oui |  |
| royaume-du-hedjaz |  | 7 | **0** | oui | oui | oui |  |
| emirat-d-asir |  | 1 | **0** | oui | oui | oui |  |
| midrarides |  | **0** | 5 | oui | oui | oui |  |
| republique-du-rif |  | 2 | 1 | oui | oui | oui |  |
| gambie |  | 1 | 1 | oui | oui | oui |  |
| senegal |  | 1 | 1 | oui | oui | oui |  |
| sierra-leone |  | 2 | 1 | oui | oui | oui |  |
| mauritanie |  | 2 | 1 | oui | oui | oui |  |
| guinee |  | 2 | 1 | oui | oui | oui |  |
| mali |  | 1 | 1 | oui | oui | oui |  |
| burkina-faso |  | 1 | 1 | oui | oui | oui |  |
| algerie |  | 3 | 1 | oui | oui | oui |  |
| niger |  | 1 | 1 | oui | oui | oui |  |
| tunisie |  | 3 | 1 | oui | oui | oui |  |
| libye |  | 1 | 1 | oui | oui | oui |  |
| tchad |  | 1 | 1 | oui | oui | oui |  |
| soudan |  | 9 | 1 | oui | oui | oui |  |
| egypte |  | 4 | 1 | oui | oui | oui |  |
| djibouti |  | 2 | 1 | oui | oui | oui |  |
| somalie |  | 2 | 1 | oui | oui | oui |  |
| turquie |  | 13 | 1 | oui | oui | oui |  |
| liban |  | 9 | 1 | oui | oui | oui |  |
| jordanie |  | 11 | 1 | oui | oui | oui |  |
| syrie |  | 9 | 1 | oui | oui | oui |  |
| irak |  | 7 | 1 | oui | oui | oui |  |
| arabie-saoudite |  | 12 | 1 | oui | oui | oui |  |
| yemen |  | 1 | 1 | oui | oui | oui |  |
| yemen-du-sud |  | 2 | 5 | oui | oui | oui |  |
| bahrein |  | 1 | 1 | oui | oui | oui |  |
| qatar |  | 11 | 1 | oui | oui | oui |  |
| etats-de-la-treve |  | 11 | **0** | oui | oui | oui |  |
| emirats-arabes-unis |  | 1 | 1 | oui | oui | oui |  |
| iran-pahlavi |  | 7 | **0** | oui | oui | oui |  |
| iran |  | 7 | 1 | oui | oui | oui |  |
| afghanistan |  | 5 | 1 | oui | oui | oui |  |
| azerbaidjan |  | 2 | 1 | oui | oui | oui |  |
| turkmenistan |  | 3 | 1 | oui | oui | oui |  |
| ouzbekistan |  | 4 | 1 | oui | oui | oui |  |
| kazakhstan |  | 3 | 1 | oui | oui | oui |  |
| tadjikistan |  | 3 | 1 | oui | oui | oui |  |
| kirghizistan |  | 1 | 1 | oui | oui | oui |  |
| republique-du-turkestan-oriental |  | 2 | **0** | oui | oui | oui |  |
| pakistan |  | 10 | 1 | oui | oui | oui |  |
| bangladesh |  | 1 | 1 | oui | oui | oui |  |
| indonesie |  | 8 | 1 | oui | oui | oui |  |
| malaisie |  | 3 | 1 | oui | oui | oui |  |
| albanie |  | 11 | 1 | oui | oui | oui | 1946-1990 |
| kosovo |  | 2 | 1 | oui | oui | oui |  |
| royaume-mutawakkilite-du-yemen |  | 7 | 2 | oui | oui | oui |  |
| koweit |  | 3 | 1 | oui | oui | oui |  |
| brunei |  | 1 | 1 | oui | oui | oui |  |
| maroc |  | 7 | 3 | oui | oui | oui |  |
| federation-du-mali |  | 1 | **0** | oui | oui | oui |  |
| royaume-de-libye |  | 4 | **0** | oui | oui | oui |  |
| republique-arabe-libyenne |  | 2 | **0** | **non** | oui | oui |  |
| jamahiriya-arabe-libyenne |  | 2 | **0** | oui | oui | oui |  |
| royaume-d-egypte |  | 12 | **0** | oui | oui | oui |  |
| republique-d-egypte |  | 3 | **0** | oui | oui | oui |  |
| republique-arabe-unie |  | 7 | 1 | oui | oui | oui |  |
| republique-syrienne |  | 5 | **0** | oui | oui | oui |  |
| royaume-d-irak |  | 5 | **0** | oui | oui | oui |  |
| federation-arabe |  | 2 | **0** | oui | oui | oui |  |
| troisieme-etat-saoudien |  | 10 | **0** | oui | oui | oui |  |
| republique-arabe-du-yemen |  | 1 | **0** | oui | oui | oui |  |
| bahrein-et-dependances |  | 18 | **0** | **non** | oui | oui |  |
| sultanat-de-mascate-et-oman |  | 8 | **0** | oui | oui | oui |  |
| royaume-d-afghanistan |  | 6 | **0** | oui | oui | oui |  |
| republique-d-afghanistan |  | 2 | 1 | oui | oui | oui |  |
| emirat-islamique-d-afghanistan |  | 3 | 1 | oui | oui | oui |  |
| federation-de-malaisie |  | 1 | 1 | oui | oui | oui |  |
| republique-populaire-d-albanie |  | 3 | **0** | oui | oui | oui |  |
| palestine |  | 2 | 1 | oui | oui | oui | 1949-1966 |
| gouvernement-de-toute-la-palestine |  | 3 | **0** | **non** | oui | oui |  |
| khaljis |  | 4 | 3 | oui | oui | oui |  |
| tughluqides |  | 10 | 5 | oui | oui | oui |  |
| sayyides-de-delhi |  | 2 | 2 | oui | oui | oui |  |
| lodis |  | 8 | **0** | oui | oui | oui |  |
| pachalik-de-tombouctou |  | 2 | **0** | oui | oui | oui |  |
| emirat-d-iligh |  | **0** | **0** | oui | oui | oui |  |
| zaouia-de-dila |  | **0** | **0** | oui | oui | oui |  |
| warfajuma |  | **0** | **0** | oui | **non** | **non** |  |
| imamat-d-abu-l-khattab |  | 1 | **0** | **non** | oui | oui |  |
| ziyadides |  | 23 | **0** | oui | oui | oui |  |
| nabhanides |  | 5 | **0** | oui | oui | oui |  |
| usfurides |  | 1 | **0** | oui | oui | oui |  |
| jarwanides |  | 2 | **0** | oui | oui | oui |  |
| jabrides |  | 4 | 4 | **non** | oui | oui |  |
| yarubides |  | 8 | **0** | oui | oui | oui |  |
| imamat-d-oman |  | 1 | **0** | oui | oui | oui |  |
| nawabs-du-carnatic |  | 5 | **0** | oui | oui | oui |  |
| talpurs |  | 15 | **0** | **non** | oui | oui |  |
| moghulistan |  | 7 | **0** | oui | oui | **non** |  |
| khanat-de-tourfan |  | 8 | **0** | **non** | oui | **non** |  |
| khanat-de-yarkand |  | 6 | **0** | oui | oui | oui |  |
| horde-nogai |  | 18 | **0** | oui | oui | **non** |  |
| khanats-du-caucase |  | 5 | **0** | oui | oui | oui |  |
| sultanat-de-riau-lingga |  | 2 | **0** | oui | oui | oui |  |
| pahang |  | 3 | **0** | **non** | oui | **non** |  |
| sultanat-de-bulungan |  | 1 | **0** | oui | oui | oui |  |
| republique-democratique-d-azerbaidjan |  | 2 | **0** | oui | oui | oui |  |
| banou-hilal |  | **0** | **0** | oui | oui | oui |  |
| banou-sulaym |  | **0** | **0** | oui | oui | oui |  |
| banou-khattab |  | **0** | **0** | **non** | oui | oui |  |
| awlad-muhammad |  | **0** | **0** | **non** | oui | oui |  |
| sultanat-de-l-air |  | **0** | **0** | oui | oui | oui |  |
| kel-ahaggar |  | **0** | **0** | oui | oui | oui |  |
| ukhaydirides |  | **0** | **0** | oui | oui | oui |  |
| banou-lam |  | **0** | **0** | **non** | oui | oui |  |
| al-fadl |  | **0** | **0** | **non** | oui | oui |  |
| shammar |  | **0** | **0** | oui | oui | oui |  |
| sultanat-kathiri |  | **0** | **0** | oui | oui | oui |  |
| sultanat-de-mahra |  | **0** | **0** | oui | oui | oui |  |
| sultanat-de-lahej |  | **0** | **0** | oui | oui | oui |  |
| bani-yas |  | **0** | **0** | oui | oui | oui |  |
| nul-lamta |  | **0** | **0** | oui | **non** | oui |  |
| union-sovietique |  | 26 | 14 | oui | oui | oui |  |
| empire-russe |  | 66 | 15 | oui | oui | oui |  |
| republique-russe |  | 3 | **0** | oui | oui | oui |  |
| republiques-sovietiques |  | 1 | **0** | oui | oui | oui |  |
| empire-mongol |  | 12 | 6 | oui | oui | oui |  |
| tsarat-de-moscou |  | 35 | **0** | oui | oui | oui |  |
| russie |  | 10 | 4 | oui | oui | oui |  |
| troisieme-reich |  | 8 | 3 | oui | oui | oui |  |
| etat-russe |  | 2 | 1 | oui | oui | oui |  |
| grande-principaute-de-moscou |  | 30 | 14 | oui | oui | oui |  |
| republique-de-novgorod |  | 22 | 5 | oui | oui | oui | 1241-1284 |
| union-de-kalmar |  | 28 | **0** | oui | oui | oui |  |
| maison-d-oldenbourg |  | 2 | 1 | oui | oui | oui |  |
| empire-allemand |  | 12 | 3 | oui | oui | oui |  |
| rus-de-kiev |  | 18 | **0** | oui | oui | oui |  |
| empire-suedois |  | 19 | **0** | oui | oui | oui |  |
| empire-byzantin |  | 133 | 135 | oui | oui | oui | 1227-1278 |
| royaume-des-francs |  | 155 | **0** | oui | oui | oui |  |
| khanat-kimek |  | 21 | **0** | oui | oui | **non** |  |
| suede-ere-de-la-liberte |  | 5 | **0** | oui | oui | oui |  |
| francie-occidentale |  | 45 | 12 | oui | oui | oui |  |
| suede-periode-gustavienne |  | 6 | **0** | oui | oui | **non** |  |
| suede-norvege |  | 2 | **0** | oui | oui | oui |  |
| maison-jagellon |  | 26 | **0** | oui | oui | oui |  |
| premier-empire-francais |  | 14 | 1 | oui | oui | oui |  |
| republique-des-deux-nations |  | 44 | 15 | oui | oui | oui |  |
| suede-1523-1611 |  | 8 | **0** | oui | oui | oui |  |
| khaganat-avar |  | 22 | **0** | oui | oui | **non** |  |
| autriche-hongrie |  | 12 | 2 | oui | oui | oui |  |
| saint-empire-romain-germanique |  | 259 | 34 | oui | oui | oui |  |
| royaume-de-danemark-et-de-norvege |  | 25 | **0** | oui | oui | oui |  |
| espagne |  | 50 | 17 | oui | oui | oui | 1582-1639, 1873-1975 |
| grand-duche-de-lituanie |  | 20 | 15 | oui | oui | oui |  |
| empire-d-autriche |  | 21 | 3 | oui | oui | oui |  |
| khazars |  | 27 | **0** | oui | oui | oui |  |
| monarchie-de-habsbourg |  | 102 | **0** | oui | oui | oui |  |
| royaume-de-germanie |  | 7 | **0** | oui | oui | oui |  |
| francie-orientale |  | 15 | 8 | oui | oui | oui |  |
| norvege |  | 32 | 62 | oui | oui | oui | 1046-1055, 1402-1813, 1815-1904 |
| union-iberique |  | 11 | 3 | oui | oui | oui |  |
| finlande |  | 7 | 13 | oui | oui | oui |  |
| directoire |  | 6 | **0** | oui | oui | oui |  |
| suede |  | 5 | 72 | oui | oui | oui |  |
| royaume-des-wisigoths |  | 28 | **0** | oui | oui | oui |  |
| consulat |  | 4 | 1 | oui | oui | oui |  |
| aquitaine |  | 11 | **0** | oui | oui | oui | 633-660, 732-749, 768-887 |
| quatrieme-republique |  | 11 | **0** | oui | oui | oui |  |
| premiere-republique-francaise |  | 5 | **0** | oui | oui | oui |  |
| ukraine |  | 2 | 7 | oui | oui | oui |  |
| empire-anglo-scandinave |  | 3 | **0** | oui | oui | oui |  |
| royaume-de-france |  | 226 | 27 | oui | oui | oui |  |
| troisieme-republique-francaise |  | 42 | **0** | oui | oui | oui |  |
| royaume-des-ostrogoths |  | 9 | **0** | oui | oui | oui |  |
| age-des-vikings |  | 15 | **0** | oui | oui | oui |  |
| cinquieme-republique-francaise |  | 8 | 10 | oui | oui | oui |  |
| second-empire |  | 19 | 1 | oui | oui | oui |  |
| age-de-vendel |  | 3 | **0** | oui | oui | **non** |  |
| restauration |  | 19 | **0** | oui | oui | oui |  |
| deuxieme-republique |  | 4 | **0** | oui | oui | oui |  |
| maison-de-habsbourg |  | 31 | 2 | oui | oui | oui |  |
| principaute-de-volhynie |  | 5 | **0** | oui | oui | **non** |  |
| empire-sassanide |  | 46 | 30 | oui | oui | oui |  |
| hetmanat |  | 1 | 1 | oui | oui | oui |  |
| republique-de-weimar |  | 7 | 2 | oui | oui | oui |  |
| vikings |  | 43 | **0** | oui | oui | oui |  |
| confederation-de-l-allemagne-du-nord |  | 2 | 1 | oui | oui | oui |  |
| confederation-germanique |  | 13 | **0** | oui | oui | oui |  |
| royaume-de-suede |  | 19 | **0** | **non** | oui | oui |  |
| royaume-de-hongrie |  | 28 | **0** | **non** | oui | oui |  |
| royaume-de-pologne |  | 54 | **0** | **non** | oui | oui | 1139-1304 |
| restauration-bourbonienne-en-espagne |  | 15 | **0** | oui | oui | oui |  |
| premiere-republique-espagnole |  | 2 | 6 | oui | oui | oui |  |
| espagne-franquiste |  | 12 | 1 | oui | oui | oui |  |
| seconde-republique-espagnole |  | 3 | **0** | oui | oui | oui |  |
| royaume-d-espagne |  | 4 | 1 | oui | oui | oui |  |
| royaume-de-hongrie-1000 |  | 37 | 32 | oui | oui | oui | 1305-1918 |
| premier-empire-bulgare |  | 33 | **0** | oui | oui | oui |  |
| empire-plantagenet |  | 8 | **0** | oui | oui | oui |  |
| royaume-d-italie |  | 27 | 4 | oui | oui | oui |  |
| deuxieme-republique-de-pologne |  | 5 | **0** | oui | oui | oui |  |
| grande-principaute-de-hongrie |  | 10 | **0** | oui | oui | **non** |  |
| lotharingie |  | 2 | **0** | oui | oui | oui | 860-898 |
| ostrogoths |  | 4 | **0** | oui | oui | oui |  |
| magyars |  | 7 | **0** | oui | oui | oui |  |
| principaute-de-galicie-volhynie |  | 15 | **0** | oui | oui | oui | 1241-1293 |
| royaume-de-prusse |  | 28 | 9 | oui | oui | oui | 1848-1862 |
| allemagne |  | 2 | 12 | oui | oui | oui |  |
| royaume-de-grande-bretagne |  | 6 | 4 | oui | oui | oui |  |
| khaganat-turc |  | 3 | **0** | oui | oui | oui |  |
| royaume-d-angleterre |  | 149 | 45 | oui | oui | oui | 1018-1045 |
| commonwealth-d-angleterre |  | 5 | 2 | oui | oui | oui |  |
| royaume-uni-de-grande-bretagne-et-d-irlande |  | 5 | 6 | oui | oui | oui |  |
| principaute-de-vladimir-souzdal |  | 13 | **0** | oui | oui | oui | 1241-1293 |
| pologne |  | 5 | 18 | oui | oui | oui |  |
| couronne-de-castille |  | 25 | 18 | oui | oui | oui |  |
| ancienne-grande-bulgarie |  | 4 | **0** | oui | oui | oui |  |
| gokturks |  | 22 | **0** | oui | oui | oui |  |
| etats-unis |  | 84 | 45 | oui | oui | oui |  |
| principaute-de-tchernigov |  | 3 | **0** | oui | oui | oui |  |
| confederation-du-rhin |  | 2 | **0** | oui | oui | oui |  |
| second-empire-bulgare |  | 23 | **0** | oui | oui | oui |  |
| royaume-de-roumanie |  | 13 | **0** | oui | oui | oui |  |
| grande-moravie |  | 16 | 3 | oui | oui | oui |  |
| francs-saliens |  | 8 | **0** | oui | oui | oui |  |
| royaume-uni |  | 6 | 5 | oui | oui | oui |  |
| italie |  | 3 | 12 | oui | oui | oui |  |
| royaume-de-provence |  | 14 | **0** | oui | oui | **non** | 870-879 |
| royaume-de-yougoslavie |  | 4 | **0** | oui | oui | oui |  |
| regime-de-vichy |  | 8 | 1 | oui | oui | oui |  |
| principaute-de-moldavie |  | 29 | **0** | oui | oui | oui |  |
| republique-federative-socialiste-de-yougoslavie |  | 5 | **0** | oui | oui | oui |  |
| bielorussie |  | 1 | 1 | oui | oui | oui |  |
| danemark |  | 11 | 48 | oui | oui | oui |  |
| allemagne-de-l-ouest |  | 3 | **0** | oui | oui | oui |  |
| danemark-angleterre |  | 1 | **0** | **non** | oui | **non** |  |
| ordre-teutonique |  | 24 | **0** | oui | oui | oui |  |
| royaume-de-castille |  | 20 | 8 | oui | oui | oui | 1028-1039, 1126-1138 |
| couronne-d-aragon |  | 34 | 18 | oui | oui | oui |  |
| royaume-de-haute-bourgogne |  | 9 | **0** | oui | oui | **non** |  |
| empire-de-nicee |  | 6 | **0** | oui | oui | oui |  |
| republique-socialiste-de-roumanie |  | 1 | **0** | oui | oui | oui |  |
| roumanie |  | 3 | 21 | oui | oui | oui |  |
| royaume-lombard |  | 17 | **0** | oui | oui | oui |  |
| empire-de-samo |  | 5 | **0** | **non** | oui | **non** |  |
| lombards |  | 10 | **0** | oui | oui | oui |  |
| royaume-de-danemark |  | 27 | 39 | oui | oui | oui | 1018-1055 |
| principaute-de-smolensk |  | 12 | 4 | oui | oui | **non** | 1241-1293 |
| royaume-de-leon |  | 15 | 17 | oui | oui | oui | 1046-1065, 1072-1125, 1139-1168 |
| francie-mediane |  | 9 | **0** | oui | oui | oui | 900-910, 922-935 |
| duche-de-mazovie |  | 19 | **0** | oui | oui | oui | 1188-1201 |
| royaume-de-georgie |  | 26 | **0** | oui | oui | oui | 1241-1332 |
| duche-de-sandomierz |  | 18 | **0** | oui | oui | **non** |  |
| royaume-de-grece |  | 18 | 7 | oui | oui | oui | 1924-1944 |
| empire-serbe |  | 3 | **0** | oui | oui | oui |  |
| khanat-kalmouk |  | 4 | **0** | oui | oui | **non** |  |
| royaume-de-boheme |  | 70 | 34 | oui | oui | oui |  |
| royaume-de-sardaigne |  | 17 | **0** | oui | oui | oui |  |
| royaume-d-arles |  | 15 | **0** | oui | oui | **non** |  |
| empire-britannique |  | 264 | **0** | oui | oui | oui |  |
| comte-de-ribagorce |  | 10 | 23 | oui | oui | **non** |  |
| royaume-de-bulgarie |  | 11 | 3 | oui | oui | oui |  |
| principaute-de-polotsk |  | 4 | 4 | oui | oui | **non** | 1111-1201 |
| brandebourg-prusse |  | 17 | **0** | oui | oui | oui |  |
| live |  | 4 | **0** | oui | oui | oui |  |
| etat-libre-islandais |  | 2 | **0** | oui | oui | oui |  |
| royaume-d-islande |  | 1 | **0** | oui | oui | oui |  |
| islande |  | 1 | 7 | oui | oui | oui |  |
| bretons-insulaires |  | 105 | **0** | oui | oui | oui |  |
| domaine-gallo-romain |  | 3 | **0** | oui | oui | oui |  |
| gepides |  | 4 | **0** | oui | oui | oui |  |
| principaute-de-kiev |  | 7 | 44 | oui | oui | **non** |  |
| serbie-et-montenegro |  | 3 | 2 | oui | oui | oui |  |
| duche-de-varsovie |  | 3 | **0** | oui | oui | oui |  |
| royaume-de-hongrie-orientale |  | 6 | **0** | oui | oui | oui |  |
| cosaques-du-don |  | 4 | **0** | oui | oui | **non** |  |
| duche-de-grande-pologne |  | 13 | **0** | oui | oui | **non** |  |
| duche-d-aquitaine |  | 23 | **0** | oui | oui | oui | 1139-1205, 1363-1374 |
| neustrie |  | 1 | **0** | oui | oui | oui |  |
| republique-democratique-allemande |  | 4 | 8 | oui | oui | oui |  |
| tchecoslovaquie |  | 8 | 9 | oui | oui | oui |  |
| royaume-d-armenie |  | 34 | **0** | oui | oui | oui | -206--189, 114-153, 260-286, 371-386, 439-450, 490-637 |
| duche-de-silesie |  | 13 | **0** | oui | oui | **non** | 1147-1168 |
| royaume-des-asturies |  | 10 | **0** | oui | oui | oui |  |
| duche-de-boheme |  | 9 | **0** | oui | oui | oui |  |
| bavariens |  | 22 | **0** | **non** | oui | **non** |  |
| cosaques-zaporogues |  | 7 | **0** | oui | oui | oui |  |
| duche-de-bourgogne |  | 15 | **0** | oui | oui | oui | 1018-1384 |
| duche-de-spolete |  | 6 | **0** | oui | oui | oui | 587-740, 750-774, 778-859, 888-897 |
| principaute-de-minsk |  | 8 | **0** | oui | oui | **non** | 1250-1259 |
| royaume-des-burgondes |  | 15 | 2 | oui | oui | **non** |  |
| alemanie |  | 12 | **0** | oui | oui | oui | 500-611, 617-643 |
| principaute-de-galicie |  | 5 | **0** | oui | oui | **non** |  |
| royaume-d-ecosse |  | 11 | 50 | oui | oui | oui |  |
| principautes-unies-de-moldavie-et-de-valachie |  | 2 | **0** | oui | oui | oui |  |
| archiduche-d-autriche |  | 30 | 2 | oui | oui | oui |  |
| principaute-de-transylvanie |  | 8 | **0** | oui | oui | oui |  |
| despotat-d-epire |  | 20 | 10 | oui | oui | oui | 1344-1384 |
| royaume-de-serbie |  | 13 | **0** | **non** | oui | oui |  |
| duche-de-baviere |  | 33 | 54 | oui | oui | oui | 1326-1351 |
| autriche |  | 4 | **0** | oui | oui | oui |  |
| royaume-des-kartvels |  | 11 | **0** | oui | oui | oui |  |
| republique-populaire-de-bulgarie |  | 3 | 4 | oui | oui | oui |  |
| bulgarie |  | 2 | 8 | oui | oui | oui |  |
| principaute-de-bulgarie |  | 2 | 3 | oui | oui | oui |  |
| ukraine-slobodienne |  | 3 | **0** | oui | oui | **non** |  |
| principaute-de-pereiaslavl |  | 3 | **0** | oui | oui | **non** |  |
| duche-d-opole |  | 11 | **0** | oui | oui | **non** |  |
| etat-croate-medieval |  | 13 | **0** | oui | oui | oui |  |
| royaume-de-serbie-1880 |  | 5 | **0** | oui | oui | oui |  |
| premiere-republique-autriche |  | 4 | **0** | oui | oui | oui |  |
| alba |  | 10 | **0** | oui | oui | **non** |  |
| marche-de-brandebourg |  | 19 | **0** | oui | oui | oui | 1352-1384 |
| normands-scandinaves |  | 6 | **0** | **non** | oui | oui |  |
| lettonie |  | 4 | 12 | oui | oui | oui | 1940-1991 |
| estado-novo |  | 13 | **0** | oui | oui | oui |  |
| premiere-republique-portugaise |  | 6 | **0** | oui | oui | oui |  |
| royaume-de-portugal |  | 54 | 35 | oui | oui | oui | 1582-1639 |
| dictature-des-colonels |  | 3 | **0** | oui | oui | oui |  |
| troisieme-republique-hellenique |  | 1 | **0** | oui | oui | **non** |  |
| deuxieme-republique-hellenique |  | 2 | **0** | oui | oui | oui |  |
| regime-du-4-aout |  | 1 | **0** | oui | oui | **non** |  |
| grand-duche-de-berg |  | 7 | **0** | oui | oui | oui |  |
| portugal |  | 2 | 20 | oui | oui | oui |  |
| hongrie |  | 5 | 11 | oui | oui | oui | 1950-1989 |
| republique-populaire-de-hongrie |  | 3 | 6 | oui | oui | oui |  |
| northumbrie |  | 14 | 43 | oui | oui | oui |  |
| royaume-d-italie-1805 |  | 4 | **0** | oui | oui | oui |  |
| serbie |  | 1 | 8 | oui | oui | oui |  |
| chevaliers-porte-glaive |  | 7 | **0** | oui | oui | oui |  |
| royaume-d-aragon |  | 9 | 24 | oui | oui | oui | 1028-1039 |
| wessex |  | 32 | **0** | oui | oui | oui | 741-754, 788-805 |
| mercie |  | 29 | 28 | oui | oui | oui | 830-839 |
| etat-independant-de-croatie |  | 2 | 2 | oui | oui | oui |  |
| royaume-sueve |  | 8 | **0** | oui | oui | oui |  |
| royaume-de-baviere |  | 16 | 6 | oui | oui | oui |  |
| royaume-de-galice |  | 4 | 20 | oui | oui | oui | 922-1033, 1040-1065, 1072-1110 |
| angleterre-anglo-saxonne |  | 59 | **0** | oui | oui | oui |  |
| royaume-bagratide-d-armenie |  | 10 | **0** | oui | oui | oui |  |
| royaume-de-naples |  | 6 | 2 | oui | oui | oui | 1502-1761 |
| royaume-de-sicile |  | 7 | 13 | oui | oui | oui | 1285-1304 |
| royaume-des-deux-siciles |  | 5 | 1 | oui | oui | oui |  |
| royaume-de-naples-1806 |  | 4 | 1 | oui | oui | oui |  |
| tchequie |  | 2 | 4 | oui | oui | oui |  |
| principaute-de-serbie |  | 3 | **0** | oui | oui | oui |  |
| despotat-de-serbie |  | 5 | **0** | oui | oui | oui |  |
| maison-de-bourbon |  | 17 | 1 | oui | oui | oui |  |
| georgie |  | 14 | 7 | oui | oui | oui | 577-637, 647-723, 888-1917, 1922-1991 |
| principaute-albanaise |  | 4 | **0** | **non** | oui | **non** |  |
| maison-de-valois-anjou |  | 11 | **0** | oui | oui | oui |  |
| dal-riata |  | 9 | 2 | oui | oui | oui |  |
| royaume-vandale |  | 11 | **0** | oui | oui | oui |  |
| duche-d-apulie-et-de-calabre |  | 9 | **0** | oui | oui | **non** |  |
| albanie-du-caucase |  | 7 | **0** | oui | oui | oui | 260-286 |
| eire |  | 5 | **0** | **non** | oui | **non** |  |
| etat-libre-d-irlande |  | 2 | **0** | oui | oui | oui |  |
| balasagan |  | 2 | **0** | **non** | oui | **non** |  |
| principaute-de-tourov-et-pinsk |  | 6 | **0** | oui | oui | **non** | 1241-1293 |
| lituanie |  | 2 | 6 | oui | oui | oui |  |
| republique-de-lituanie |  | 5 | **0** | oui | oui | **non** |  |
| principaute-de-przemysl |  | 5 | **0** | oui | oui | **non** |  |
| maison-capetienne-d-anjou-sicile |  | 14 | 1 | oui | oui | oui |  |
| danelaw |  | 7 | **0** | oui | oui | oui |  |
| maison-de-hohenstaufen |  | 1 | 1 | oui | oui | oui |  |
| suisse |  | 45 | **0** | oui | oui | oui | 1799-1814 |
| empire-latin-de-constantinople |  | 8 | **0** | oui | oui | oui |  |
| pays-bas |  | 63 | 7 | oui | oui | oui |  |
| principaute-de-haute-hongrie |  | 2 | **0** | oui | oui | **non** |  |
| principaute-de-riazan |  | 9 | **0** | oui | oui | **non** | 1241-1452 |
| principaute-de-serbie-768 |  | 9 | **0** | **non** | oui | oui | 926-935 |
| principaute-de-terebovlia |  | 3 | **0** | **non** | oui | **non** |  |
| testament-de-boleslas-iii-bouche-torse |  | 22 | **0** | oui | oui | **non** |  |
| royaume-de-kartl-kakhetie |  | 8 | **0** | oui | oui | oui |  |
| royaume-de-bosnie |  | 13 | **0** | oui | oui | oui |  |
| croatie |  | 2 | 10 | oui | oui | oui |  |
| banat-de-bosnie |  | 13 | **0** | oui | oui | oui |  |
| estonie |  | 3 | 7 | oui | oui | oui | 1940-1991 |
| electorat-de-brunswick-lunebourg |  | 8 | **0** | oui | oui | oui |  |
| principaute-de-serbie-1805 |  | 8 | **0** | oui | oui | oui |  |
| republique-helvetique |  | 7 | **0** | oui | oui | oui |  |
| principaute-de-valachie |  | 25 | 97 | oui | oui | **non** |  |
| maison-de-savoie |  | 15 | 2 | oui | oui | oui |  |
| republique-de-venise |  | 76 | 123 | oui | oui | oui |  |
| comte-de-toulouse |  | 11 | **0** | oui | oui | oui |  |
| rascie |  | 10 | **0** | oui | oui | oui | 1169-1187 |
| dioclee |  | 5 | **0** | oui | oui | oui |  |
| royaume-de-bretagne |  | 8 | **0** | oui | oui | **non** |  |
| duche-de-normandie |  | 6 | **0** | oui | oui | oui |  |
| duche-de-prusse |  | 1 | **0** | oui | oui | oui |  |
| principaute-de-vitebsk |  | 1 | **0** | **non** | oui | **non** |  |
| republique-batave |  | 16 | **0** | oui | oui | oui |  |
| duche-de-vasconie |  | 11 | **0** | oui | oui | oui | 825-989 |
| bosnie-herzegovine |  | 3 | 3 | oui | oui | oui |  |
| slovaquie |  | 1 | 8 | oui | oui | oui |  |
| comte-de-portugal |  | 2 | **0** | oui | oui | oui |  |
| republique-italienne |  | 1 | **0** | oui | oui | oui |  |
| khanat-bulgare-de-la-volga |  | 3 | **0** | oui | oui | oui |  |
| royaume-de-westphalie |  | 2 | 1 | oui | oui | oui |  |
| duche-de-milan |  | 12 | 9 | oui | oui | oui | 1502-1525 |
| atabegat-de-samtskhe |  | 2 | **0** | **non** | oui | oui |  |
| bessarabie |  | 1 | **0** | oui | oui | oui |  |
| republique-cisalpine |  | 2 | **0** | oui | oui | oui |  |
| etats-pontificaux |  | 57 | **0** | oui | oui | oui |  |
| basine-de-thuringe |  | 2 | **0** | oui | oui | oui |  |
| landgraviat-de-thuringe |  | 8 | **0** | oui | oui | **non** |  |
| comte-de-blois |  | 19 | **0** | oui | oui | **non** |  |
| duche-de-savoie |  | 15 | **0** | oui | oui | oui |  |
| maison-d-ascanie |  | 12 | **0** | oui | oui | oui |  |
| duche-de-courlande |  | 2 | 1 | oui | oui | **non** |  |
| republique-de-pise |  | 11 | **0** | oui | oui | oui |  |
| groenland |  | 23 | 1 | oui | oui | oui |  |
| provinces-unies |  | 85 | **0** | oui | oui | oui |  |
| royaume-armenien-de-cilicie |  | 17 | **0** | oui | oui | oui |  |
| duche-de-benevent |  | 21 | **0** | oui | oui | oui | 587-740, 750-774, 1046-1055 |
| belgique |  | 17 | 7 | oui | oui | oui |  |
| carantanie |  | 3 | **0** | oui | oui | **non** |  |
| comte-de-foix |  | 23 | **0** | oui | oui | **non** |  |
| francs-rhenans |  | 13 | **0** | oui | oui | **non** |  |
| royaume-de-vaspurakan |  | 6 | **0** | oui | oui | **non** |  |
| republique-democratique-d-armenie |  | 2 | **0** | oui | oui | oui |  |
| royaume-de-hanovre |  | 5 | 5 | oui | oui | oui | 1805-1839 |
| duche-de-bretagne |  | 19 | 4 | oui | oui | **non** | 1188-1205, 1429-1439 |
| comte-de-flandre |  | 12 | 3 | oui | oui | oui |  |
| pays-bas-unis |  | 1 | **0** | oui | oui | oui |  |
| royaume-d-iberie |  | 3 | **0** | oui | oui | oui | 260-286 |
| electorat-de-saxe |  | 19 | 1 | oui | oui | oui | 1429-1486, 1700-1762 |
| principaute-d-iberie |  | 1 | **0** | oui | oui | **non** |  |
| royaume-de-saxe |  | 7 | **0** | oui | oui | oui |  |
| royaume-de-karthli |  | 11 | **0** | oui | oui | oui | 1579-1611 |
| republique-romaine |  | 1 | **0** | oui | oui | oui |  |
| republique-de-genes |  | 46 | 172 | oui | oui | oui |  |
| moldavie |  | 1 | 9 | oui | oui | oui |  |
| grand-duche-de-cracovie |  | 2 | **0** | oui | oui | **non** |  |
| jamtland |  | 3 | **0** | oui | oui | oui |  |
| comte-de-savoie |  | 3 | **0** | oui | oui | **non** |  |
| duche-de-brabant |  | 9 | **0** | oui | oui | oui |  |
| republique-de-pskov |  | 3 | **0** | oui | oui | **non** |  |
| tsarat-de-vidin |  | 3 | **0** | oui | oui | **non** |  |
| indes-orientales-neerlandaises |  | 36 | 1 | oui | oui | oui |  |
| premiere-republique-hellenique |  | 6 | **0** | oui | oui | oui |  |
| armenie |  | 2 | 6 | oui | oui | oui |  |
| comte-d-edesse |  | 6 | **0** | oui | oui | oui |  |
| union-d-utrecht |  | 1 | **0** | oui | oui | oui |  |
| royaume-de-thessalonique |  | 5 | **0** | oui | oui | oui |  |
| empire-de-trebizonde |  | 16 | **0** | oui | oui | oui |  |
| duche-de-pomeranie |  | 3 | **0** | oui | oui | oui |  |
| rouergue |  | 1 | **0** | oui | oui | **non** |  |
| comte-de-champagne |  | 9 | **0** | oui | oui | **non** | 1028-1039, 1066-1093, 1126-1151 |
| principaute-de-nitra |  | 3 | **0** | oui | oui | **non** | 840-897 |
| judicat-d-arboree |  | 8 | **0** | oui | oui | oui |  |
| macedoine-du-nord |  | 2 | 7 | oui | oui | oui |  |
| grand-duche-de-toscane |  | 6 | **0** | oui | oui | oui | 1738-1796 |
| royaume-de-lazique |  | 18 | **0** | oui | oui | oui | 546-637 |
| bretons |  | 2 | **0** | oui | oui | oui |  |
| royaume-de-stefan-dragutin |  | 2 | 2 | **non** | oui | **non** |  |
| comte-de-poitiers |  | 1 | **0** | oui | oui | **non** |  |
| royaume-de-kakhetie |  | 4 | **0** | oui | oui | oui | 1579-1705 |
| comte-d-armagnac |  | 13 | **0** | oui | **non** | **non** | 1363-1374 |
| principaute-de-jersika |  | 3 | **0** | oui | oui | **non** |  |
| royaume-d-etrurie |  | 1 | 2 | oui | oui | oui |  |
| comte-de-bourgogne |  | 4 | **0** | oui | oui | **non** |  |
| empire-de-thessalonique |  | 3 | **0** | oui | oui | oui |  |
| grand-duche-de-hesse |  | 11 | **0** | oui | oui | oui |  |
| comte-de-desmond |  | 6 | **0** | oui | oui | **non** |  |
| republique-florentine |  | 13 | **0** | oui | oui | oui |  |
| deira |  | 5 | 10 | oui | oui | oui | 612-632 |
| maison-de-wittelsbach |  | 5 | 1 | oui | oui | oui |  |
| grand-duche-de-bade |  | 9 | **0** | oui | oui | oui |  |
| duche-de-lorraine |  | 18 | **0** | oui | oui | oui | 1440-1452, 1636-1647, 1673-1699, 1702-1712, 1734-1747 |
| duche-de-toscane |  | 1 | **0** | **non** | oui | **non** |  |
| electorat-de-treves |  | 6 | **0** | oui | oui | **non** |  |
| rugiland |  | 3 | **0** | **non** | oui | **non** |  |
| ancienne-confederation-suisse |  | 9 | **0** | oui | oui | oui |  |
| rheged |  | 3 | 3 | oui | oui | **non** |  |
| royaume-de-strathclyde |  | 6 | **0** | oui | oui | oui |  |
| republique-ambrosienne |  | 2 | **0** | oui | oui | oui |  |
| comte-d-anjou |  | 6 | **0** | oui | oui | **non** | 1126-1293 |
| angevins |  | 1 | 1 | **non** | oui | oui |  |
| royaume-de-gwynedd |  | 26 | **0** | oui | oui | oui | 922-959 |
| margraviat-de-moravie |  | 1 | **0** | oui | oui | oui |  |
| royaume-de-navarre |  | 9 | **0** | oui | oui | oui | 866-1138, 1285-1332 |
| despotat-de-dobroudja |  | 1 | **0** | oui | oui | **non** |  |
| principaute-de-dalmatie |  | 10 | **0** | oui | oui | **non** | 806-849 |
| comte-d-auvergne |  | 12 | **0** | oui | oui | **non** | 1352-1362, 1407-1439 |
| duche-de-holstein |  | 1 | **0** | oui | oui | oui |  |
| principaute-de-droutsk |  | 4 | **0** | oui | oui | **non** |  |
| vermandois |  | 4 | **0** | oui | oui | oui | 1169-1187 |
| comte-de-barcelone |  | 20 | 25 | oui | oui | oui | 1028-1039 |
| comte-de-perigord |  | 6 | **0** | **non** | oui | **non** | 1363-1384, 1402-1439 |
| principaute-de-salerne |  | 8 | **0** | oui | oui | oui | 980-989 |
| royaume-du-wurtemberg |  | 5 | **0** | oui | oui | oui |  |
| duche-de-nassau |  | 7 | **0** | oui | oui | oui |  |
| duche-de-glogau |  | 5 | **0** | oui | oui | **non** |  |
| abodrites |  | 7 | **0** | oui | oui | **non** |  |
| royaume-de-man-et-des-iles |  | 6 | **0** | oui | oui | oui |  |
| comte-de-nevers |  | 15 | **0** | oui | oui | **non** | 1272-1284, 1326-1406 |
| electorat-de-hesse |  | 5 | **0** | oui | oui | oui |  |
| montenegro |  | 1 | 7 | oui | oui | oui |  |
| royaume-de-majorque |  | 3 | **0** | oui | oui | oui |  |
| duche-de-vratislavie |  | 2 | **0** | oui | **non** | **non** |  |
| royaume-d-est-anglie |  | 4 | **0** | oui | oui | oui | 800-839 |
| electorat-de-hesse-1803 |  | 2 | **0** | **non** | **non** | **non** |  |
| duche-de-mecklembourg-strelitz |  | 12 | **0** | oui | oui | oui |  |
| judicat-de-cagliari |  | 6 | **0** | oui | oui | oui |  |
| principaute-de-beloozero |  | 1 | **0** | oui | oui | **non** |  |
| electorat-de-wurtemberg |  | 1 | **0** | oui | oui | **non** |  |
| taifa-d-albarracin |  | 5 | **0** | oui | oui | oui |  |
| oguz-khan |  | 9 | **0** | oui | oui | oui |  |
| royaume-de-frise |  | 7 | **0** | oui | oui | oui |  |
| principaute-d-achaie |  | 13 | 25 | oui | oui | oui | 1279-1293, 1326-1384 |
| slovenie |  | 1 | 5 | oui | oui | oui |  |
| royaume-de-deheubarth |  | 2 | **0** | oui | oui | **non** |  |
| royaume-du-montenegro |  | 3 | **0** | oui | oui | oui |  |
| duche-de-styrie |  | 6 | **0** | oui | oui | oui |  |
| comte-d-urgell |  | 23 | 29 | oui | oui | oui | 970-999, 1028-1039, 1236-1278 |
| thessalie |  | 2 | **0** | oui | oui | **non** |  |
| domnonee |  | 3 | **0** | oui | oui | **non** |  |
| maine |  | 5 | **0** | oui | oui | oui | 1056-1065, 1111-1449 |
| principaute-de-mingrelie |  | 10 | **0** | oui | oui | **non** | 1579-1611 |
| esrefogullar |  | 2 | **0** | oui | oui | oui |  |
| royaume-d-imerethie |  | 7 | **0** | oui | oui | oui | 1579-1611 |
| taifa-de-carmona |  | 6 | **0** | oui | oui | oui | 1072-1146 |
| despotat-d-arta |  | 5 | **0** | **non** | oui | **non** |  |
| republique-corse |  | 1 | **0** | oui | oui | oui |  |
| bernicie |  | 2 | 11 | oui | oui | oui | 612-632 |
| principaute-d-abkhazie |  | 12 | **0** | oui | oui | **non** | 1579-1611 |
| duche-de-luxembourg |  | 3 | **0** | oui | oui | oui |  |
| touraine |  | 8 | **0** | oui | oui | oui | 1305-1362 |
| taifa-de-tortosa |  | 10 | **0** | oui | oui | oui | 1066-1084 |
| maison-de-luxembourg |  | 5 | 1 | oui | oui | oui |  |
| compagnie-catalane |  | 4 | **0** | oui | oui | oui |  |
| grand-duche-de-wurtzbourg |  | 3 | **0** | oui | oui | oui |  |
| dauphine-de-viennois |  | 5 | **0** | oui | **non** | **non** |  |
| patriarcat-d-aquilee |  | 12 | **0** | oui | oui | **non** |  |
| seisyllwg |  | 4 | **0** | oui | oui | **non** |  |
| principaute-du-montenegro |  | 3 | 2 | oui | oui | **non** |  |
| berga |  | 15 | **0** | oui | oui | oui | 960-989, 1028-1039, 1126-1168 |
| frisons |  | 1 | **0** | oui | oui | oui |  |
| judicat-de-logudoro |  | 5 | **0** | oui | oui | **non** |  |
| comte-d-artois |  | 3 | **0** | oui | oui | oui |  |
| electorat-de-bade |  | 2 | **0** | oui | oui | **non** |  |
| duche-de-parme-et-plaisance |  | 3 | **0** | oui | oui | oui |  |
| duche-de-modene-et-reggio |  | 3 | **0** | oui | oui | oui |  |
| principaute-de-tver |  | 8 | **0** | oui | oui | **non** |  |
| republique-cispadane |  | 1 | **0** | oui | oui | **non** |  |
| taifa-de-silves |  | 4 | **0** | oui | oui | oui | 1066-1146 |
| principaute-de-valona |  | 3 | **0** | **non** | oui | **non** | 1375-1394 |
| royaume-de-powys |  | 14 | **0** | oui | oui | oui | 860-877, 900-910, 947-959, 1040-1084 |
| nijni-novgorod |  | 2 | **0** | oui | oui | oui |  |
| taifa-d-arcos |  | 3 | **0** | oui | oui | oui |  |
| brycheiniog |  | 6 | **0** | oui | oui | **non** | 1056-1065 |
| comte-de-roussillon |  | 9 | **0** | oui | oui | oui |  |
| hwicce |  | 2 | **0** | oui | oui | oui |  |
| principaute-de-gourie |  | 11 | 4 | oui | oui | **non** | 1579-1611 |
| judicat-de-gallura |  | 3 | **0** | oui | oui | oui |  |
| ahilik |  | 1 | **0** | oui | oui | oui |  |
| taifa-de-saltes-et-de-huelva |  | 4 | **0** | oui | oui | oui |  |
| royaume-d-essex |  | 1 | **0** | oui | oui | oui |  |
| duche-de-saxe-cobourg-et-gotha |  | 6 | **0** | oui | oui | oui |  |
| royaume-de-lindsey |  | 3 | **0** | oui | oui | oui |  |
| royaume-de-sobrarbe |  | 1 | 7 | **non** | oui | **non** |  |
| comte-d-aragon |  | 2 | 11 | oui | oui | oui |  |
| republique-ligurienne |  | 4 | **0** | oui | oui | oui |  |
| principaute-de-reuss-branche-cadette |  | 8 | **0** | oui | oui | **non** |  |
| powys-wenwynwyn |  | 1 | **0** | oui | oui | **non** |  |
| royaume-de-glamorgan |  | 3 | **0** | oui | oui | **non** |  |
| comte-d-ulster |  | 1 | **0** | **non** | oui | **non** |  |
| principaute-de-waldeck-pyrmont |  | 5 | **0** | oui | oui | oui |  |
| andorre |  | 8 | 115 | oui | oui | oui |  |
| royaume-de-chypre |  | 6 | **0** | oui | oui | oui |  |
| comte-de-hollande |  | 2 | **0** | oui | oui | oui |  |
| electorat-de-salzbourg |  | 2 | **0** | oui | oui | **non** |  |
| duche-d-athenes |  | 6 | 18 | oui | oui | oui |  |
| taifa-d-algesiras |  | 4 | **0** | oui | oui | oui |  |
| duche-de-cujavie |  | 2 | **0** | oui | oui | **non** |  |
| comte-de-besalu |  | 5 | 3 | oui | oui | **non** | 922-935 |
| principaute-de-ratisbonne |  | 3 | **0** | oui | oui | oui |  |
| royaume-de-sussex |  | 5 | **0** | oui | oui | oui | 692-717 |
| crete-autonome |  | 1 | **0** | oui | oui | oui |  |
| duche-de-liegnitz |  | 2 | **0** | oui | oui | oui |  |
| duche-d-oldenbourg |  | 8 | **0** | oui | oui | **non** |  |
| duche-de-brunswick |  | 5 | **0** | oui | oui | oui |  |
| comte-de-pallars |  | 10 | 7 | oui | oui | oui |  |
| ville-libre-de-dantzig |  | 2 | **0** | oui | oui | oui |  |
| royaume-de-kent |  | 4 | 18 | oui | oui | oui | 692-704 |
| grand-duche-de-saxe-weimar-eisenach |  | 12 | **0** | oui | oui | oui |  |
| vexin |  | 1 | **0** | oui | oui | oui |  |
| bearn |  | 2 | **0** | oui | oui | **non** |  |
| duche-de-schweidnitz-jauer |  | 2 | **0** | oui | oui | **non** |  |
| duche-de-ratibor |  | 1 | **0** | oui | oui | **non** |  |
| duche-de-saxe-altenbourg |  | 11 | **0** | oui | oui | oui |  |
| pallars-sobira |  | 2 | **0** | oui | oui | **non** |  |
| republique-des-sept-iles |  | 4 | **0** | oui | oui | oui |  |
| ville-libre-et-hanseatique-de-lubeck |  | 5 | **0** | oui | oui | **non** |  |
| duche-de-kalisz |  | 1 | **0** | **non** | oui | **non** |  |
| taifa-d-alpuente |  | 4 | **0** | oui | oui | oui |  |
| principaute-de-svanetie |  | 4 | **0** | oui | oui | **non** |  |
| duche-de-saint-sava |  | 1 | **0** | **non** | oui | **non** |  |
| comtat-venaissin |  | 9 | **0** | oui | oui | **non** |  |
| comte-d-ausona |  | 5 | **0** | oui | oui | oui | 1028-1039 |
| luxembourg |  | 9 | 10 | oui | oui | oui |  |
| comte-palatin-de-cephalonie-et-zante |  | 2 | **0** | oui | oui | **non** |  |
| principaute-de-koknese |  | 2 | **0** | **non** | oui | **non** |  |
| seigneurs-terciers-d-eubee |  | 1 | **0** | oui | oui | **non** |  |
| taifa-de-sainte-marie-d-algarve |  | 2 | **0** | oui | oui | oui |  |
| taifa-de-tejada |  | 2 | **0** | **non** | oui | oui |  |
| duche-de-bytom |  | 1 | **0** | **non** | oui | **non** |  |
| rhodes |  | 2 | **0** | oui | oui | oui | -164-1205 |
| duche-d-anhalt |  | 8 | **0** | oui | oui | **non** |  |
| ville-libre-de-cracovie |  | 3 | **0** | oui | oui | **non** |  |
| pallars-jussa |  | 2 | **0** | oui | oui | **non** |  |
| taifa-de-niebla |  | 6 | **0** | oui | oui | oui | 1018-1027, 1056-1146, 1152-1235 |
| hambourg |  | 5 | **0** | oui | oui | oui |  |
| royaume-de-gwent |  | 16 | **0** | oui | oui | **non** | 947-959 |
| dunoding |  | 1 | **0** | oui | oui | **non** |  |
| republique-de-raguse |  | 6 | **0** | oui | oui | oui |  |
| powys-fadog |  | 2 | **0** | oui | oui | **non** |  |
| taifa-de-moron |  | 1 | **0** | oui | oui | oui |  |
| principaute-de-capoue |  | 7 | **0** | oui | oui | oui | 900-989, 1040-1055 |
| principaute-de-theodoros |  | 2 | **0** | oui | oui | oui |  |
| duche-de-naxos |  | 3 | **0** | oui | oui | oui |  |
| principaute-de-schwarzbourg-rudolstadt |  | 2 | **0** | oui | oui | oui |  |
| taifa-de-ronda |  | 1 | **0** | oui | oui | oui |  |
| principaute-de-hohenzollern-sigmaringen |  | 3 | **0** | oui | oui | oui |  |
| republique-de-dantzig |  | 1 | 1 | oui | oui | oui |  |
| duche-de-naples |  | 8 | **0** | oui | oui | oui |  |
| ile-de-man |  | 1 | 2 | oui | oui | oui |  |
| principaute-de-lippe |  | 6 | **0** | oui | oui | **non** |  |
| comte-d-empuries |  | 11 | 30 | oui | oui | **non** |  |
| comte-de-boulogne |  | 2 | **0** | oui | oui | **non** |  |
| ville-libre-de-breme |  | 3 | **0** | **non** | oui | **non** |  |
| wihtware |  | 3 | **0** | oui | oui | **non** |  |
| malte |  | 1 | 12 | oui | oui | oui |  |
| coumanie |  | 1 | **0** | oui | oui | oui |  |
| monaco |  | 9 | 41 | oui | oui | oui | 1794-1813 |
| principaute-d-orange |  | 4 | **0** | oui | oui | oui |  |
| principaute-de-lichtenberg |  | 1 | **0** | oui | oui | **non** |  |
| ville-libre-de-francfort |  | 1 | **0** | oui | oui | oui |  |
| liechtenstein |  | 1 | 6 | oui | oui | oui |  |
| duche-d-amalfi |  | 1 | **0** | oui | oui | oui |  |
| saint-marin |  | 1 | 2 | oui | oui | oui |  |
| canada |  | 4 | 1 | oui | oui | oui |  |
| empire-espagnol |  | 190 | **0** | oui | oui | oui |  |
| bresil |  | 10 | 36 | oui | oui | oui |  |
| empire-du-bresil |  | 14 | 3 | oui | oui | oui |  |
| empire-colonial-portugais |  | 159 | **0** | oui | oui | oui |  |
| grande-colombie |  | 4 | 3 | oui | oui | oui |  |
| premier-empire-mexicain |  | 1 | **0** | oui | oui | oui |  |
| premiere-republique-federale-mexicaine |  | 1 | **0** | oui | oui | oui |  |
| argentine |  | 10 | 57 | oui | oui | oui |  |
| confederation-peruvio-bolivienne |  | 1 | **0** | oui | oui | oui |  |
| republique-centraliste-mexicaine |  | 3 | **0** | oui | oui | oui |  |
| deuxieme-republique-federale-mexicaine |  | 7 | **0** | oui | oui | oui |  |
| second-empire-mexicain |  | 2 | 1 | oui | oui | oui |  |
| mexique |  | 7 | 64 | oui | oui | oui |  |
| empire-inca |  | 7 | 7 | oui | oui | oui |  |
| etats-confederes-d-amerique |  | 5 | 1 | oui | oui | oui |  |
| bolivie |  | 13 | 77 | oui | oui | oui |  |
| provinces-unies-du-rio-de-la-plata |  | 8 | **0** | oui | oui | oui |  |
| confederation-argentine |  | 6 | **0** | oui | oui | oui |  |
| perou |  | 16 | 60 | oui | oui | oui |  |
| republique-de-nouvelle-grenade |  | 2 | **0** | oui | oui | oui |  |
| provinces-unies-de-nouvelle-grenade |  | 6 | **0** | oui | oui | oui |  |
| confederation-grenadine |  | 1 | **0** | oui | oui | oui |  |
| colombie |  | 3 | 65 | oui | oui | oui |  |
| etats-unis-de-colombie |  | 1 | **0** | oui | oui | oui |  |
| venezuela |  | 5 | 64 | oui | oui | oui |  |
| chili |  | 16 | 45 | oui | oui | oui |  |
| liga-federal |  | 2 | **0** | **non** | oui | **non** |  |
| confederation-iroquoise |  | 26 | **0** | oui | oui | oui |  |
| republique-federale-d-amerique-centrale |  | 1 | 10 | oui | oui | oui |  |
| republique-du-texas |  | 1 | 4 | oui | oui | oui |  |
| paraguay |  | 11 | 58 | oui | oui | oui |  |
| premiere-republique-du-venezuela |  | 2 | **0** | oui | oui | oui |  |
| cites-etats-mayas |  | 17 | **0** | oui | oui | oui |  |
| nouvelle-neerlande |  | 13 | **0** | oui | oui | oui |  |
| republique-du-rio-grande |  | 2 | **0** | oui | oui | oui |  |
| republique-riograndense |  | 1 | **0** | oui | oui | **non** |  |
| nouvelle-france |  | 35 | 32 | oui | oui | oui |  |
| etat-de-buenos-aires |  | 2 | **0** | oui | oui | **non** |  |
| missions-jesuites-des-guaranis |  | 6 | **0** | oui | oui | **non** |  |
| equateur |  | 7 | 44 | oui | oui | oui |  |
| empire-azteque |  | 11 | 8 | oui | oui | oui |  |
| empire-colonial-anglais |  | 31 | **0** | oui | oui | oui |  |
| guyana |  | 2 | **0** | oui | oui | oui |  |
| guyana-1973 |  | 1 | 10 | oui | oui | oui |  |
| etat-libre-de-cundinamarca |  | 1 | **0** | oui | oui | oui |  |
| uruguay |  | 4 | 66 | oui | oui | oui |  |
| republique-de-basse-californie |  | 2 | **0** | oui | oui | **non** |  |
| antilles-neerlandaises |  | 10 | **0** | oui | oui | oui |  |
| suriname |  | 1 | 10 | oui | oui | oui |  |
| junte-de-guayaquil |  | 1 | **0** | oui | oui | oui |  |
| guatemala |  | 6 | 53 | oui | oui | oui |  |
| louisiane |  | 2 | **0** | oui | oui | oui |  |
| nicaragua |  | 6 | 96 | oui | oui | oui |  |
| cuba |  | 1 | 27 | oui | oui | oui |  |
| republique-de-cuba |  | 4 | **0** | oui | oui | oui |  |
| honduras |  | 8 | 82 | oui | oui | oui |  |
| republique-d-haiti |  | 2 | **0** | oui | oui | oui |  |
| empire-colonial-francais |  | 8 | **0** | oui | oui | oui | 1792-1804 |
| chimor |  | 7 | **0** | oui | oui | **non** |  |
| panama |  | 2 | 23 | oui | oui | oui |  |
| france-libre |  | 5 | **0** | oui | oui | oui |  |
| royaume-tarasque |  | 11 | **0** | oui | oui | oui |  |
| pueblos-ancestraux |  | 3 | **0** | oui | oui | oui |  |
| republique-dominicaine |  | 3 | 66 | oui | oui | oui |  |
| civilisation-zapoteque |  | 6 | **0** | oui | oui | oui |  |
| costa-rica |  | 1 | 46 | oui | oui | oui |  |
| itza |  | 3 | **0** | oui | oui | oui |  |
| republique-d-haiti-1807 |  | 2 | **0** | oui | oui | **non** |  |
| second-empire-d-haiti |  | 1 | 1 | oui | oui | oui |  |
| republique-d-haiti-1859 |  | 4 | **0** | oui | oui | oui | 1916-1935 |
| haiti-des-duvalier |  | 1 | 2 | oui | oui | **non** |  |
| haiti |  | 1 | 56 | oui | oui | oui |  |
| saint-domingue |  | 1 | **0** | oui | oui | oui |  |
| premier-empire-d-haiti |  | 1 | 1 | oui | oui | oui |  |
| republique-du-vermont |  | 1 | **0** | oui | oui | oui |  |
| groenland-norrois |  | 2 | **0** | oui | oui | oui | 1272-1362 |
| compagnie-du-nord-ouest |  | 16 | **0** | oui | oui | oui |  |
| territoires-britanniques-d-outre-mer |  | 1 | **0** | oui | oui | oui |  |
| los-altos |  | 2 | **0** | oui | oui | oui |  |
| belize |  | 1 | 1 | oui | oui | oui |  |
| colonie-de-guyane |  | 1 | **0** | oui | oui | oui |  |
| royaume-mosquito |  | 1 | 16 | oui | oui | oui |  |
| salvador |  | 2 | 43 | oui | oui | oui | 1979-1991 |
| culture-classique-de-veracruz |  | 3 | **0** | oui | oui | **non** |  |
| royaume-de-cuzco |  | 3 | **0** | oui | oui | **non** |  |
| teotihuacan |  | 3 | **0** | oui | oui | oui |  |
| nouvelle-suede |  | 2 | **0** | oui | oui | oui |  |
| france-antarctique |  | 3 | **0** | oui | oui | oui |  |
| trinite-et-tobago |  | 1 | 7 | oui | oui | oui |  |
| tolteques |  | 2 | **0** | oui | oui | oui |  |
| tezcoco |  | 2 | **0** | oui | oui | **non** |  |
| mexico-tenochtitlan |  | 1 | 11 | oui | oui | oui |  |
| curacao |  | 1 | 1 | oui | oui | oui |  |
| dominique |  | 1 | 12 | oui | oui | oui |  |
| barbade |  | 1 | 2 | oui | oui | oui |  |
| sainte-lucie |  | 1 | 1 | oui | oui | oui |  |
| antigua-et-barbuda |  | 1 | 1 | oui | oui | oui |  |
| saint-vincent-et-les-grenadines |  | 1 | 1 | oui | oui | oui |  |
| saint-christophe |  | 1 | **0** | oui | oui | oui |  |
| grenade |  | 1 | 1 | oui | oui | oui |  |
| aruba |  | 1 | 1 | oui | oui | oui |  |
| saint-martin |  | 1 | 2 | oui | oui | oui |  |
| nazca |  | **0** | **0** | oui | oui | oui |  |
| moche |  | **0** | **0** | oui | oui | oui |  |
| culture-lima |  | **0** | **0** | oui | oui | **non** |  |
| recuay |  | **0** | **0** | oui | oui | oui |  |
| tiwanaku |  | **0** | **0** | oui | oui | oui |  |
| wari |  | **0** | **0** | **non** | oui | oui |  |
| sican |  | **0** | **0** | oui | oui | oui |  |
| chachapoyas |  | **0** | **0** | oui | oui | **non** |  |
| chancay |  | **0** | **0** | oui | oui | **non** |  |
| chincha |  | **0** | **0** | oui | oui | **non** |  |
| royaumes-aymaras |  | **0** | **0** | **non** | oui | **non** |  |
| muiscas |  | **0** | **0** | oui | oui | oui |  |
| taironas |  | **0** | **0** | oui | oui | **non** |  |
| quimbayas |  | **0** | **0** | oui | oui | oui |  |
| san-agustin |  | **0** | **0** | **non** | oui | **non** |  |
| canaris |  | **0** | **0** | oui | oui | oui |  |
| mantenos |  | **0** | **0** | oui | oui | **non** |  |
| marajoara |  | **0** | **0** | oui | oui | **non** |  |
| tapajos |  | **0** | **0** | oui | oui | **non** |  |
| mapuches |  | **0** | **0** | oui | oui | oui |  |
| guaranis |  | **0** | **0** | oui | oui | oui |  |
| tupinambas |  | **0** | **0** | oui | oui | **non** |  |
| diaguitas |  | **0** | **0** | oui | oui | **non** |  |
| tainos |  | **0** | **0** | oui | oui | oui |  |
| kalinagos |  | **0** | **0** | oui | oui | **non** |  |
| culture-mississippienne |  | **0** | **0** | oui | oui | oui |  |
| hopewell |  | **0** | **0** | oui | oui | oui |  |
| fremont |  | **0** | **0** | oui | oui | **non** |  |
| hohokam |  | **0** | **0** | oui | oui | oui |  |
| mogollon |  | **0** | **0** | oui | oui | oui |  |
| paquime |  | **0** | **0** | oui | oui | **non** |  |
| huasteques |  | **0** | **0** | **non** | oui | **non** |  |
| mixteques |  | **0** | **0** | **non** | oui | oui |  |
| totonaques |  | **0** | **0** | **non** | oui | **non** |  |
| xochicalco |  | **0** | **0** | oui | oui | oui |  |
| tlaxcala |  | **0** | **0** | **non** | oui | **non** |  |
| teuchitlan |  | **0** | **0** | oui | oui | oui |  |
| lencas |  | **0** | **0** | oui | oui | **non** |  |
| nicaraos |  | **0** | **0** | **non** | oui | **non** |  |
| grand-cocle |  | **0** | **0** | **non** | oui | **non** |  |
| diquis |  | **0** | **0** | oui | oui | **non** |  |
| dorset |  | **0** | **0** | oui | oui | **non** |  |
| thule |  | **0** | **0** | oui | oui | oui |  |
| comanches |  | **0** | **0** | oui | oui | oui |  |
| lakotas |  | **0** | **0** | oui | oui | oui |  |
| dakotas |  | **0** | **0** | oui | oui | oui |  |
| apaches |  | **0** | **0** | oui | oui | oui |  |
| navajos |  | **0** | **0** | oui | oui | oui |  |
| hopis |  | **0** | **0** | oui | oui | oui |  |
| pueblos |  | **0** | **0** | oui | oui | oui |  |
| cheyennes |  | **0** | **0** | oui | oui | oui |  |
| arapahos |  | **0** | **0** | oui | oui | oui |  |
| kiowas |  | **0** | **0** | oui | oui | oui |  |
| crows |  | **0** | **0** | oui | oui | oui |  |
| pieds-noirs |  | **0** | **0** | oui | oui | **non** |  |
| cris |  | **0** | **0** | oui | oui | oui |  |
| assiniboines |  | **0** | **0** | oui | oui | **non** |  |
| ojibwes |  | **0** | **0** | oui | oui | oui |  |
| mandans |  | **0** | **0** | oui | oui | oui |  |
| pawnees |  | **0** | **0** | oui | oui | oui |  |
| osages |  | **0** | **0** | oui | oui | oui |  |
| cherokees |  | **0** | **0** | oui | oui | oui |  |
| creeks |  | **0** | **0** | oui | oui | oui |  |
| chickasaws |  | **0** | **0** | oui | oui | oui |  |
| choctaws |  | **0** | **0** | oui | oui | oui |  |
| seminoles |  | **0** | **0** | oui | oui | oui |  |
| shawnees |  | **0** | **0** | oui | oui | oui |  |
| miamis |  | **0** | **0** | oui | oui | oui |  |
| illinois |  | **0** | **0** | oui | oui | **non** |  |
| hurons |  | **0** | **0** | oui | oui | oui |  |
| algonquins |  | **0** | **0** | oui | oui | **non** |  |
| innus |  | **0** | **0** | oui | oui | **non** |  |
| mikmaqs |  | **0** | **0** | oui | oui | oui |  |
| abenaquis |  | **0** | **0** | oui | oui | oui |  |
| wampanoags |  | **0** | **0** | oui | oui | oui |  |
| powhatans |  | **0** | **0** | oui | oui | **non** |  |
| lenapes |  | **0** | **0** | oui | oui | oui |  |
| beothuks |  | **0** | **0** | oui | oui | **non** |  |
| timucuas |  | **0** | **0** | oui | oui | **non** |  |
| calusas |  | **0** | **0** | oui | oui | **non** |  |
| natchez |  | **0** | **0** | oui | oui | oui |  |
| caddos |  | **0** | **0** | oui | oui | **non** |  |
| shoshones |  | **0** | **0** | oui | oui | oui |  |
| utes |  | **0** | **0** | oui | oui | oui |  |
| nez-perces |  | **0** | **0** | oui | oui | oui |  |
| paiutes |  | **0** | **0** | **non** | oui | oui |  |
| chumash |  | **0** | **0** | oui | oui | oui |  |
| yokuts |  | **0** | **0** | oui | oui | oui |  |
| chinooks |  | **0** | **0** | oui | oui | oui |  |
| salish-de-la-cote |  | **0** | **0** | oui | oui | **non** |  |
| haidas |  | **0** | **0** | oui | oui | oui |  |
| tsimshians |  | **0** | **0** | oui | oui | **non** |  |
| kwakwakawakw |  | **0** | **0** | oui | oui | **non** |  |
| tlingits |  | **0** | **0** | oui | oui | **non** |  |
| denes |  | **0** | **0** | oui | oui | **non** |  |
| yupiks |  | **0** | **0** | **non** | oui | **non** |  |
| inuits |  | **0** | **0** | oui | oui | oui |  |
| chichimeques |  | **0** | **0** | oui | oui | **non** |  |
| yaquis |  | **0** | **0** | oui | oui | **non** |  |
| tarahumaras |  | **0** | **0** | oui | oui | oui |  |
| seris |  | **0** | **0** | oui | oui | oui |  |
| tehuelches |  | **0** | **0** | oui | oui | oui |  |
| selknams |  | **0** | **0** | oui | oui | oui |  |
| ranqueles |  | **0** | **0** | oui | oui | **non** |  |
| querandies |  | **0** | **0** | oui | oui | **non** |  |
| charruas |  | **0** | **0** | oui | oui | oui |  |
| guaicurus |  | **0** | **0** | oui | oui | **non** |  |
| tobas |  | **0** | **0** | oui | oui | **non** |  |
| chiriguanos |  | **0** | **0** | oui | oui | **non** |  |
| wayuu |  | **0** | **0** | oui | oui | oui |  |
| shuars |  | **0** | **0** | oui | oui | **non** |  |
| ashaninkas |  | **0** | **0** | oui | oui | **non** |  |
| omaguas |  | **0** | **0** | **non** | oui | **non** |  |
| lokonos |  | **0** | **0** | oui | oui | **non** |  |
| yanomamis |  | **0** | **0** | oui | oui | oui |  |
| kayapos |  | **0** | **0** | oui | oui | oui |  |
| xavantes |  | **0** | **0** | oui | oui | **non** |  |
| botocudos |  | **0** | **0** | oui | oui | **non** |  |
| drevlianes |  | **0** | **0** | oui | oui | **non** |  |
| polianes |  | **0** | **0** | oui | oui | **non** |  |
| severianes |  | **0** | **0** | oui | oui | **non** |  |
| krivitches |  | **0** | **0** | oui | oui | **non** |  |
| slovenes-de-l-ilmen |  | **0** | **0** | oui | oui | **non** |  |
| viatitches |  | **0** | **0** | oui | oui | **non** |  |
| radimitches |  | **0** | **0** | **non** | oui | **non** |  |
| dregovitches |  | **0** | **0** | **non** | oui | **non** |  |
| volhyniens |  | **0** | **0** | **non** | oui | **non** |  |
| croates-blancs |  | **0** | **0** | oui | oui | **non** |  |
| polanes |  | **0** | **0** | oui | oui | **non** |  |
| vislanes |  | **0** | **0** | oui | oui | **non** |  |
| silesiens |  | **0** | **0** | oui | oui | **non** |  |
| pomeraniens |  | **0** | **0** | oui | oui | oui |  |
| mazoviens |  | **0** | **0** | oui | oui | **non** |  |
| sorabes |  | **0** | **0** | **non** | oui | **non** |  |
| veletes |  | **0** | **0** | oui | oui | **non** |  |
| bohemiens |  | **0** | **0** | **non** | oui | **non** |  |
| moraves |  | **0** | **0** | **non** | oui | **non** |  |
| antes |  | **0** | **0** | oui | oui | oui |  |
| sclavenes |  | **0** | **0** | **non** | oui | oui |  |
| prussiens |  | **0** | **0** | oui | oui | oui |  |
| yotvingiens |  | **0** | **0** | **non** | oui | **non** |  |
| aukstaitiens |  | **0** | **0** | oui | oui | **non** |  |
| samogitiens |  | **0** | **0** | oui | oui | oui |  |
| latgaliens |  | **0** | **0** | oui | oui | **non** |  |
| semigaliens |  | **0** | **0** | oui | oui | **non** |  |
| coures |  | **0** | **0** | oui | oui | **non** |  |
| lives |  | **0** | **0** | oui | oui | oui |  |
| estes |  | **0** | **0** | oui | oui | oui |  |
| galindiens-de-l-est |  | **0** | **0** | **non** | oui | **non** |  |
| finnois |  | **0** | **0** | **non** | oui | **non** |  |
| tavastes |  | **0** | **0** | **non** | oui | **non** |  |
| careliens |  | **0** | **0** | oui | oui | oui |  |
| samis |  | **0** | **0** | oui | oui | oui |  |
| vepses |  | **0** | **0** | oui | oui | oui |  |
| meriens |  | **0** | **0** | oui | oui | **non** |  |
| mouromiens |  | **0** | **0** | oui | oui | **non** |  |
| mordves |  | **0** | **0** | oui | oui | oui |  |
| maris |  | **0** | **0** | oui | oui | oui |  |
| komis |  | **0** | **0** | oui | oui | oui |  |
| oudmourtes |  | **0** | **0** | oui | oui | oui |  |
| bachkirs |  | **0** | **0** | oui | oui | oui |  |
| nenets |  | **0** | **0** | oui | oui | oui |  |
| koutrigoures |  | **0** | **0** | oui | oui | **non** |  |
| petchenegues |  | **0** | **0** | oui | oui | oui |  |
| alains |  | 2 | **0** | oui | oui | oui |  |
| circassiens |  | **0** | **0** | oui | oui | oui |  |
| tchetchenes |  | **0** | **0** | oui | oui | oui |  |
| saxons |  | **0** | **0** | oui | oui | oui |  |
| varnes |  | **0** | **0** | oui | oui | **non** |  |
| herules |  | **0** | **0** | oui | oui | oui |  |
| pictes |  | **0** | **0** | oui | oui | oui |  |
| connacht |  | **0** | **0** | oui | oui | **non** |  |
| munster |  | **0** | **0** | oui | oui | oui |  |
| leinster |  | **0** | **0** | **non** | oui | **non** |  |
| meath |  | **0** | **0** | oui | oui | **non** |  |
| ulaid |  | **0** | **0** | oui | oui | **non** |  |
| ailech |  | **0** | **0** | oui | oui | **non** |  |
| vascons |  | **0** | **0** | oui | oui | **non** |  |
| serbes |  | **0** | **0** | oui | oui | oui |  |
| afrique-francaise |  | 38 | **0** | oui | oui | **non** |  |
| afrique-britannique |  | 31 | **0** | oui | oui | oui |  |
| empire-colonial-italien |  | 15 | **0** | oui | oui | oui |  |
| empire-colonial-allemand |  | 13 | **0** | oui | oui | oui |  |
| afrique-orientale-britannique |  | 4 | **0** | oui | oui | oui |  |
| congo-belge |  | 10 | **0** | oui | oui | oui |  |
| afrique-du-sud |  | 7 | 1 | oui | oui | oui |  |
| republique-democratique-du-congo |  | 4 | 1 | oui | oui | oui | 1973-1995 |
| zaire |  | 1 | 1 | oui | oui | oui |  |
| republique-populaire-d-angola |  | 2 | **0** | oui | oui | oui |  |
| angola |  | 1 | 1 | oui | oui | oui |  |
| cote-de-l-or |  | 13 | **0** | oui | oui | oui |  |
| empire-romain |  | 55 | **0** | oui | oui | oui |  |
| ethiopie |  | 6 | 1 | oui | oui | oui |  |
| colonie-du-cap |  | 18 | **0** | oui | oui | oui |  |
| empire-ethiopien |  | 19 | **0** | oui | oui | oui |  |
| tanzanie |  | 6 | 1 | oui | oui | oui |  |
| nigeria |  | 2 | 1 | oui | oui | oui |  |
| namibie |  | 1 | 1 | oui | oui | oui |  |
| zambie |  | 1 | 1 | oui | oui | oui |  |
| mozambique |  | 1 | 1 | oui | oui | oui |  |
| madagascar |  | 1 | 1 | oui | oui | oui |  |
| soudan-du-sud |  | 1 | 1 | oui | oui | oui |  |
| republique-centrafricaine |  | 2 | 1 | oui | oui | oui |  |
| botswana |  | 2 | 1 | oui | oui | oui |  |
| empire-achemenide |  | 14 | **0** | oui | oui | oui |  |
| royaume-ptolemaique |  | 30 | 5 | oui | oui | oui | -323--308 |
| xxxe-dynastie-egyptienne |  | 3 | **0** | oui | oui | oui |  |
| kenya |  | 1 | 1 | oui | oui | oui |  |
| cameroun |  | 2 | 1 | oui | oui | oui |  |
| royaume-merina |  | 11 | **0** | oui | oui | oui |  |
| nouvel-empire |  | 5 | **0** | oui | oui | oui |  |
| royaume-de-macedoine |  | 34 | **0** | oui | oui | oui |  |
| republique-romaine-antique |  | 49 | **0** | oui | oui | oui |  |
| rhodesie |  | 1 | **0** | oui | oui | oui |  |
| zimbabwe-rhodesie |  | 2 | **0** | oui | oui | **non** |  |
| zimbabwe |  | 1 | 1 | oui | oui | oui |  |
| royaume-seleucide |  | 31 | **0** | oui | oui | oui | -77--67 |
| republique-du-congo |  | 1 | 1 | oui | oui | oui |  |
| numidie |  | 4 | **0** | oui | oui | oui |  |
| carthage |  | 29 | **0** | oui | oui | oui |  |
| republique-sud-africaine-du-transvaal |  | 5 | **0** | oui | oui | oui |  |
| cote-d-ivoire |  | 1 | 1 | oui | oui | oui |  |
| colonie-neerlandaise-du-cap |  | 7 | **0** | **non** | oui | oui |  |
| empire-palmyrenien |  | 2 | **0** | oui | oui | oui |  |
| royaume-de-koush |  | 6 | **0** | oui | oui | oui |  |
| empire-neo-assyrien |  | 10 | **0** | oui | oui | oui |  |
| xxvie-dynastie-egyptienne |  | 3 | 1 | oui | oui | oui |  |
| moyen-empire |  | 3 | **0** | oui | oui | oui |  |
| xxie-dynastie-egyptienne |  | 2 | **0** | oui | oui | oui |  |
| xxiie-dynastie-egyptienne |  | 2 | **0** | oui | oui | oui |  |
| empire-romain-d-occident |  | 18 | **0** | oui | oui | oui |  |
| ghana |  | 1 | 1 | oui | oui | oui |  |
| dominion-du-ghana |  | 2 | 1 | oui | oui | **non** |  |
| gabon |  | 1 | 1 | oui | oui | oui |  |
| mauretanie |  | 7 | **0** | oui | oui | oui |  |
| algerie-francaise |  | 5 | **0** | oui | oui | oui |  |
| empire-du-ghana |  | 3 | **0** | oui | oui | oui |  |
| royaume-de-sosso |  | 1 | **0** | oui | oui | oui |  |
| ouganda |  | 3 | 1 | oui | oui | oui |  |
| empire-ashanti |  | 12 | **0** | oui | oui | oui |  |
| etat-libre-d-orange |  | 3 | **0** | oui | oui | oui |  |
| cyrenaique |  | 3 | **0** | oui | oui | oui | -291--273, -247--111 |
| benin |  | 1 | 1 | oui | oui | oui |  |
| royaume-de-kongo |  | 3 | **0** | oui | oui | oui |  |
| malawi |  | 2 | 1 | oui | oui | oui |  |
| royaume-bambara-de-segou |  | 7 | **0** | oui | oui | **non** | 1757-1768 |
| liberia |  | 5 | 1 | oui | oui | oui |  |
| royaume-d-oyo |  | 10 | **0** | oui | oui | oui |  |
| makurie |  | 11 | **0** | oui | oui | oui | 1279-1293 |
| royaume-lunda |  | 3 | **0** | oui | oui | **non** |  |
| colonie-du-natal |  | 8 | **0** | oui | oui | oui |  |
| ankhouennefer |  | 2 | **0** | oui | oui | oui |  |
| periode-thinite |  | 2 | **0** | oui | oui | oui |  |
| ancien-empire-de-l-egypte |  | 4 | **0** | oui | oui | oui |  |
| premiere-periode-intermediaire-egyptienne |  | 1 | **0** | oui | oui | oui |  |
| togo |  | 2 | 1 | oui | oui | oui |  |
| nobatie |  | 2 | **0** | oui | oui | oui |  |
| xxiiie-dynastie-egyptienne |  | 2 | **0** | oui | oui | oui |  |
| royaume-d-afrique |  | 2 | **0** | oui | oui | oui |  |
| republique-du-natalia |  | 2 | **0** | oui | oui | oui |  |
| xve-dynastie-egyptienne |  | 2 | **0** | oui | oui | oui |  |
| lesotho |  | 1 | 1 | oui | oui | oui |  |
| royaume-zoulou |  | 5 | **0** | oui | oui | oui |  |
| rwanda |  | 3 | 1 | oui | oui | oui |  |
| cites-grecques |  | 63 | **0** | oui | oui | oui | -271--226 |
| alodie |  | 3 | **0** | oui | oui | oui |  |
| phenicie |  | 24 | **0** | oui | oui | oui |  |
| etablissements-francais-de-l-inde |  | 22 | **0** | oui | oui | oui |  |
| zagwes |  | 3 | 1 | oui | oui | oui |  |
| compagnie-neerlandaise-des-indes-orientales |  | 35 | **0** | oui | oui | oui |  |
| hyksos |  | 3 | **0** | oui | oui | oui |  |
| erythree |  | 1 | 1 | oui | oui | oui |  |
| cap-vert-portugais |  | 6 | **0** | oui | oui | **non** |  |
| guinee-bissau |  | 1 | 3 | oui | oui | oui |  |
| guinee-equatoriale |  | 1 | 1 | oui | oui | oui |  |
| xvie-dynastie-egyptienne |  | 1 | **0** | oui | oui | oui |  |
| burundi |  | 1 | 1 | oui | oui | oui |  |
| eswatini |  | 3 | 1 | oui | oui | oui | 1908-1968 |
| cote-de-l-or-neerlandaise |  | 15 | **0** | oui | oui | oui |  |
| nieuwe-republiek |  | 2 | **0** | oui | oui | **non** |  |
| maurice-royaume-du-commonwealth |  | 2 | **0** | oui | oui | **non** |  |
| maurice |  | 1 | 1 | oui | oui | oui |  |
| cap-vert |  | 1 | 1 | oui | oui | oui |  |
| republique-populaire-de-zanzibar |  | 2 | **0** | oui | oui | oui |  |
| colonie-de-sierra-leone |  | 1 | **0** | **non** | **non** | **non** |  |
| cameroun-allemand |  | 1 | **0** | oui | oui | oui |  |
| sao-tome-et-principe |  | 1 | 1 | oui | oui | oui |  |
| taifa-de-ceuta |  | 2 | **0** | **non** | oui | oui |  |
| cote-de-l-or-danoise |  | 5 | **0** | oui | oui | oui |  |
| zone-internationale-de-tanger |  | 2 | **0** | oui | oui | oui |  |
| seychelles |  | 1 | 1 | oui | oui | oui |  |
| royaume-de-kerma |  | **0** | **0** | **non** | oui | oui |  |
| dmt |  | **0** | **0** | oui | oui | oui |  |
| culture-nok |  | **0** | **0** | oui | oui | oui |  |
| garamantes |  | **0** | **0** | oui | oui | oui |  |
| royaume-d-aksoum |  | 8 | **0** | oui | oui | oui |  |
| sultanat-de-kilwa |  | **0** | **0** | oui | oui | oui |  |
| royaumes-haoussa |  | **0** | **0** | oui | oui | oui |  |
| royaume-de-mapungubwe |  | **0** | **0** | **non** | oui | oui |  |
| royaume-du-benin |  | **0** | **0** | oui | oui | oui |  |
| royaume-du-zimbabwe |  | **0** | **0** | **non** | oui | **non** |  |
| ajuran |  | **0** | **0** | oui | oui | oui |  |
| buganda |  | **0** | **0** | oui | oui | **non** |  |
| empire-du-jolof |  | **0** | **0** | oui | oui | oui |  |
| royaume-de-kaffa |  | **0** | **0** | oui | oui | **non** |  |
| royaume-de-dagbon |  | **0** | **0** | oui | oui | oui |  |
| royaume-du-mutapa |  | **0** | **0** | oui | oui | oui |  |
| royaumes-mossi |  | **0** | **0** | oui | oui | oui |  |
| royaume-du-rwanda |  | **0** | **0** | oui | oui | **non** |  |
| royaume-de-ndongo |  | **0** | **0** | oui | oui | **non** |  |
| royaume-du-cayor |  | **0** | **0** | oui | oui | oui |  |
| royaume-de-loango |  | **0** | **0** | oui | oui | **non** |  |
| royaume-du-dahomey |  | **0** | 1 | oui | oui | oui |  |
| royaume-kuba |  | **0** | **0** | oui | oui | oui |  |
| empire-rozvi |  | **0** | **0** | oui | oui | **non** |  |
| royaume-du-burundi |  | **0** | **0** | oui | oui | **non** |  |
| imamat-du-fouta-djalon |  | **0** | **0** | oui | oui | oui |  |
| dynastie-yuan |  | 4 | **0** | oui | oui | oui |  |
| dynastie-qing |  | 59 | **0** | oui | oui | oui |  |
| republique-populaire-de-chine |  | 7 | 1 | oui | oui | oui |  |
| dynastie-tang |  | 30 | **0** | oui | oui | oui |  |
| republique-de-chine |  | 17 | **0** | oui | oui | oui | 1916-1929 |
| restauration-imperiale-chinoise |  | 1 | 1 | oui | oui | oui |  |
| kuomintang |  | 9 | **0** | oui | oui | oui |  |
| xiongnu |  | 26 | **0** | oui | oui | oui |  |
| xianbei |  | 10 | **0** | oui | oui | oui |  |
| dynastie-ming |  | 29 | **0** | oui | oui | oui |  |
| empire-du-japon |  | 26 | **0** | oui | oui | oui |  |
| dynastie-yuan-du-nord |  | 18 | 3 | oui | oui | oui | 1440-1467 |
| quatre-oirats |  | 11 | **0** | oui | oui | **non** | 1475-1581 |
| turgesh |  | 3 | **0** | oui | oui | oui |  |
| khaganat-ouigour |  | 9 | **0** | oui | oui | oui |  |
| khaganat-rouran |  | 11 | **0** | oui | oui | oui |  |
| dynastie-han |  | 30 | **0** | oui | oui | oui | 14-29 |
| raj-britannique |  | 16 | **0** | oui | oui | oui |  |
| dynastie-xin |  | 4 | **0** | oui | oui | oui |  |
| dynastie-jin |  | 22 | **0** | oui | oui | oui |  |
| khanat-dzoungar |  | 14 | **0** | oui | oui | oui | 1619-1635 |
| empire-du-tibet |  | 27 | **0** | oui | oui | oui |  |
| compagnie-anglaise-des-indes-orientales |  | 40 | **0** | oui | oui | oui |  |
| empire-maurya |  | 7 | **0** | oui | oui | oui |  |
| khalkhas |  | 8 | **0** | oui | oui | **non** |  |
| dynastie-sui |  | 8 | **0** | oui | oui | oui |  |
| shvetahuna |  | 7 | **0** | oui | oui | oui |  |
| parti-communiste-chinois |  | 9 | **0** | oui | oui | oui |  |
| royaume-de-wei |  | 3 | **0** | oui | oui | oui |  |
| toumetes |  | 12 | **0** | oui | oui | **non** |  |
| jin-posterieurs-1616 |  | 8 | **0** | oui | oui | oui |  |
| empire-parthe |  | 29 | 1 | oui | oui | oui |  |
| kara-khitans |  | 9 | **0** | oui | oui | oui |  |
| inde |  | 11 | 1 | oui | oui | oui |  |
| dynastie-song |  | 14 | **0** | oui | oui | oui |  |
| liu-song |  | 3 | **0** | oui | oui | oui |  |
| dynastie-jin-1126 |  | 6 | **0** | oui | oui | oui |  |
| empire-gupta |  | 13 | **0** | oui | oui | oui |  |
| empire-kouchan |  | 16 | **0** | oui | oui | oui |  |
| royaume-des-medes |  | 2 | **0** | **non** | oui | oui |  |
| dynastie-qi-du-sud |  | 2 | **0** | oui | oui | oui |  |
| dynastie-liang |  | 4 | **0** | oui | oui | oui |  |
| dynastie-liao |  | 9 | **0** | oui | oui | oui |  |
| dynastie-qin |  | 6 | **0** | oui | oui | oui |  |
| dynastie-des-ming-du-sud |  | 6 | **0** | oui | oui | oui |  |
| qin-anterieur |  | 7 | **0** | oui | oui | **non** |  |
| republique-populaire-mongole |  | 14 | **0** | oui | oui | oui |  |
| tibetains |  | 10 | **0** | oui | oui | oui |  |
| khaganat-de-mongolie-du-bogdo |  | 7 | **0** | oui | oui | oui |  |
| mongolie |  | 1 | 1 | oui | oui | oui |  |
| dynastie-zhou-du-nord |  | 3 | **0** | oui | oui | **non** |  |
| tibet-1363 |  | 32 | **0** | oui | oui | oui |  |
| tang-posterieurs |  | 1 | **0** | oui | oui | oui |  |
| qin |  | 14 | **0** | oui | oui | **non** |  |
| dynastie-mahameghavahana |  | 2 | **0** | **non** | oui | **non** |  |
| empire-nanda |  | 4 | **0** | oui | oui | oui |  |
| indo-scythes |  | 16 | **0** | oui | oui | oui |  |
| tibet |  | 14 | **0** | oui | oui | oui |  |
| royaume-greco-bactrien |  | 9 | **0** | oui | oui | oui |  |
| royaume-de-wu |  | 6 | **0** | oui | oui | oui |  |
| dynastie-taungu |  | 26 | **0** | oui | oui | oui |  |
| dynastie-pala |  | 26 | **0** | oui | oui | oui |  |
| dynastie-wei-du-nord |  | 15 | **0** | oui | oui | oui |  |
| empire-marathe |  | 28 | **0** | oui | oui | oui | 1691-1717 |
| kanva |  | 3 | **0** | oui | oui | **non** |  |
| dynastie-shunga |  | 5 | **0** | oui | oui | oui |  |
| yuezhi |  | 13 | **0** | oui | oui | oui |  |
| rashtrakuta |  | 19 | **0** | oui | oui | oui |  |
| harsha |  | 6 | **0** | oui | oui | oui |  |
| royaume-kidarite |  | 7 | **0** | oui | oui | oui |  |
| zhou-posterieurs |  | 1 | 3 | oui | oui | **non** |  |
| dynastie-chen |  | 3 | **0** | oui | oui | oui |  |
| dynastie-wei-de-l-ouest |  | 4 | **0** | oui | oui | **non** |  |
| dynastie-qi-du-nord |  | 2 | **0** | oui | oui | **non** |  |
| pratihara |  | 22 | **0** | oui | oui | oui |  |
| royaume-de-shu |  | 2 | 2 | oui | oui | oui |  |
| jin-posterieurs |  | 2 | **0** | oui | oui | oui | 922-935 |
| han-posterieurs |  | 2 | **0** | oui | oui | **non** |  |
| liang-posterieurs |  | 3 | **0** | oui | oui | oui |  |
| chalukya |  | 13 | **0** | oui | oui | oui |  |
| yan-anterieur |  | 2 | **0** | oui | oui | **non** |  |
| empire-khmer |  | 16 | **0** | oui | oui | oui |  |
| satavahana |  | 18 | **0** | oui | oui | oui |  |
| indo-sassanides |  | 3 | **0** | oui | oui | oui |  |
| satrapes-occidentaux |  | 18 | **0** | oui | oui | **non** |  |
| royaumes-indo-grecs |  | 9 | **0** | oui | oui | oui | -77--51 |
| civilisation-de-la-vallee-de-l-indus |  | 7 | **0** | oui | oui | oui |  |
| protectorat-des-regions-de-l-ouest |  | 15 | **0** | oui | oui | **non** | 224-305 |
| royaume-de-nanzhao |  | 9 | **0** | oui | oui | **non** |  |
| tang-du-sud |  | 3 | **0** | oui | oui | oui |  |
| dynastie-zhou |  | 1 | 3 | oui | oui | oui |  |
| royaume-ouighour-de-qocho |  | 5 | **0** | oui | oui | **non** |  |
| birmanie |  | 10 | 1 | oui | oui | oui | 1885-1947 |
| shaishunaga |  | 3 | 3 | oui | oui | **non** |  |
| zhao-posterieur |  | 3 | **0** | oui | oui | **non** |  |
| empire-vakataka |  | 10 | **0** | oui | oui | **non** |  |
| zhao-anterieur |  | 4 | **0** | oui | oui | **non** |  |
| majapahit |  | 9 | **0** | oui | oui | oui |  |
| empire-neo-babylonien |  | 4 | **0** | oui | oui | oui |  |
| dynastie-wei-de-l-est |  | 2 | **0** | oui | oui | **non** |  |
| indochine-francaise |  | 27 | **0** | oui | oui | oui |  |
| chalukya-occidentaux |  | 12 | **0** | oui | oui | oui |  |
| dynastie-konbaung |  | 9 | **0** | oui | oui | oui |  |
| qin-posterieur |  | 8 | **0** | oui | oui | **non** |  |
| moudjahidines-afghans |  | 4 | **0** | oui | oui | oui | 1996-2013 |
| shu-posterieurs |  | 4 | **0** | oui | oui | **non** |  |
| shu-anterieur |  | 1 | 2 | oui | oui | **non** |  |
| assyrie |  | 13 | **0** | oui | oui | oui |  |
| etat-de-chu |  | 15 | **0** | oui | oui | oui |  |
| coalition-anti-kuomintang |  | 1 | **0** | oui | oui | oui |  |
| tuyuhun |  | 21 | **0** | oui | oui | **non** |  |
| royaume-de-rattanakosin |  | 14 | **0** | oui | oui | oui |  |
| nanyue |  | 4 | **0** | oui | oui | oui |  |
| balhae |  | 5 | **0** | oui | oui | oui |  |
| dynastie-des-xia-occidentaux |  | 8 | **0** | oui | oui | oui |  |
| varman-de-kannauj |  | 5 | **0** | **non** | oui | **non** |  |
| huns |  | 18 | **0** | oui | oui | oui |  |
| scythes |  | 5 | **0** | oui | oui | oui |  |
| yan-posterieur |  | 6 | **0** | oui | oui | **non** |  |
| chionites |  | 2 | **0** | **non** | oui | **non** |  |
| royaume-du-pont |  | 18 | **0** | oui | oui | oui |  |
| maukhari |  | 3 | 1 | **non** | oui | **non** |  |
| wu |  | 3 | **0** | oui | oui | oui |  |
| royaume-de-vijayanagara |  | 13 | 1 | oui | oui | oui |  |
| royaume-indo-parthe |  | 4 | **0** | oui | oui | oui |  |
| thailande |  | 5 | 1 | oui | oui | oui |  |
| seuna |  | 6 | **0** | **non** | oui | oui |  |
| minyue |  | 9 | **0** | **non** | oui | **non** | -170--127 |
| cheng-han |  | 2 | **0** | oui | oui | **non** |  |
| ienissei-kirghize |  | 8 | **0** | oui | oui | **non** | 763-792 |
| koguryo |  | 29 | **0** | oui | oui | oui |  |
| shogunat-tokugawa |  | 10 | 2 | oui | oui | oui |  |
| dynastie-shun |  | 3 | **0** | oui | oui | **non** |  |
| empire-chola |  | 27 | **0** | **non** | oui | **non** |  |
| sriwijaya |  | 7 | **0** | oui | oui | oui |  |
| empire-sikh |  | 15 | **0** | oui | oui | oui |  |
| etats-shan |  | 11 | **0** | **non** | oui | oui |  |
| chu |  | 3 | **0** | oui | oui | **non** |  |
| royaume-de-pagan |  | 8 | **0** | oui | oui | oui |  |
| japon |  | 2 | 1 | oui | oui | oui |  |
| revolte-des-panthay |  | 3 | **0** | oui | oui | oui |  |
| gouvernement-provisoire-du-primorie |  | 2 | **0** | oui | oui | **non** |  |
| chu-occidental |  | 3 | 1 | **non** | **non** | **non** |  |
| liang-anterieur |  | 3 | **0** | oui | oui | **non** |  |
| royaume-d-ayutthaya |  | 25 | **0** | oui | oui | oui | 1572-1587 |
| turcs-shahis |  | 14 | **0** | oui | oui | oui |  |
| chenla |  | 14 | **0** | oui | oui | oui |  |
| epoque-azuchi-momoyama |  | 6 | **0** | oui | oui | oui |  |
| royaume-de-khotan |  | 6 | **0** | oui | oui | oui |  |
| royaume-de-sukhothai |  | 9 | **0** | oui | oui | oui |  |
| lanxang |  | 19 | **0** | oui | oui | oui |  |
| royaume-de-dali |  | 4 | **0** | oui | oui | oui |  |
| royaume-celeste-de-la-grande-paix |  | 7 | **0** | oui | oui | **non** |  |
| hittites |  | 6 | **0** | oui | oui | oui |  |
| epoque-sengoku |  | 12 | **0** | oui | oui | oui |  |
| shogunat-ashikaga |  | 5 | **0** | oui | oui | oui |  |
| shogunat-de-kamakura |  | 2 | **0** | oui | oui | **non** |  |
| restauration-de-kenmu |  | 2 | **0** | oui | oui | oui |  |
| khanat-qoshot |  | 5 | **0** | oui | oui | oui |  |
| vietnam |  | 1 | 1 | oui | oui | oui |  |
| royaume-de-thonburi |  | 1 | **0** | oui | oui | oui |  |
| han-du-sud |  | 5 | **0** | oui | oui | **non** |  |
| lysimaque |  | 5 | **0** | oui | oui | oui |  |
| dynastie-haryanka |  | 4 | 6 | **non** | oui | **non** |  |
| himyar |  | 16 | **0** | oui | oui | oui |  |
| liang-posterieur-386-403 |  | 4 | **0** | oui | oui | **non** |  |
| dynastie-pallava |  | 9 | **0** | oui | oui | oui |  |
| maitraka |  | 7 | **0** | **non** | oui | **non** |  |
| ouighours-du-gansu |  | 6 | **0** | oui | oui | **non** |  |
| philippines |  | 1 | 1 | oui | oui | oui |  |
| dynastie-nguyen |  | 11 | 5 | oui | oui | oui |  |
| lakhmides |  | 5 | **0** | oui | oui | oui | 602-628 |
| qin-occidental |  | 8 | **0** | oui | oui | **non** |  |
| kakatiya |  | 4 | **0** | oui | oui | oui |  |
| ghassanides |  | 6 | **0** | oui | oui | oui | 617-628 |
| epoque-de-heian |  | 4 | **0** | oui | oui | oui |  |
| periode-joseon |  | 24 | **0** | oui | oui | oui |  |
| xia |  | 5 | **0** | **non** | oui | **non** |  |
| dix-huit-royaumes |  | 6 | **0** | **non** | oui | **non** |  |
| cambodge-post-angkorien |  | 18 | **0** | oui | oui | oui |  |
| dynastie-lohara |  | 15 | **0** | **non** | oui | oui |  |
| wusun |  | 16 | **0** | oui | oui | **non** | -144--67 |
| dynastie-sena |  | 10 | **0** | oui | oui | oui |  |
| lydie |  | 8 | **0** | oui | oui | oui |  |
| periode-asuka |  | 1 | **0** | oui | oui | oui |  |
| epoque-de-nara |  | 1 | **0** | oui | oui | oui |  |
| yaudheya |  | 2 | **0** | **non** | oui | **non** |  |
| chauhan |  | 5 | **0** | **non** | oui | oui |  |
| empire-de-coree |  | 3 | 2 | oui | oui | oui |  |
| kamarupa |  | 15 | **0** | oui | oui | oui |  |
| babylonie |  | 15 | **0** | oui | oui | oui | -1220--1201, -1150--1101, -800--651, -630--616 |
| mandat-francais-en-syrie-et-au-liban |  | 11 | **0** | oui | oui | oui |  |
| royaume-du-nepal |  | 22 | **0** | oui | oui | oui |  |
| gahadavala |  | 4 | **0** | oui | oui | **non** |  |
| dynastie-paramara |  | 9 | **0** | oui | oui | oui |  |
| elam |  | 17 | **0** | oui | oui | oui | -2700--2201, -630--616 |
| dynastie-tay-son |  | 10 | 3 | oui | oui | **non** |  |
| goryeo |  | 12 | **0** | oui | oui | oui | 1260-1362 |
| cachemire |  | 26 | **0** | oui | oui | oui | 1236-1293 |
| fou-nan |  | 7 | **0** | oui | oui | oui |  |
| solanki |  | 9 | 1 | oui | oui | oui |  |
| dynastie-karkota |  | 11 | **0** | **non** | oui | oui |  |
| republique-democratique-du-vietnam |  | 3 | **0** | oui | oui | oui |  |
| jammu-et-cachemire |  | 9 | 1 | oui | oui | oui | 1885-1946 |
| krai-d-ouriankhai |  | 1 | **0** | **non** | oui | **non** |  |
| laos |  | 1 | 1 | oui | oui | oui |  |
| royaume-du-laos |  | 3 | **0** | oui | oui | oui |  |
| empire-pandya |  | 9 | **0** | oui | oui | oui | 922-1215 |
| mineens |  | 5 | **0** | oui | oui | oui | -66--37 |
| dynastie-ganga-orientale |  | 15 | **0** | oui | oui | **non** |  |
| royaume-de-myinsaing |  | 1 | **0** | oui | oui | oui |  |
| royaume-de-pinya |  | 3 | **0** | oui | oui | **non** |  |
| royaume-d-ava |  | 5 | **0** | oui | oui | **non** |  |
| etat-yue |  | 4 | **0** | oui | oui | **non** |  |
| etat-wu |  | 3 | **0** | oui | oui | **non** |  |
| dynastie-le |  | 4 | 25 | oui | oui | oui |  |
| dynastie-mac |  | 7 | 11 | oui | oui | **non** |  |
| mitanni |  | 4 | **0** | oui | oui | oui |  |
| utpala |  | 4 | **0** | **non** | oui | **non** |  |
| royaume-de-pergame |  | 4 | **0** | **non** | oui | **non** |  |
| dynastie-shang |  | 4 | **0** | oui | oui | oui |  |
| etat-jin |  | 4 | **0** | oui | oui | oui |  |
| atropatene |  | 9 | **0** | oui | oui | oui |  |
| dynastie-kadamba |  | 3 | **0** | **non** | oui | oui |  |
| phrygie |  | 3 | **0** | oui | oui | oui |  |
| republique-populaire-du-kampuchea |  | 2 | 1 | oui | oui | oui |  |
| royaume-du-cambodge |  | 3 | **0** | oui | oui | oui |  |
| cambodge |  | 2 | 1 | oui | oui | oui | 1976-1995 |
| parti-communiste-du-cambodge-khmers-rouges |  | 1 | **0** | oui | oui | oui |  |
| royaume-de-vientiane |  | 6 | **0** | oui | oui | oui |  |
| yan-meridional |  | 1 | **0** | oui | oui | **non** |  |
| dynastie-trinh |  | 10 | **0** | oui | oui | **non** |  |
| ai-viet |  | 17 | **0** | oui | oui | **non** | 1407-1676 |
| qi-209 |  | 2 | **0** | **non** | **non** | **non** |  |
| royaume-d-ourartou |  | 5 | **0** | oui | oui | oui | -700--616 |
| royaume-de-luang-prabang |  | 15 | **0** | oui | oui | oui |  |
| periode-silla |  | 4 | **0** | oui | oui | oui |  |
| au-lac |  | 1 | **0** | oui | oui | **non** |  |
| liang-septentrional |  | 6 | **0** | oui | oui | **non** |  |
| republique-du-vietnam |  | 2 | **0** | oui | oui | oui |  |
| royaume-gorkha |  | 9 | **0** | **non** | oui | **non** |  |
| nepal |  | 1 | 1 | oui | oui | oui |  |
| kalabhra |  | 4 | **0** | oui | oui | oui |  |
| royaume-de-lavo |  | 11 | **0** | oui | oui | **non** | 1028-1055, 1188-1240 |
| hariphunchai |  | 5 | **0** | oui | oui | **non** |  |
| jin-anterieur |  | 2 | **0** | **non** | oui | **non** |  |
| etat-qi |  | 11 | **0** | oui | oui | oui |  |
| coree-du-nord |  | 2 | 1 | oui | oui | oui |  |
| min |  | 2 | **0** | oui | oui | **non** |  |
| yan-occidental |  | 2 | **0** | **non** | oui | **non** |  |
| etat-yan |  | 4 | **0** | oui | oui | **non** |  |
| yan-de-zang-tu |  | 2 | 1 | **non** | **non** | **non** |  |
| royaume-de-kalinga |  | 4 | **0** | oui | oui | oui | -256--226 |
| royaume-de-sarawak |  | 6 | **0** | oui | oui | oui | 1895-1945 |
| wuyue |  | 4 | **0** | oui | oui | **non** |  |
| laomedon-de-mytilene |  | 1 | **0** | oui | oui | **non** |  |
| royaume-de-kapisa |  | 1 | **0** | oui | oui | **non** |  |
| perdiccas |  | 1 | **0** | oui | oui | oui |  |
| soeurs-trung |  | 1 | **0** | oui | oui | **non** |  |
| langkasuka |  | 2 | **0** | **non** | oui | oui |  |
| royaume-de-champa |  | 17 | **0** | oui | oui | oui | 1206-1219 |
| pyu |  | 4 | **0** | oui | oui | oui |  |
| qi |  | 2 | **0** | **non** | oui | **non** |  |
| dynastie-ly-anterieure |  | 3 | 1 | oui | oui | **non** |  |
| royaume-de-cappadoce |  | 12 | **0** | oui | oui | oui | -87--78 |
| liang-occidental |  | 1 | **0** | oui | oui | **non** |  |
| jin-coreen |  | 2 | **0** | oui | oui | oui |  |
| coree-du-sud |  | 2 | 1 | oui | oui | oui |  |
| seigneurs-nguyen |  | 10 | **0** | oui | oui | **non** |  |
| royaume-de-sagaing |  | 2 | **0** | oui | oui | oui |  |
| wei |  | 9 | **0** | oui | oui | **non** |  |
| dynastie-xia |  | 3 | **0** | oui | oui | oui |  |
| liaodong |  | 2 | **0** | **non** | **non** | **non** |  |
| royaume-de-sunda |  | 11 | **0** | oui | oui | oui |  |
| hoysala |  | 10 | **0** | oui | oui | oui |  |
| royaume-d-arakan |  | 14 | **0** | oui | oui | oui |  |
| royaume-de-mysore |  | 9 | **0** | oui | oui | oui |  |
| khadga |  | 1 | **0** | **non** | oui | **non** |  |
| royaume-de-gauda |  | 1 | **0** | **non** | oui | **non** |  |
| jiujiang |  | 1 | **0** | **non** | **non** | **non** |  |
| galatie |  | 5 | **0** | oui | oui | oui | -126--78 |
| gao-kaidao |  | 1 | **0** | **non** | oui | **non** |  |
| gojoseon |  | 4 | **0** | oui | oui | oui |  |
| liang-occidentaux |  | 2 | 3 | **non** | oui | **non** |  |
| dabwaihides |  | 4 | **0** | oui | oui | oui |  |
| nabateens |  | 12 | **0** | oui | oui | oui |  |
| royaume-d-hadramaout |  | 8 | **0** | **non** | oui | oui |  |
| chandela |  | 11 | **0** | oui | oui | **non** |  |
| lanna |  | 11 | **0** | oui | oui | **non** | 1564-1599, 1619-1733 |
| chandra |  | 3 | **0** | **non** | oui | **non** |  |
| jingnan |  | 3 | **0** | oui | oui | **non** |  |
| zhao |  | 7 | **0** | oui | oui | **non** |  |
| dynastie-ngo |  | 2 | 1 | oui | oui | **non** |  |
| han-de-han-xin |  | 1 | **0** | **non** | **non** | **non** |  |
| silla |  | 4 | **0** | oui | oui | oui |  |
| taebong |  | 2 | **0** | **non** | oui | **non** |  |
| taiwan |  | 2 | 1 | oui | oui | oui |  |
| royaume-d-hanthawaddy |  | 7 | 5 | oui | oui | oui |  |
| royaume-de-polonnaruva |  | 3 | **0** | oui | oui | oui |  |
| bhoutan |  | 15 | 1 | oui | oui | oui |  |
| royaume-de-chiangmai |  | 3 | **0** | **non** | oui | **non** |  |
| royaume-de-saba |  | 15 | **0** | oui | oui | oui | -66--37, -19-153 |
| yan-septentrional |  | 3 | **0** | oui | oui | **non** |  |
| confederation-sikh |  | 6 | **0** | **non** | oui | oui |  |
| wei-208 |  | 3 | **0** | **non** | **non** | **non** |  |
| dayuan |  | 3 | **0** | oui | oui | **non** |  |
| anuradhapura |  | 4 | **0** | oui | oui | oui |  |
| royaumes-de-ceylan |  | 4 | **0** | **non** | oui | **non** |  |
| sri-lanka |  | 1 | 1 | oui | oui | oui |  |
| etat-yan-911 |  | 2 | **0** | **non** | oui | **non** |  |
| royaume-de-tarumanagara |  | 4 | **0** | oui | oui | oui |  |
| royaume-de-gampola |  | 2 | **0** | oui | oui | **non** |  |
| royaume-de-kotte |  | 1 | **0** | oui | oui | **non** |  |
| ceylan-portugais |  | 8 | **0** | oui | oui | **non** |  |
| ceylan-neerlandais |  | 4 | **0** | oui | oui | oui |  |
| royaume-de-jerusalem |  | 11 | **0** | oui | oui | oui |  |
| sumer |  | 8 | **0** | oui | oui | oui | -2250--2101 |
| etat-jiaodong |  | 1 | **0** | **non** | oui | **non** |  |
| osroene |  | 9 | **0** | oui | oui | oui | 114-126 |
| baekje |  | 6 | **0** | oui | oui | oui |  |
| mahan |  | 2 | **0** | oui | oui | oui |  |
| dynastie-nayak-de-madurai |  | 4 | **0** | oui | oui | oui |  |
| royaume-du-henan |  | 2 | 1 | **non** | **non** | **non** |  |
| changshan |  | 2 | **0** | **non** | **non** | **non** |  |
| kahuripan |  | 1 | **0** | oui | oui | **non** |  |
| etat-dai |  | 2 | **0** | **non** | **non** | **non** |  |
| oshu-fujiwara |  | 1 | **0** | oui | oui | oui |  |
| colchide |  | 2 | **0** | oui | oui | oui |  |
| etat-de-lu |  | 6 | **0** | oui | oui | oui |  |
| royaume-de-galuh |  | 5 | **0** | oui | oui | oui | 724-740, 825-895, 1028-1474 |
| etat-song |  | 8 | **0** | oui | oui | **non** |  |
| judee |  | 9 | **0** | oui | oui | oui |  |
| liang-meridional |  | 3 | **0** | oui | oui | **non** |  |
| israel |  | 14 | 1 | oui | oui | oui |  |
| royaume-de-singasari |  | 4 | **0** | oui | oui | oui |  |
| royaume-de-kediri |  | 4 | **0** | oui | oui | **non** |  |
| royaume-de-mataram |  | 3 | **0** | oui | oui | oui |  |
| tabal |  | 3 | **0** | oui | oui | oui |  |
| pandya-anciens |  | 1 | **0** | **non** | oui | **non** |  |
| okcho |  | 3 | **0** | oui | oui | **non** |  |
| royaume-de-bithynie |  | 7 | **0** | **non** | oui | **non** | -87--78 |
| tongye |  | 7 | **0** | oui | oui | **non** |  |
| chola-anciens |  | 2 | **0** | **non** | oui | **non** |  |
| baekje-posterieur |  | 1 | **0** | **non** | oui | oui |  |
| etats-neo-hittites |  | 2 | **0** | oui | oui | oui |  |
| paphlagonie |  | 1 | **0** | oui | oui | oui |  |
| royaume-de-bali |  | 8 | **0** | oui | oui | oui | 1010-1045, 1236-1284, 1344-1518 |
| monarchie-unifiee-d-israel-et-juda |  | 2 | **0** | oui | oui | oui |  |
| principaute-de-pajang |  | 3 | **0** | oui | oui | **non** |  |
| royaume-de-champassak |  | 6 | **0** | oui | oui | oui |  |
| ceylan-britannique |  | 1 | **0** | oui | oui | oui |  |
| han-du-nord |  | 1 | **0** | oui | oui | **non** |  |
| chera |  | 1 | **0** | oui | oui | oui |  |
| sikh |  | 1 | **0** | oui | oui | oui |  |
| royaume-de-jaffna |  | 7 | **0** | oui | oui | oui |  |
| royaume-de-sophene |  | 5 | **0** | **non** | oui | oui |  |
| principaute-d-antioche |  | 8 | **0** | oui | oui | oui |  |
| gordyene |  | 6 | **0** | oui | oui | oui | 114-126 |
| yin |  | 2 | **0** | **non** | **non** | **non** |  |
| etat-chen |  | 1 | **0** | oui | oui | oui |  |
| royaume-de-janggala |  | 1 | **0** | oui | oui | **non** |  |
| principaute-de-blambangan |  | 4 | **0** | oui | oui | **non** |  |
| jinhan |  | 3 | **0** | oui | oui | oui |  |
| han |  | 6 | **0** | oui | oui | **non** |  |
| royaume-de-prome |  | 5 | 4 | **non** | oui | **non** |  |
| timor-oriental |  | 1 | 1 | oui | oui | oui |  |
| tchetchenie |  | 2 | **0** | oui | oui | oui |  |
| sai |  | 2 | **0** | **non** | **non** | **non** |  |
| premiere-dynastie-du-pays-de-la-mer |  | 3 | **0** | oui | oui | oui |  |
| sultanat-de-terengganu |  | 1 | **0** | **non** | oui | oui |  |
| royaume-nayak-de-tanjore |  | 4 | **0** | **non** | oui | **non** |  |
| royaume-maratha-de-tanjore |  | 6 | **0** | **non** | oui | oui |  |
| royaume-d-israel |  | 3 | 16 | oui | oui | oui |  |
| byeonhan |  | 1 | **0** | oui | oui | oui |  |
| confederation-de-gaya |  | 4 | **0** | oui | oui | oui |  |
| adiabene |  | 8 | **0** | oui | oui | oui | 117-126, 260-286 |
| sultanat-de-sambaliung |  | 1 | **0** | **non** | **non** | **non** |  |
| sultanat-de-selangor |  | 2 | **0** | **non** | oui | oui |  |
| philistie |  | 3 | **0** | oui | oui | oui |  |
| zhongshan |  | 2 | **0** | oui | oui | **non** |  |
| etat-zheng |  | 6 | **0** | oui | oui | **non** |  |
| sultanat-de-bima |  | 3 | **0** | oui | oui | oui |  |
| royaume-de-commagene |  | 3 | **0** | **non** | oui | oui | 23-42 |
| dynastie-zhou-orientale |  | 6 | **0** | oui | oui | **non** |  |
| wey |  | 8 | **0** | oui | oui | **non** |  |
| etat-zou |  | 3 | **0** | oui | oui | **non** |  |
| royaume-de-kutai |  | 3 | **0** | oui | oui | oui |  |
| comte-de-tripoli |  | 5 | **0** | oui | oui | oui |  |
| sultanat-de-sambas |  | 1 | **0** | oui | oui | oui |  |
| kampili |  | 3 | **0** | oui | oui | **non** |  |
| negeri-sembilan |  | 4 | **0** | oui | oui | oui |  |
| royaume-d-anga |  | 1 | **0** | oui | oui | **non** |  |
| royaume-de-phayao |  | 2 | **0** | **non** | oui | **non** |  |
| royaume-matsya |  | 1 | **0** | **non** | oui | **non** |  |
| surasena |  | 1 | **0** | **non** | oui | **non** |  |
| royaume-kourou |  | 1 | **0** | oui | oui | **non** |  |
| royaume-de-kashi |  | 2 | **0** | oui | oui | **non** |  |
| royaume-de-dambadeniya |  | 1 | **0** | oui | oui | **non** |  |
| kambojas |  | 1 | **0** | oui | oui | **non** |  |
| gandhara |  | 1 | **0** | oui | oui | oui |  |
| tondo |  | 2 | **0** | **non** | oui | **non** |  |
| chedi |  | 1 | **0** | **non** | oui | **non** |  |
| royaume-de-juda |  | 2 | **0** | oui | oui | oui |  |
| sultanat-de-pontianak |  | 1 | **0** | oui | oui | oui |  |
| etat-cao |  | 2 | **0** | oui | oui | oui |  |
| cai |  | 2 | **0** | oui | oui | oui |  |
| royaume-de-surakarta |  | 1 | 1 | oui | oui | oui |  |
| tamna |  | 2 | **0** | oui | oui | **non** | 682-935 |
| qataban |  | 3 | **0** | oui | oui | oui | -66-153 |
| royaume-de-tanjungpura |  | 1 | **0** | oui | oui | **non** |  |
| chypre |  | 4 | 1 | oui | oui | oui | 960-1960 |
| kelantan |  | 1 | **0** | oui | oui | oui |  |
| rajahnat-de-cebu |  | 2 | **0** | **non** | oui | **non** |  |
| malla |  | 1 | **0** | **non** | oui | **non** |  |
| assaka |  | 3 | **0** | **non** | oui | **non** |  |
| royaume-d-avanti |  | 1 | **0** | **non** | oui | **non** |  |
| vajji |  | 1 | **0** | oui | oui | **non** |  |
| royaumes-maha-janapadas |  | 7 | **0** | oui | oui | oui |  |
| royaume-de-magadha |  | 1 | **0** | oui | oui | oui |  |
| kosala |  | 2 | **0** | oui | oui | oui |  |
| panchala |  | 1 | **0** | oui | oui | **non** |  |
| etat-de-xu |  | 5 | **0** | **non** | oui | **non** |  |
| chypre-du-nord |  | 1 | 1 | oui | oui | oui |  |
| teng |  | 2 | **0** | oui | oui | **non** |  |
| royaume-de-ryukyu |  | 3 | **0** | oui | oui | oui | 1521-1571 |
| vatsa |  | 1 | **0** | **non** | oui | **non** |  |
| royaume-de-maynila |  | 2 | **0** | oui | oui | oui |  |
| principaute-de-mempawah |  | 1 | **0** | oui | oui | **non** |  |
| inde-danoise |  | 10 | **0** | oui | oui | oui |  |
| dynastie-shunten |  | 2 | **0** | **non** | oui | **non** |  |
| royaume-chuzan |  | 3 | **0** | oui | oui | **non** |  |
| perlis |  | 1 | **0** | oui | oui | oui |  |
| al-khalifa |  | 5 | **0** | oui | oui | oui |  |
| namayan |  | 3 | **0** | **non** | oui | **non** |  |
| hokuzan |  | 2 | **0** | oui | oui | **non** |  |
| royaume-de-singapura |  | 2 | **0** | **non** | oui | oui |  |
| singapour |  | 1 | 1 | oui | oui | oui |  |
| katmandou |  | 4 | **0** | oui | oui | oui |  |
| nanzan |  | 1 | **0** | oui | oui | **non** |  |
| gaza-hamas |  | 1 | **0** | **non** | oui | oui |  |
| keraits |  | **0** | **0** | oui | oui | oui |  |
| naimans |  | **0** | 1 | oui | oui | oui |  |
| confederation-tatare |  | **0** | **0** | oui | oui | **non** |  |
| merkits |  | **0** | **0** | oui | oui | oui |  |
| khamag-mongol |  | **0** | **0** | oui | oui | oui |  |
| royaume-de-guge |  | **0** | **0** | oui | oui | **non** |  |
| tsongkha |  | **0** | **0** | **non** | oui | **non** |  |
| zhang-zhung |  | **0** | **0** | oui | oui | **non** |  |
| royaume-de-koutcha |  | **0** | **0** | **non** | oui | oui |  |
| royaume-de-loulan |  | **0** | **0** | oui | oui | oui |  |
| royaume-de-gaochang |  | **0** | **0** | **non** | **non** | **non** |  |
| jurchens-jianzhou |  | **0** | **0** | oui | oui | **non** |  |
| jurchens-haixi |  | **0** | **0** | oui | oui | **non** |  |
| licchavi |  | **0** | **0** | oui | oui | **non** |  |
| bhauma-kara |  | **0** | **0** | **non** | oui | **non** |  |
| somavamshi |  | **0** | **0** | **non** | oui | **non** |  |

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
| sultanat-du-bengale ([Q4083686](https://www.wikidata.org/wiki/Q4083686)) | end_year | 1576 (wikidata), 1539 (cliopatria) | Les formes de Cliopatria finissent en 1539. |
| empire-du-mali ([Q184536](https://www.wikidata.org/wiki/Q184536)) | end_year | 1670 (wikidata), 1611 (cliopatria) | Les formes de Cliopatria finissent en 1611. |
| kanem-bornou ([Q1139762](https://www.wikidata.org/wiki/Q1139762)) | start_year | 1100 (wikidata), 1072 (cliopatria) | Les formes de Cliopatria commencent en 1072. |
| saadiens ([Q1136188](https://www.wikidata.org/wiki/Q1136188)) | start_year | 1510 (bosworth-nid), 1549 (wikidata), 1556 (cliopatria) | Proclamation au Souss ; Wikidata retient 1549, prise de Fès (AV-2-003). Les formes de Cliopatria commencent en 1556. |
| alaouites ([Q1129036](https://www.wikidata.org/wiki/Q1129036)) | start_year | 1631 (bosworth-nid), 1666 (wikidata), 1670 (cliopatria) | Pouvoir au Tafilalet ; sur tout le Maroc à partir de la prise de Fès (1666) et de Marrakech (1668), date retenue par Wikidata (AV-2-003). Les formes de Cliopatria commencent en 1670. |
| emirat-de-nekor ([Q1709337](https://www.wikidata.org/wiki/Q1709337)) | start_year | 710 (wikidata), 750 (cliopatria) | Les formes de Cliopatria commencent en 750. |
| chirvanchahs ([Q638064](https://www.wikidata.org/wiki/Q638064)) | start_year | 400 (wikidata), 825 (cliopatria) | Les formes de Cliopatria commencent en 825. |
| saffarides ([Q45310](https://www.wikidata.org/wiki/Q45310)) | end_year | 1003 (wikidata), 899 (cliopatria) | Les formes de Cliopatria finissent en 899. |
| qarmates ([Q138803](https://www.wikidata.org/wiki/Q138803)) | start_year | 800 (wikidata), 899 (cliopatria) | Les formes de Cliopatria commencent en 899. |
| ziyarides ([Q207044](https://www.wikidata.org/wiki/Q207044)) | end_year | 1090 (wikidata), 979 (cliopatria) | Les formes de Cliopatria finissent en 979. |
| taifa-de-valence ([Q676811](https://www.wikidata.org/wiki/Q676811)) | end_year | 1094 (wikidata), 1240 (cliopatria) | Les formes de Cliopatria finissent en 1240. |
| taifa-d-almeria ([Q2580032](https://www.wikidata.org/wiki/Q2580032)) | end_year | 1147 (wikidata), 1093 (cliopatria) | Les formes de Cliopatria finissent en 1093. |
| taifa-de-cordoue ([Q2285679](https://www.wikidata.org/wiki/Q2285679)) | end_year | 1070 (wikidata), 1151 (cliopatria) | Les formes de Cliopatria finissent en 1151. |
| tekrour ([Q2272880](https://www.wikidata.org/wiki/Q2272880)) | end_year | 1285 (wikidata), 1235 (cliopatria) | Les formes de Cliopatria finissent en 1235. |
| khanat-de-djaghatai ([Q487829](https://www.wikidata.org/wiki/Q487829)) | start_year | 1225 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| khanat-de-djaghatai ([Q487829](https://www.wikidata.org/wiki/Q487829)) | end_year | 1687 (wikidata), 1462 (cliopatria) | Les formes de Cliopatria finissent en 1462. |
| hamidides ([Q2410637](https://www.wikidata.org/wiki/Q2410637)) | end_year | 1391 (wikidata), 1343 (cliopatria) | Les formes de Cliopatria finissent en 1343. |
| mentechides ([Q1400572](https://www.wikidata.org/wiki/Q1400572)) | start_year | 1261 (wikidata), 1305 (cliopatria) | Les formes de Cliopatria commencent en 1305. |
| karamanides ([Q1469100](https://www.wikidata.org/wiki/Q1469100)) | start_year | 1255 (wikidata), 1305 (cliopatria) | Les formes de Cliopatria commencent en 1305. |
| ramazanides ([Q2261321](https://www.wikidata.org/wiki/Q2261321)) | start_year | 1352 (wikidata), 1385 (cliopatria) | Les formes de Cliopatria commencent en 1385. |
| ramazanides ([Q2261321](https://www.wikidata.org/wiki/Q2261321)) | end_year | 1608 (wikidata), 1515 (cliopatria) | Les formes de Cliopatria finissent en 1515. |
| muzaffarides ([Q877670](https://www.wikidata.org/wiki/Q877670)) | start_year | 1314 (wikidata), 1344 (cliopatria) | Les formes de Cliopatria commencent en 1344. |
| kartides ([Q1734616](https://www.wikidata.org/wiki/Q1734616)) | start_year | 1244 (wikidata), 1344 (cliopatria) | Les formes de Cliopatria commencent en 1344. |
| aq-qoyunlu ([Q555994](https://www.wikidata.org/wiki/Q555994)) | start_year | 1378 (wikidata), 1407 (cliopatria) | Les formes de Cliopatria commencent en 1407. |
| sultanat-de-jaunpur ([Q167134](https://www.wikidata.org/wiki/Q167134)) | start_year | 1394 (wikidata), 1399 (wikidata) |  |
| khanat-de-sibir ([Q190513](https://www.wikidata.org/wiki/Q190513)) | start_year | 1490 (wikidata), 1429 (cliopatria) | Les formes de Cliopatria commencent en 1429. |
| khanat-de-kassimov ([Q836169](https://www.wikidata.org/wiki/Q836169)) | end_year | 1681 (wikidata), 1551 (cliopatria) | Les formes de Cliopatria finissent en 1551. |
| sultanat-de-sulu ([Q422065](https://www.wikidata.org/wiki/Q422065)) | start_year | 1405 (wikidata), 1459 (cliopatria) | Les formes de Cliopatria commencent en 1459. |
| sultanat-de-sulu ([Q422065](https://www.wikidata.org/wiki/Q422065)) | end_year | 1915 (wikidata), 1879 (cliopatria) | Les formes de Cliopatria finissent en 1879. |
| sultanat-de-cirebon ([Q2077648](https://www.wikidata.org/wiki/Q2077648)) | start_year | 1447 (wikidata), 1482 (cliopatria) | Les formes de Cliopatria commencent en 1482. |
| sultanat-de-bidar ([Q669317](https://www.wikidata.org/wiki/Q669317)) | start_year | 1527 (wikidata), 1492 (cliopatria) | Les formes de Cliopatria commencent en 1492. |
| sultanat-de-gowa ([Q1408641](https://www.wikidata.org/wiki/Q1408641)) | start_year | 1320 (wikidata), 1512 (cliopatria) | Les formes de Cliopatria commencent en 1512. |
| sultanat-de-gowa ([Q1408641](https://www.wikidata.org/wiki/Q1408641)) | end_year | 1911 (wikidata), 1669 (cliopatria) | Les formes de Cliopatria finissent en 1669. |
| sultanat-de-bone ([Q892292](https://www.wikidata.org/wiki/Q892292)) | start_year | 1330 (wikidata), 1512 (cliopatria) | Les formes de Cliopatria commencent en 1512. |
| sultanat-de-bone ([Q892292](https://www.wikidata.org/wiki/Q892292)) | end_year | 1946 (wikidata), 1858 (cliopatria) | Les formes de Cliopatria finissent en 1858. |
| sultanat-de-maguindanao ([Q248572](https://www.wikidata.org/wiki/Q248572)) | end_year | 1889 (wikidata), 1852 (cliopatria) | Les formes de Cliopatria finissent en 1852. |
| sultanat-de-patani ([Q584435](https://www.wikidata.org/wiki/Q584435)) | start_year | 1516 (wikidata), 1572 (cliopatria) | Les formes de Cliopatria commencent en 1572. |
| sultanat-de-patani ([Q584435](https://www.wikidata.org/wiki/Q584435)) | end_year | 1902 (wikidata), 1690 (cliopatria) | Les formes de Cliopatria finissent en 1690. |
| sultanat-du-darfour ([Q1474791](https://www.wikidata.org/wiki/Q1474791)) | start_year | 1603 (wikidata), 1898 (wikidata) |  |
| sultanat-du-darfour ([Q1474791](https://www.wikidata.org/wiki/Q1474791)) | end_year | 1916 (wikidata), 1874 (wikidata), 1876 (cliopatria) | Les formes de Cliopatria finissent en 1876. |
| qasimides ([Q5261548](https://www.wikidata.org/wiki/Q5261548)) | start_year | 897 (bosworth-nid), 1636 (cliopatria) | Yahya al-Hadi ila l-Haqq, premier imam zaydite du Yémen à Saada (284 H) (AV-3-040). Les formes de Cliopatria commencent en 1636. |
| sultanat-de-jambi ([Q1679856](https://www.wikidata.org/wiki/Q1679856)) | start_year | 1615 (wikidata), 1670 (cliopatria) | Les formes de Cliopatria commencent en 1670. |
| bani-khalid ([Q56376885](https://www.wikidata.org/wiki/Q56376885)) | start_year | 1669 (wikidata), 1640 (cliopatria) | Les formes de Cliopatria commencent en 1640. |
| regence-d-alger ([Q3045696](https://www.wikidata.org/wiki/Q3045696)) | start_year | 1516 (wikidata), 1706 (cliopatria) | Les formes de Cliopatria commencent en 1706. |
| beylicat-de-tunis ([Q4899891](https://www.wikidata.org/wiki/Q4899891)) | end_year | 1957 (bosworth-nid), 1881 (wikidata) | Les beys husseinites règnent sous le protectorat français (1881-1956) jusqu'à la proclamation de la République (25 juillet 1957) ; Wikidata retient 1881, traité du Bardo (AV-3-026). |
| afcharides ([Q63149558](https://www.wikidata.org/wiki/Q63149558)) | end_year | 1796 (wikidata), 1756 (cliopatria) | Les formes de Cliopatria finissent en 1756. |
| nawabs-du-bengale ([Q4083684](https://www.wikidata.org/wiki/Q4083684)) | start_year | 1576 (wikidata), 1718 (cliopatria) | Les formes de Cliopatria commencent en 1718. |
| sultanat-d-oman ([Q842](https://www.wikidata.org/wiki/Q842)) | start_year | 1970 (wikidata), 1744 (cliopatria) | Les formes de Cliopatria commencent en 1744. |
| sultanat-de-yogyakarta ([Q2114397](https://www.wikidata.org/wiki/Q2114397)) | end_year | 1950 (wikidata), 1829 (cliopatria) | Les formes de Cliopatria finissent en 1829. |
| dynastie-de-mehemet-ali ([Q3057606](https://www.wikidata.org/wiki/Q3057606)) | end_year | 1953 (bosworth-nid), 1921 (cliopatria) | Proclamation de la République ; Wikidata ne donne pas de date (AV-6-002). Les formes de Cliopatria finissent en 1921. |
| imamat-du-yemen ([Q85816686](https://www.wikidata.org/wiki/Q85816686)) | start_year | 1597 (wikidata), 1814 (cliopatria) | Les formes de Cliopatria commencent en 1814. |
| emirat-d-afghanistan ([Q1335260](https://www.wikidata.org/wiki/Q1335260)) | start_year | 1823 (wikidata), 1900 (wikidata) |  |
| sultanat-d-hobyo ([Q862404](https://www.wikidata.org/wiki/Q862404)) | end_year | 1925 (wikidata), 1894 (cliopatria) | Les formes de Cliopatria finissent en 1894. |
| libye ([Q1016](https://www.wikidata.org/wiki/Q1016)) | start_year | 2011 (wikidata), 1951 (wikidata) | Chute de la Jamahiriya (entrée à part) ; Wikidata retient 1951 (AV-6-002). |
| egypte ([Q79](https://www.wikidata.org/wiki/Q79)) | start_year | 1971 (wikidata), 1922 (wikidata) | Adoption du nom ; royaume, République d'Égypte et République arabe unie sont des entrées à part ; Wikidata retient 1922 (AV-6-002). |
| syrie ([Q858](https://www.wikidata.org/wiki/Q858)) | start_year | 1961 (wikidata), 1920 (wikidata) | Sortie de la République arabe unie et adoption du nom ; la République syrienne (1930-1958) est une entrée à part ; Wikidata retient 1920 (AV-6-002). |
| irak ([Q796](https://www.wikidata.org/wiki/Q796)) | start_year | 1958 (wikidata), 1932 (wikidata) | Révolution du 14 juillet ; le royaume d'Irak est une entrée à part ; Wikidata retient 1932 (AV-6-002). |
| arabie-saoudite ([Q851](https://www.wikidata.org/wiki/Q851)) | start_year | 1932 (wikidata), 1727 (wikidata) | Proclamation du royaume d'Arabie saoudite ; le troisième État saoudien (1902-1932) est une entrée à part ; Wikidata retient 1727, premier État saoudien (AV-6-002). |
| qatar ([Q846](https://www.wikidata.org/wiki/Q846)) | start_year | 1870 (wikidata), 1820 (cliopatria) | Les formes de Cliopatria commencent en 1820. |
| afghanistan ([Q889](https://www.wikidata.org/wiki/Q889)) | start_year | 1979 (cliopatria), 1709 (wikidata), 1747 (wikidata), 1823 (wikidata), 1926 (wikidata), 1973 (wikidata), 1978 (wikidata), 1992 (wikidata), 1996 (wikidata), 2002 (wikidata), 2004 (wikidata), 2021 (wikidata) | Forme Cliopatria « Afghanistan » 1979-2024, qui couvre plusieurs régimes (République démocratique, État islamique, République islamique, Émirat islamique depuis 2021) ; royaume, république et émirat des talibans sont des entrées à part ; Wikidata retient 1709 (AV-6-002). |
| koweit ([Q817](https://www.wikidata.org/wiki/Q817)) | start_year | 1961 (wikidata), 1991 (wikidata) | Indépendance (fin du protectorat britannique) ; Wikidata retient 1991, libération après l'invasion irakienne (AV-6-002). |
| brunei ([Q921](https://www.wikidata.org/wiki/Q921)) | start_year | 1984 (wikidata), 1368 (wikidata), 1888 (wikidata) | Indépendance ; Wikidata retient 1368, sultanat historique déjà dans la liste (AV-6-002). |
| maroc ([Q1028](https://www.wikidata.org/wiki/Q1028)) | start_year | 1956 (wikidata), 789 (wikidata) | Indépendance ; Wikidata retient 789 (Idrissides) ; les dynasties antérieures sont des entrées à part (AV-6-002). |
| republique-d-egypte ([Q3087763](https://www.wikidata.org/wiki/Q3087763)) | start_year | 1953 (wikidata), 1956 (wikidata) |  |
| republique-syrienne ([Q146885](https://www.wikidata.org/wiki/Q146885)) | end_year | 1963 (wikidata), 1958 (wikidata) |  |
| sultanat-de-mascate-et-oman ([Q157734](https://www.wikidata.org/wiki/Q157734)) | start_year | 1820 (wikidata), 1900 (cliopatria) | Les formes de Cliopatria commencent en 1900. |
| palestine ([Q219060](https://www.wikidata.org/wiki/Q219060)) | start_year | 1988 (wikidata), 1948 (cliopatria) | Les formes de Cliopatria commencent en 1948. |
| pachalik-de-tombouctou ([Q3360048](https://www.wikidata.org/wiki/Q3360048)) | start_year | 1591 (wikidata), 1618 (cliopatria) | Les formes de Cliopatria commencent en 1618. |
| pachalik-de-tombouctou ([Q3360048](https://www.wikidata.org/wiki/Q3360048)) | end_year | 1833 (wikidata), 1736 (cliopatria) | Les formes de Cliopatria finissent en 1736. |
| ziyadides ([Q207017](https://www.wikidata.org/wiki/Q207017)) | start_year | 819 (bosworth-nid), 866 (cliopatria) | Muhammad ibn Ziyad gouverneur abbasside de Zabid (203 H) (AV-3-038). Les formes de Cliopatria commencent en 866. |
| ziyadides ([Q207017](https://www.wikidata.org/wiki/Q207017)) | end_year | 1018 (bosworth-nid), 1138 (cliopatria) | Fin de la dynastie (409 H) ; les esclaves affranchis najahides prennent Zabid (AV-3-038). Les formes de Cliopatria finissent en 1138. |
| nabhanides ([Q11938308](https://www.wikidata.org/wiki/Q11938308)) | end_year | 1624 (wikidata), 1506 (cliopatria) | Les formes de Cliopatria finissent en 1506. |
| usfurides ([Q3818611](https://www.wikidata.org/wiki/Q3818611)) | start_year | 1232 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| usfurides ([Q3818611](https://www.wikidata.org/wiki/Q3818611)) | end_year | 1392 (wikidata), 1313 (cliopatria) | Les formes de Cliopatria finissent en 1313. |
| jarwanides ([Q13639109](https://www.wikidata.org/wiki/Q13639109)) | start_year | 1392 (wikidata), 1314 (cliopatria) | Les formes de Cliopatria commencent en 1314. |
| imamat-d-oman ([Q2342282](https://www.wikidata.org/wiki/Q2342282)) | start_year | 751 (wikidata), 1913 (cliopatria) | Les formes de Cliopatria commencent en 1913. |
| imamat-d-oman ([Q2342282](https://www.wikidata.org/wiki/Q2342282)) | end_year | 1970 (wikidata), 1919 (cliopatria) | Les formes de Cliopatria finissent en 1919. |
| nawabs-du-carnatic ([Q3277580](https://www.wikidata.org/wiki/Q3277580)) | end_year | 1855 (wikidata), 1802 (cliopatria) | Les formes de Cliopatria finissent en 1802. |
| talpurs ([Q19569014](https://www.wikidata.org/wiki/Q19569014)) | start_year | 1783 (wikidata), 1820 (cliopatria) | Les formes de Cliopatria commencent en 1820. |
| talpurs ([Q19569014](https://www.wikidata.org/wiki/Q19569014)) | end_year | 1843 (encyclopaedia-of-islam-2), 1894 (cliopatria) | Conquête britannique du Sind (bataille de Miani) (AV-3-038). Les formes de Cliopatria finissent en 1894. |
| moghulistan ([Q1191125](https://www.wikidata.org/wiki/Q1191125)) | start_year | 1347 (wikidata), 1463 (cliopatria) | Les formes de Cliopatria commencent en 1463. |
| moghulistan ([Q1191125](https://www.wikidata.org/wiki/Q1191125)) | end_year | 1570 (wikidata), 1518 (cliopatria) | Les formes de Cliopatria finissent en 1518. |
| khanat-de-yarkand ([Q1188459](https://www.wikidata.org/wiki/Q1188459)) | end_year | 1679 (wikidata), 1635 (cliopatria) | Les formes de Cliopatria finissent en 1635. |
| horde-nogai ([Q631210](https://www.wikidata.org/wiki/Q631210)) | end_year | 1634 (wikidata), 1737 (cliopatria) | Les formes de Cliopatria finissent en 1737. |
| khanats-du-caucase ([Q406684](https://www.wikidata.org/wiki/Q406684)) | end_year | 1828 (wikipedia), 1796 (cliopatria) | Traité de Turkmanchai, derniers khanats annexés par la Russie (AV-3-038). Les formes de Cliopatria finissent en 1796. |
| sultanat-de-riau-lingga ([Q3503553](https://www.wikidata.org/wiki/Q3503553)) | end_year | 1911 (wikidata), 1856 (cliopatria) | Les formes de Cliopatria finissent en 1856. |
| pahang ([Q48724193](https://www.wikidata.org/wiki/Q48724193)) | start_year | 1770 (wikidata), 1853 (cliopatria) | Les formes de Cliopatria commencent en 1853. |
| sultanat-de-bulungan ([Q3503548](https://www.wikidata.org/wiki/Q3503548)) | end_year | 1964 (wikidata), 1747 (cliopatria) | Les formes de Cliopatria finissent en 1747. |
| kel-ahaggar ([Q1738137](https://www.wikidata.org/wiki/Q1738137)) | end_year | 1902 (encyclopaedia-of-islam-2), 1977 (wikidata) | Bataille de Tit et soumission à la France ; la fonction d'amenokal subsiste jusqu'en 1977 (AV-3-039). |
| empire-mongol ([Q12557](https://www.wikidata.org/wiki/Q12557)) | end_year | 1368 (wikidata), 1293 (cliopatria) | Les formes de Cliopatria finissent en 1293. |
| russie ([Q159](https://www.wikidata.org/wiki/Q159)) | start_year | 1263 (wikidata), 1992 (cliopatria) | Les formes de Cliopatria commencent en 1992. |
| grande-principaute-de-moscou ([Q170770](https://www.wikidata.org/wiki/Q170770)) | start_year | 1263 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| khaganat-avar ([Q28411](https://www.wikidata.org/wiki/Q28411)) | end_year | 823 (wikidata), 822 (wikidata) |  |
| saint-empire-romain-germanique ([Q12548](https://www.wikidata.org/wiki/Q12548)) | start_year | 962 (wikidata), 922 (cliopatria) | Les formes de Cliopatria commencent en 922. |
| espagne ([Q29](https://www.wikidata.org/wiki/Q29)) | start_year | 1516 (wikidata), 1715 (wikidata), 1812 (wikidata), 1931 (wikidata), 1978 (wikidata) |  |
| grand-duche-de-lituanie ([Q49683](https://www.wikidata.org/wiki/Q49683)) | end_year | 1795 (wikidata), 1449 (cliopatria) | Les formes de Cliopatria finissent en 1449. |
| khazars ([Q173282](https://www.wikidata.org/wiki/Q173282)) | end_year | 1048 (wikidata), 979 (cliopatria) | Les formes de Cliopatria finissent en 979. |
| monarchie-de-habsbourg ([Q153136](https://www.wikidata.org/wiki/Q153136)) | start_year | 1526 (wikidata), 1556 (cliopatria) | Les formes de Cliopatria commencent en 1556. |
| monarchie-de-habsbourg ([Q153136](https://www.wikidata.org/wiki/Q153136)) | end_year | 1918 (wikidata), 1805 (cliopatria) | Les formes de Cliopatria finissent en 1805. |
| royaume-de-germanie ([Q175211](https://www.wikidata.org/wiki/Q175211)) | start_year | 843 (wikidata), 911 (cliopatria) | Les formes de Cliopatria commencent en 911. |
| royaume-de-germanie ([Q175211](https://www.wikidata.org/wiki/Q175211)) | end_year | 1806 (wikidata), 961 (cliopatria) | Les formes de Cliopatria finissent en 961. |
| francie-orientale ([Q153080](https://www.wikidata.org/wiki/Q153080)) | end_year | 962 (wikidata), 910 (cliopatria) | Les formes de Cliopatria finissent en 910. |
| norvege ([Q20](https://www.wikidata.org/wiki/Q20)) | start_year | 900 (wikidata), 1905 (wikidata), 1814 (wikidata), 866 (cliopatria) | Les formes de Cliopatria commencent en 866. |
| suede ([Q34](https://www.wikidata.org/wiki/Q34)) | start_year | 900 (wikidata), 1905 (cliopatria) | Les formes de Cliopatria commencent en 1905. |
| royaume-des-wisigoths ([Q126936](https://www.wikidata.org/wiki/Q126936)) | start_year | 476 (wikidata), 426 (cliopatria) | Les formes de Cliopatria commencent en 426. |
| aquitaine ([Q1179](https://www.wikidata.org/wiki/Q1179)) | start_year | 1960 (wikidata), 629 (cliopatria) | Les formes de Cliopatria commencent en 629. |
| aquitaine ([Q1179](https://www.wikidata.org/wiki/Q1179)) | end_year | 2015 (wikidata), 895 (cliopatria) | Les formes de Cliopatria finissent en 895. |
| maison-de-habsbourg ([Q65968](https://www.wikidata.org/wiki/Q65968)) | start_year | 1001 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| maison-de-habsbourg ([Q65968](https://www.wikidata.org/wiki/Q65968)) | end_year | 1780 (wikidata), 1515 (cliopatria) | Les formes de Cliopatria finissent en 1515. |
| principaute-de-volhynie ([Q680472](https://www.wikidata.org/wiki/Q680472)) | start_year | 987 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| principaute-de-volhynie ([Q680472](https://www.wikidata.org/wiki/Q680472)) | end_year | 1452 (wikidata), 1201 (cliopatria) | Les formes de Cliopatria finissent en 1201. |
| royaume-de-pologne ([Q8890160](https://www.wikidata.org/wiki/Q8890160)) | start_year | 966 (wikidata), 1025 (wikidata) |  |
| royaume-de-pologne ([Q8890160](https://www.wikidata.org/wiki/Q8890160)) | end_year | 1795 (wikidata), 1569 (wikidata), 1449 (cliopatria) | Les formes de Cliopatria finissent en 1449. |
| empire-plantagenet ([Q538677](https://www.wikidata.org/wiki/Q538677)) | end_year | 1242 (wikidata), 1209 (cliopatria) | Les formes de Cliopatria finissent en 1209. |
| lotharingie ([Q6673921](https://www.wikidata.org/wiki/Q6673921)) | end_year | 959 (wikidata), 899 (cliopatria) | Les formes de Cliopatria finissent en 899. |
| magyars ([Q133032](https://www.wikidata.org/wiki/Q133032)) | start_year | -4000 (wikidata), 840 (cliopatria) | Les formes de Cliopatria commencent en 840. |
| royaume-de-prusse ([Q27306](https://www.wikidata.org/wiki/Q27306)) | end_year | 1918 (wikidata), 1863 (cliopatria) | Les formes de Cliopatria finissent en 1863. |
| allemagne ([Q183](https://www.wikidata.org/wiki/Q183)) | start_year | 1949 (wikidata), 1991 (cliopatria) | Les formes de Cliopatria commencent en 1991. |
| principaute-de-vladimir-souzdal ([Q83546](https://www.wikidata.org/wiki/Q83546)) | start_year | 1125 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| pologne ([Q36](https://www.wikidata.org/wiki/Q36)) | start_year | 1918 (wikidata), 1953 (cliopatria) | Les formes de Cliopatria commencent en 1953. |
| couronne-de-castille ([Q217196](https://www.wikidata.org/wiki/Q217196)) | end_year | 1715 (wikidata), 1515 (cliopatria) | Les formes de Cliopatria finissent en 1515. |
| gokturks ([Q205466](https://www.wikidata.org/wiki/Q205466)) | start_year | 552 (wikidata), 587 (cliopatria) | Les formes de Cliopatria commencent en 587. |
| principaute-de-tchernigov ([Q1322662](https://www.wikidata.org/wiki/Q1322662)) | start_year | 988 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| principaute-de-tchernigov ([Q1322662](https://www.wikidata.org/wiki/Q1322662)) | end_year | 1402 (wikidata), 1240 (cliopatria) | Les formes de Cliopatria finissent en 1240. |
| danemark ([Q35](https://www.wikidata.org/wiki/Q35)) | start_year | 800 (wikidata), 1814 (cliopatria) | Les formes de Cliopatria commencent en 1814. |
| ordre-teutonique ([Q48189](https://www.wikidata.org/wiki/Q48189)) | start_year | 1190 (wikidata), 1236 (cliopatria) | Les formes de Cliopatria commencent en 1236. |
| royaume-de-castille ([Q179293](https://www.wikidata.org/wiki/Q179293)) | start_year | 1065 (wikidata), 961 (cliopatria) | Les formes de Cliopatria commencent en 961. |
| royaume-de-castille ([Q179293](https://www.wikidata.org/wiki/Q179293)) | end_year | 1833 (wikidata), 1235 (cliopatria) | Les formes de Cliopatria finissent en 1235. |
| couronne-d-aragon ([Q204920](https://www.wikidata.org/wiki/Q204920)) | start_year | 1137 (wikidata), 1169 (cliopatria) | Les formes de Cliopatria commencent en 1169. |
| couronne-d-aragon ([Q204920](https://www.wikidata.org/wiki/Q204920)) | end_year | 1715 (wikidata), 1515 (cliopatria) | Les formes de Cliopatria finissent en 1515. |
| roumanie ([Q218](https://www.wikidata.org/wiki/Q218)) | start_year | 1330 (wikidata), 1990 (cliopatria) | Les formes de Cliopatria commencent en 1990. |
| royaume-de-danemark ([Q756617](https://www.wikidata.org/wiki/Q756617)) | start_year | 965 (wikidata), 936 (cliopatria) | Les formes de Cliopatria commencent en 936. |
| principaute-de-smolensk ([Q1483495](https://www.wikidata.org/wiki/Q1483495)) | start_year | 1010 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| principaute-de-smolensk ([Q1483495](https://www.wikidata.org/wiki/Q1483495)) | end_year | 1508 (wikidata), 1406 (cliopatria) | Les formes de Cliopatria finissent en 1406. |
| royaume-de-leon ([Q175276](https://www.wikidata.org/wiki/Q175276)) | end_year | 1833 (wikidata), 1235 (cliopatria) | Les formes de Cliopatria finissent en 1235. |
| francie-mediane ([Q468902](https://www.wikidata.org/wiki/Q468902)) | start_year | 843 (wikidata), 887 (cliopatria) | Les formes de Cliopatria commencent en 887. |
| francie-mediane ([Q468902](https://www.wikidata.org/wiki/Q468902)) | end_year | 855 (wikidata), 969 (cliopatria) | Les formes de Cliopatria finissent en 969. |
| duche-de-mazovie ([Q2361927](https://www.wikidata.org/wiki/Q2361927)) | end_year | 1526 (wikidata), 1351 (cliopatria) | Les formes de Cliopatria finissent en 1351. |
| royaume-de-boheme ([Q42585](https://www.wikidata.org/wiki/Q42585)) | end_year | 1918 (wikidata), 1528 (cliopatria) | Les formes de Cliopatria finissent en 1528. |
| empire-britannique ([Q8680](https://www.wikidata.org/wiki/Q8680)) | start_year | 1583 (wikidata), 1706 (cliopatria) | Les formes de Cliopatria commencent en 1706. |
| comte-de-ribagorce ([Q1297894](https://www.wikidata.org/wiki/Q1297894)) | start_year | 900 (wikidata), 866 (cliopatria) | Les formes de Cliopatria commencent en 866. |
| comte-de-ribagorce ([Q1297894](https://www.wikidata.org/wiki/Q1297894)) | end_year | 1598 (wikidata), 1084 (cliopatria) | Les formes de Cliopatria finissent en 1084. |
| principaute-de-polotsk ([Q517333](https://www.wikidata.org/wiki/Q517333)) | start_year | 900 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| principaute-de-polotsk ([Q517333](https://www.wikidata.org/wiki/Q517333)) | end_year | 1397 (wikidata), 1249 (cliopatria) | Les formes de Cliopatria finissent en 1249. |
| principaute-de-kiev ([Q1483430](https://www.wikidata.org/wiki/Q1483430)) | start_year | 500 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| principaute-de-kiev ([Q1483430](https://www.wikidata.org/wiki/Q1483430)) | end_year | 1471 (wikidata), 1240 (cliopatria) | Les formes de Cliopatria finissent en 1240. |
| duche-d-aquitaine ([Q7703611](https://www.wikidata.org/wiki/Q7703611)) | start_year | 841 (wikidata), 990 (cliopatria) | Les formes de Cliopatria commencent en 990. |
| neustrie ([Q106577](https://www.wikidata.org/wiki/Q106577)) | start_year | 511 (wikidata), 724 (cliopatria) | Les formes de Cliopatria commencent en 724. |
| neustrie ([Q106577](https://www.wikidata.org/wiki/Q106577)) | end_year | 977 (wikidata), 751 (wikidata), 731 (cliopatria) | Les formes de Cliopatria finissent en 731. |
| republique-democratique-allemande ([Q16957](https://www.wikidata.org/wiki/Q16957)) | end_year | 1990 (wikidata), 1989 (wikidata) |  |
| royaume-d-armenie ([Q208404](https://www.wikidata.org/wiki/Q208404)) | start_year | -553 (wikidata), -326 (cliopatria) | Les formes de Cliopatria commencent en -326. |
| royaume-d-armenie ([Q208404](https://www.wikidata.org/wiki/Q208404)) | end_year | 428 (wikidata), 646 (cliopatria) | Les formes de Cliopatria finissent en 646. |
| duche-de-silesie ([Q568638](https://www.wikidata.org/wiki/Q568638)) | end_year | 1742 (wikidata), 1304 (cliopatria) | Les formes de Cliopatria finissent en 1304. |
| duche-de-boheme ([Q2162698](https://www.wikidata.org/wiki/Q2162698)) | start_year | 870 (wikidata), 896 (cliopatria) | Les formes de Cliopatria commencent en 896. |
| duche-de-boheme ([Q2162698](https://www.wikidata.org/wiki/Q2162698)) | end_year | 1198 (wikidata), 1002 (cliopatria) | Les formes de Cliopatria finissent en 1002. |
| duche-de-bourgogne ([Q4712](https://www.wikidata.org/wiki/Q4712)) | start_year | 880 (wikidata), 1003 (cliopatria) | Les formes de Cliopatria commencent en 1003. |
| duche-de-spolete ([Q2829270](https://www.wikidata.org/wiki/Q2829270)) | end_year | 1203 (wikidata), 898 (cliopatria) | Les formes de Cliopatria finissent en 898. |
| principaute-de-minsk ([Q2662372](https://www.wikidata.org/wiki/Q2662372)) | end_year | 1413 (wikidata), 1313 (cliopatria) | Les formes de Cliopatria finissent en 1313. |
| alemanie ([Q2208978](https://www.wikidata.org/wiki/Q2208978)) | start_year | 300 (wikidata), 462 (cliopatria) | Les formes de Cliopatria commencent en 462. |
| alemanie ([Q2208978](https://www.wikidata.org/wiki/Q2208978)) | end_year | 911 (wikidata), 731 (cliopatria) | Les formes de Cliopatria finissent en 731. |
| royaume-d-ecosse ([Q230791](https://www.wikidata.org/wiki/Q230791)) | start_year | 843 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| royaume-d-ecosse ([Q230791](https://www.wikidata.org/wiki/Q230791)) | end_year | 1707 (wikidata), 1608 (cliopatria) | Les formes de Cliopatria finissent en 1608. |
| archiduche-d-autriche ([Q699964](https://www.wikidata.org/wiki/Q699964)) | start_year | 1358 (wikidata), 1459 (cliopatria) | Les formes de Cliopatria commencent en 1459. |
| archiduche-d-autriche ([Q699964](https://www.wikidata.org/wiki/Q699964)) | end_year | 1918 (wikidata), 1555 (cliopatria) | Les formes de Cliopatria finissent en 1555. |
| principaute-de-transylvanie ([Q655621](https://www.wikidata.org/wiki/Q655621)) | start_year | 1111 (wikidata), 1570 (wikidata), 1572 (cliopatria) | Les formes de Cliopatria commencent en 1572. |
| duche-de-baviere ([Q47261](https://www.wikidata.org/wiki/Q47261)) | start_year | 907 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| royaume-des-kartvels ([Q154816](https://www.wikidata.org/wiki/Q154816)) | start_year | 888 (wikidata), 814 (cliopatria) | Les formes de Cliopatria commencent en 814. |
| bulgarie ([Q219](https://www.wikidata.org/wiki/Q219)) | start_year | 1878 (wikidata), 1991 (cliopatria) | Les formes de Cliopatria commencent en 1991. |
| principaute-de-pereiaslavl ([Q1261908](https://www.wikidata.org/wiki/Q1261908)) | start_year | 900 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| duche-d-opole ([Q661980](https://www.wikidata.org/wiki/Q661980)) | end_year | 1532 (wikidata), 1304 (cliopatria) | Les formes de Cliopatria finissent en 1304. |
| marche-de-brandebourg ([Q148499](https://www.wikidata.org/wiki/Q148499)) | start_year | 1157 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| marche-de-brandebourg ([Q148499](https://www.wikidata.org/wiki/Q148499)) | end_year | 1806 (wikidata), 1618 (cliopatria) | Les formes de Cliopatria finissent en 1618. |
| portugal ([Q45](https://www.wikidata.org/wiki/Q45)) | start_year | 1128 (wikidata), 1139 (wikidata), 1179 (wikidata), 1976 (cliopatria) | Les formes de Cliopatria commencent en 1976. |
| hongrie ([Q28](https://www.wikidata.org/wiki/Q28)) | start_year | 1000 (wikidata), 1947 (cliopatria) | Les formes de Cliopatria commencent en 1947. |
| northumbrie ([Q107299](https://www.wikidata.org/wiki/Q107299)) | start_year | 653 (wikidata), 612 (cliopatria) | Les formes de Cliopatria commencent en 612. |
| royaume-d-aragon ([Q199442](https://www.wikidata.org/wiki/Q199442)) | end_year | 1707 (wikidata), 1168 (cliopatria) | Les formes de Cliopatria finissent en 1168. |
| royaume-de-baviere ([Q154195](https://www.wikidata.org/wiki/Q154195)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| royaume-de-galice ([Q303421](https://www.wikidata.org/wiki/Q303421)) | start_year | 410 (wikidata), 911 (cliopatria) | Les formes de Cliopatria commencent en 911. |
| royaume-de-galice ([Q303421](https://www.wikidata.org/wiki/Q303421)) | end_year | 1833 (wikidata), 1125 (cliopatria) | Les formes de Cliopatria finissent en 1125. |
| angleterre-anglo-saxonne ([Q784963](https://www.wikidata.org/wiki/Q784963)) | end_year | 1066 (wikidata), 935 (cliopatria) | Les formes de Cliopatria finissent en 935. |
| royaume-de-sicile ([Q188586](https://www.wikidata.org/wiki/Q188586)) | end_year | 1816 (wikidata), 1384 (cliopatria) | Les formes de Cliopatria finissent en 1384. |
| royaume-des-deux-siciles ([Q180393](https://www.wikidata.org/wiki/Q180393)) | start_year | 1738 (wikidata), 1815 (cliopatria) | Les formes de Cliopatria commencent en 1815. |
| despotat-de-serbie ([Q878319](https://www.wikidata.org/wiki/Q878319)) | end_year | 1537 (wikidata), 1458 (cliopatria) | Les formes de Cliopatria finissent en 1458. |
| maison-de-bourbon ([Q58389](https://www.wikidata.org/wiki/Q58389)) | start_year | 1272 (wikidata), 1333 (cliopatria) | Les formes de Cliopatria commencent en 1333. |
| georgie ([Q230](https://www.wikidata.org/wiki/Q230)) | start_year | 1991 (wikidata), 567 (cliopatria) | Les formes de Cliopatria commencent en 567. |
| dal-riata ([Q111471](https://www.wikidata.org/wiki/Q111471)) | start_year | 498 (wikidata), 540 (cliopatria) | Les formes de Cliopatria commencent en 540. |
| dal-riata ([Q111471](https://www.wikidata.org/wiki/Q111471)) | end_year | 843 (wikidata), 899 (cliopatria) | Les formes de Cliopatria finissent en 899. |
| albanie-du-caucase ([Q177076](https://www.wikidata.org/wiki/Q177076)) | start_year | -1 (wikidata), -63 (cliopatria) | Les formes de Cliopatria commencent en -63. |
| albanie-du-caucase ([Q177076](https://www.wikidata.org/wiki/Q177076)) | end_year | 461 (wikidata), 509 (cliopatria) | Les formes de Cliopatria finissent en 509. |
| principaute-de-tourov-et-pinsk ([Q671362](https://www.wikidata.org/wiki/Q671362)) | start_year | 988 (wikidata), 1188 (cliopatria) | Les formes de Cliopatria commencent en 1188. |
| maison-capetienne-d-anjou-sicile ([Q939200](https://www.wikidata.org/wiki/Q939200)) | end_year | 1435 (wikidata), 1384 (cliopatria) | Les formes de Cliopatria finissent en 1384. |
| maison-de-hohenstaufen ([Q130875](https://www.wikidata.org/wiki/Q130875)) | start_year | 1079 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| maison-de-hohenstaufen ([Q130875](https://www.wikidata.org/wiki/Q130875)) | end_year | 1318 (wikidata), 1271 (cliopatria) | Les formes de Cliopatria finissent en 1271. |
| suisse ([Q39](https://www.wikidata.org/wiki/Q39)) | start_year | 1848 (wikidata), 1459 (cliopatria) | Les formes de Cliopatria commencent en 1459. |
| pays-bas ([Q55](https://www.wikidata.org/wiki/Q55)) | start_year | 1795 (wikidata), 1954 (wikidata) |  |
| principaute-de-terebovlia ([Q680530](https://www.wikidata.org/wiki/Q680530)) | start_year | 1048 (wikidata), 1085 (cliopatria) | Les formes de Cliopatria commencent en 1085. |
| banat-de-bosnie ([Q3627069](https://www.wikidata.org/wiki/Q3627069)) | start_year | 1136 (wikidata), 1188 (cliopatria) | Les formes de Cliopatria commencent en 1188. |
| maison-de-savoie ([Q200229](https://www.wikidata.org/wiki/Q200229)) | start_year | 1003 (wikidata), 1564 (cliopatria) | Les formes de Cliopatria commencent en 1564. |
| maison-de-savoie ([Q200229](https://www.wikidata.org/wiki/Q200229)) | end_year | 1946 (wikidata), 1720 (cliopatria) | Les formes de Cliopatria finissent en 1720. |
| comte-de-toulouse ([Q1334322](https://www.wikidata.org/wiki/Q1334322)) | start_year | 778 (wikidata), 990 (cliopatria) | Les formes de Cliopatria commencent en 990. |
| dioclee ([Q1252942](https://www.wikidata.org/wiki/Q1252942)) | start_year | 854 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| dioclee ([Q1252942](https://www.wikidata.org/wiki/Q1252942)) | end_year | 1252 (wikidata), 1138 (cliopatria) | Les formes de Cliopatria finissent en 1138. |
| royaume-de-bretagne ([Q771193](https://www.wikidata.org/wiki/Q771193)) | start_year | 851 (wikidata), 825 (cliopatria) | Les formes de Cliopatria commencent en 825. |
| duche-de-normandie ([Q842091](https://www.wikidata.org/wiki/Q842091)) | end_year | 1259 (wikidata), 1071 (cliopatria) | Les formes de Cliopatria finissent en 1071. |
| principaute-de-vitebsk ([Q2621010](https://www.wikidata.org/wiki/Q2621010)) | end_year | 1508 (wikidata), 1187 (cliopatria) | Les formes de Cliopatria finissent en 1187. |
| duche-de-vasconie ([Q2295939](https://www.wikidata.org/wiki/Q2295939)) | start_year | 602 (wikidata), 768 (cliopatria) | Les formes de Cliopatria commencent en 768. |
| duche-de-vasconie ([Q2295939](https://www.wikidata.org/wiki/Q2295939)) | end_year | 1453 (wikidata), 1065 (cliopatria) | Les formes de Cliopatria finissent en 1065. |
| comte-de-portugal ([Q1139807](https://www.wikidata.org/wiki/Q1139807)) | start_year | 868 (wikidata), 1139 (cliopatria) | Les formes de Cliopatria commencent en 1139. |
| comte-de-portugal ([Q1139807](https://www.wikidata.org/wiki/Q1139807)) | end_year | 1143 (wikidata), 1139 (wikidata) |  |
| khanat-bulgare-de-la-volga ([Q185488](https://www.wikidata.org/wiki/Q185488)) | start_year | 601 (wikidata), 674 (cliopatria) | Les formes de Cliopatria commencent en 674. |
| duche-de-milan ([Q153529](https://www.wikidata.org/wiki/Q153529)) | end_year | 1797 (wikidata), 1539 (cliopatria) | Les formes de Cliopatria finissent en 1539. |
| atabegat-de-samtskhe ([Q2029317](https://www.wikidata.org/wiki/Q2029317)) | start_year | 1268 (wikidata), 1468 (cliopatria) | Les formes de Cliopatria commencent en 1468. |
| atabegat-de-samtskhe ([Q2029317](https://www.wikidata.org/wiki/Q2029317)) | end_year | 1628 (wikidata), 1506 (cliopatria) | Les formes de Cliopatria finissent en 1506. |
| landgraviat-de-thuringe ([Q5311389](https://www.wikidata.org/wiki/Q5311389)) | start_year | 631 (wikidata), 567 (cliopatria) | Les formes de Cliopatria commencent en 567. |
| landgraviat-de-thuringe ([Q5311389](https://www.wikidata.org/wiki/Q5311389)) | end_year | 1440 (wikidata), 723 (cliopatria) | Les formes de Cliopatria finissent en 723. |
| comte-de-blois ([Q19336869](https://www.wikidata.org/wiki/Q19336869)) | start_year | 500 (wikidata), 990 (cliopatria) | Les formes de Cliopatria commencent en 990. |
| comte-de-blois ([Q19336869](https://www.wikidata.org/wiki/Q19336869)) | end_year | 1660 (wikidata), 1401 (cliopatria) | Les formes de Cliopatria finissent en 1401. |
| duche-de-savoie ([Q426025](https://www.wikidata.org/wiki/Q426025)) | end_year | 1860 (wikidata), 1539 (cliopatria) | Les formes de Cliopatria finissent en 1539. |
| maison-d-ascanie ([Q168352](https://www.wikidata.org/wiki/Q168352)) | start_year | 1036 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| maison-d-ascanie ([Q168352](https://www.wikidata.org/wiki/Q168352)) | end_year | 1918 (wikidata), 1486 (cliopatria) | Les formes de Cliopatria finissent en 1486. |
| duche-de-courlande ([Q156038](https://www.wikidata.org/wiki/Q156038)) | start_year | 1561 (wikidata), 1734 (cliopatria) | Les formes de Cliopatria commencent en 1734. |
| carantanie ([Q501754](https://www.wikidata.org/wiki/Q501754)) | end_year | 828 (wikidata), 749 (cliopatria) | Les formes de Cliopatria finissent en 749. |
| comte-de-foix ([Q1481436](https://www.wikidata.org/wiki/Q1481436)) | end_year | 1607 (wikidata), 1555 (cliopatria) | Les formes de Cliopatria finissent en 1555. |
| duche-de-bretagne ([Q71747](https://www.wikidata.org/wiki/Q71747)) | end_year | 1547 (wikidata), 1491 (cliopatria) | Les formes de Cliopatria finissent en 1491. |
| comte-de-flandre ([Q157070](https://www.wikidata.org/wiki/Q157070)) | start_year | 866 (wikidata), 990 (cliopatria) | Les formes de Cliopatria commencent en 990. |
| comte-de-flandre ([Q157070](https://www.wikidata.org/wiki/Q157070)) | end_year | 1797 (wikidata), 1384 (cliopatria) | Les formes de Cliopatria finissent en 1384. |
| royaume-d-iberie ([Q19083](https://www.wikidata.org/wiki/Q19083)) | start_year | -299 (wikidata), -63 (cliopatria) | Les formes de Cliopatria commencent en -63. |
| royaume-d-iberie ([Q19083](https://www.wikidata.org/wiki/Q19083)) | end_year | 580 (wikidata), 533 (cliopatria) | Les formes de Cliopatria finissent en 533. |
| principaute-d-iberie ([Q199389](https://www.wikidata.org/wiki/Q199389)) | start_year | 588 (wikidata), 682 (cliopatria) | Les formes de Cliopatria commencent en 682. |
| principaute-d-iberie ([Q199389](https://www.wikidata.org/wiki/Q199389)) | end_year | 888 (wikidata), 740 (cliopatria) | Les formes de Cliopatria finissent en 740. |
| royaume-de-saxe ([Q153015](https://www.wikidata.org/wiki/Q153015)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| grand-duche-de-cracovie ([Q688918](https://www.wikidata.org/wiki/Q688918)) | start_year | 1846 (wikidata), 1279 (cliopatria) | Les formes de Cliopatria commencent en 1279. |
| grand-duche-de-cracovie ([Q688918](https://www.wikidata.org/wiki/Q688918)) | end_year | 1918 (wikidata), 1293 (cliopatria) | Les formes de Cliopatria finissent en 1293. |
| comte-de-savoie ([Q1232887](https://www.wikidata.org/wiki/Q1232887)) | start_year | 1003 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| duche-de-brabant ([Q159856](https://www.wikidata.org/wiki/Q159856)) | start_year | 1183 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| duche-de-brabant ([Q159856](https://www.wikidata.org/wiki/Q159856)) | end_year | 1795 (wikidata), 1430 (cliopatria) | Les formes de Cliopatria finissent en 1430. |
| republique-de-pskov ([Q317078](https://www.wikidata.org/wiki/Q317078)) | start_year | 1348 (wikidata), 1285 (cliopatria) | Les formes de Cliopatria commencent en 1285. |
| duche-de-pomeranie ([Q696640](https://www.wikidata.org/wiki/Q696640)) | end_year | 1637 (wikidata), 1187 (cliopatria) | Les formes de Cliopatria finissent en 1187. |
| comte-de-champagne ([Q546266](https://www.wikidata.org/wiki/Q546266)) | end_year | 1314 (wikidata), 1284 (cliopatria) | Les formes de Cliopatria finissent en 1284. |
| principaute-de-nitra ([Q837326](https://www.wikidata.org/wiki/Q837326)) | end_year | 1100 (wikidata), 910 (cliopatria) | Les formes de Cliopatria finissent en 910. |
| judicat-d-arboree ([Q1241847](https://www.wikidata.org/wiki/Q1241847)) | start_year | 800 (wikidata), 866 (cliopatria) | Les formes de Cliopatria commencent en 866. |
| royaume-de-lazique ([Q136884](https://www.wikidata.org/wiki/Q136884)) | start_year | -100 (wikidata), -63 (cliopatria) | Les formes de Cliopatria commencent en -63. |
| royaume-de-lazique ([Q136884](https://www.wikidata.org/wiki/Q136884)) | end_year | 700 (wikidata), 777 (cliopatria) | Les formes de Cliopatria finissent en 777. |
| comte-de-poitiers ([Q2991374](https://www.wikidata.org/wiki/Q2991374)) | start_year | 778 (wikidata), 1206 (cliopatria) | Les formes de Cliopatria commencent en 1206. |
| comte-d-armagnac ([Q1411349](https://www.wikidata.org/wiki/Q1411349)) | start_year | 960 (wikidata), 1206 (cliopatria) | Les formes de Cliopatria commencent en 1206. |
| comte-d-armagnac ([Q1411349](https://www.wikidata.org/wiki/Q1411349)) | end_year | 1607 (wikidata), 1496 (cliopatria) | Les formes de Cliopatria finissent en 1496. |
| principaute-de-jersika ([Q1687929](https://www.wikidata.org/wiki/Q1687929)) | start_year | 1190 (wikidata), 1111 (cliopatria) | Les formes de Cliopatria commencent en 1111. |
| comte-de-bourgogne ([Q642314](https://www.wikidata.org/wiki/Q642314)) | start_year | 982 (wikidata), 1333 (cliopatria) | Les formes de Cliopatria commencent en 1333. |
| comte-de-bourgogne ([Q642314](https://www.wikidata.org/wiki/Q642314)) | end_year | 1678 (wikidata), 1384 (cliopatria) | Les formes de Cliopatria finissent en 1384. |
| grand-duche-de-hesse ([Q20135](https://www.wikidata.org/wiki/Q20135)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| republique-florentine ([Q148540](https://www.wikidata.org/wiki/Q148540)) | start_year | 1115 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| republique-florentine ([Q148540](https://www.wikidata.org/wiki/Q148540)) | end_year | 1569 (wikidata), 1532 (wikidata) |  |
| deira ([Q506008](https://www.wikidata.org/wiki/Q506008)) | start_year | 450 (wikidata), 534 (cliopatria) | Les formes de Cliopatria commencent en 534. |
| maison-de-wittelsbach ([Q131621](https://www.wikidata.org/wiki/Q131621)) | start_year | 1180 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| grand-duche-de-bade ([Q186320](https://www.wikidata.org/wiki/Q186320)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| duche-de-lorraine ([Q155019](https://www.wikidata.org/wiki/Q155019)) | start_year | 959 (wikidata), 1431 (cliopatria) | Les formes de Cliopatria commencent en 1431. |
| duche-de-toscane ([Q1054580](https://www.wikidata.org/wiki/Q1054580)) | end_year | 774 (wikidata), 586 (cliopatria) | Les formes de Cliopatria finissent en 586. |
| electorat-de-treves ([Q1794352](https://www.wikidata.org/wiki/Q1794352)) | start_year | 898 (wikidata), 1333 (cliopatria) | Les formes de Cliopatria commencent en 1333. |
| electorat-de-treves ([Q1794352](https://www.wikidata.org/wiki/Q1794352)) | end_year | 1801 (wikidata), 1618 (cliopatria) | Les formes de Cliopatria finissent en 1618. |
| ancienne-confederation-suisse ([Q435583](https://www.wikidata.org/wiki/Q435583)) | end_year | 1798 (wikidata), 1458 (cliopatria) | Les formes de Cliopatria finissent en 1458. |
| rheged ([Q633573](https://www.wikidata.org/wiki/Q633573)) | start_year | 500 (wikidata), 592 (cliopatria) | Les formes de Cliopatria commencent en 592. |
| royaume-de-strathclyde ([Q225890](https://www.wikidata.org/wiki/Q225890)) | start_year | 410 (wikidata), 644 (cliopatria) | Les formes de Cliopatria commencent en 644. |
| comte-d-anjou ([Q2991084](https://www.wikidata.org/wiki/Q2991084)) | start_year | 930 (wikidata), 990 (cliopatria) | Les formes de Cliopatria commencent en 990. |
| comte-d-anjou ([Q2991084](https://www.wikidata.org/wiki/Q2991084)) | end_year | 1360 (wikidata), 1332 (cliopatria) | Les formes de Cliopatria finissent en 1332. |
| royaume-de-gwynedd ([Q816814](https://www.wikidata.org/wiki/Q816814)) | start_year | 401 (wikidata), 540 (cliopatria) | Les formes de Cliopatria commencent en 540. |
| royaume-de-gwynedd ([Q816814](https://www.wikidata.org/wiki/Q816814)) | end_year | 1216 (wikidata), 1284 (cliopatria) | Les formes de Cliopatria finissent en 1284. |
| margraviat-de-moravie ([Q2670751](https://www.wikidata.org/wiki/Q2670751)) | start_year | 1182 (wikidata), 1385 (cliopatria) | Les formes de Cliopatria commencent en 1385. |
| margraviat-de-moravie ([Q2670751](https://www.wikidata.org/wiki/Q2670751)) | end_year | 1918 (wikidata), 1414 (cliopatria) | Les formes de Cliopatria finissent en 1414. |
| royaume-de-navarre ([Q200262](https://www.wikidata.org/wiki/Q200262)) | start_year | 1162 (wikidata), 825 (cliopatria) | Les formes de Cliopatria commencent en 825. |
| royaume-de-navarre ([Q200262](https://www.wikidata.org/wiki/Q200262)) | end_year | 1841 (wikidata), 1428 (cliopatria) | Les formes de Cliopatria finissent en 1428. |
| despotat-de-dobroudja ([Q542165](https://www.wikidata.org/wiki/Q542165)) | start_year | 1322 (wikidata), 1363 (cliopatria) | Les formes de Cliopatria commencent en 1363. |
| principaute-de-dalmatie ([Q2576305](https://www.wikidata.org/wiki/Q2576305)) | start_year | 700 (wikidata), 741 (cliopatria) | Les formes de Cliopatria commencent en 741. |
| duche-de-holstein ([Q704288](https://www.wikidata.org/wiki/Q704288)) | start_year | 1474 (wikidata), 1848 (cliopatria) | Les formes de Cliopatria commencent en 1848. |
| principaute-de-droutsk ([Q2596884](https://www.wikidata.org/wiki/Q2596884)) | end_year | 1565 (wikidata), 1249 (cliopatria) | Les formes de Cliopatria finissent en 1249. |
| comte-de-barcelone ([Q1233672](https://www.wikidata.org/wiki/Q1233672)) | start_year | 801 (wikidata), 898 (cliopatria) | Les formes de Cliopatria commencent en 898. |
| royaume-du-wurtemberg ([Q159631](https://www.wikidata.org/wiki/Q159631)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| duche-de-glogau ([Q684501](https://www.wikidata.org/wiki/Q684501)) | start_year | 1177 (wikidata), 1250 (cliopatria) | Les formes de Cliopatria commencent en 1250. |
| duche-de-glogau ([Q684501](https://www.wikidata.org/wiki/Q684501)) | end_year | 1815 (wikidata), 1313 (cliopatria) | Les formes de Cliopatria finissent en 1313. |
| royaume-de-man-et-des-iles ([Q459188](https://www.wikidata.org/wiki/Q459188)) | start_year | 900 (wikidata), 1085 (cliopatria) | Les formes de Cliopatria commencent en 1085. |
| comte-de-nevers ([Q2070440](https://www.wikidata.org/wiki/Q2070440)) | start_year | 801 (wikidata), 1010 (cliopatria) | Les formes de Cliopatria commencent en 1010. |
| comte-de-nevers ([Q2070440](https://www.wikidata.org/wiki/Q2070440)) | end_year | 1789 (wikidata), 1520 (cliopatria) | Les formes de Cliopatria finissent en 1520. |
| royaume-de-majorque ([Q836676](https://www.wikidata.org/wiki/Q836676)) | start_year | 1229 (wikidata), 1279 (cliopatria) | Les formes de Cliopatria commencent en 1279. |
| royaume-de-majorque ([Q836676](https://www.wikidata.org/wiki/Q836676)) | end_year | 1715 (wikidata), 1343 (cliopatria) | Les formes de Cliopatria finissent en 1343. |
| duche-de-vratislavie ([Q325725](https://www.wikidata.org/wiki/Q325725)) | end_year | 1335 (wikidata), 1201 (cliopatria) | Les formes de Cliopatria finissent en 1201. |
| royaume-d-est-anglie ([Q837998](https://www.wikidata.org/wiki/Q837998)) | start_year | 501 (wikidata), 534 (cliopatria) | Les formes de Cliopatria commencent en 534. |
| royaume-d-est-anglie ([Q837998](https://www.wikidata.org/wiki/Q837998)) | end_year | 917 (wikidata), 869 (cliopatria) | Les formes de Cliopatria finissent en 869. |
| duche-de-mecklembourg-strelitz ([Q2751106](https://www.wikidata.org/wiki/Q2751106)) | start_year | 1701 (wikidata), 1806 (cliopatria) | Les formes de Cliopatria commencent en 1806. |
| duche-de-mecklembourg-strelitz ([Q2751106](https://www.wikidata.org/wiki/Q2751106)) | end_year | 1815 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| judicat-de-cagliari ([Q2297073](https://www.wikidata.org/wiki/Q2297073)) | start_year | 1000 (wikidata), 866 (cliopatria) | Les formes de Cliopatria commencent en 866. |
| judicat-de-cagliari ([Q2297073](https://www.wikidata.org/wiki/Q2297073)) | end_year | 1258 (wikidata), 1187 (cliopatria) | Les formes de Cliopatria finissent en 1187. |
| principaute-de-beloozero ([Q1967380](https://www.wikidata.org/wiki/Q1967380)) | start_year | 1238 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| principaute-de-beloozero ([Q1967380](https://www.wikidata.org/wiki/Q1967380)) | end_year | 1485 (wikidata), 1343 (cliopatria) | Les formes de Cliopatria finissent en 1343. |
| royaume-de-frise ([Q87791](https://www.wikidata.org/wiki/Q87791)) | start_year | 500 (wikidata), 602 (cliopatria) | Les formes de Cliopatria commencent en 602. |
| royaume-de-frise ([Q87791](https://www.wikidata.org/wiki/Q87791)) | end_year | 734 (wikidata), 771 (cliopatria) | Les formes de Cliopatria finissent en 771. |
| principaute-d-achaie ([Q332005](https://www.wikidata.org/wiki/Q332005)) | end_year | 1432 (wikidata), 1430 (wikidata) |  |
| royaume-de-deheubarth ([Q837136](https://www.wikidata.org/wiki/Q837136)) | end_year | 1197 (wikidata), 959 (cliopatria) | Les formes de Cliopatria finissent en 959. |
| duche-de-styrie ([Q580447](https://www.wikidata.org/wiki/Q580447)) | start_year | 1180 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| duche-de-styrie ([Q580447](https://www.wikidata.org/wiki/Q580447)) | end_year | 1918 (wikidata), 1501 (cliopatria) | Les formes de Cliopatria finissent en 1501. |
| comte-d-urgell ([Q1514510](https://www.wikidata.org/wiki/Q1514510)) | start_year | 785 (wikidata), 870 (cliopatria) | Les formes de Cliopatria commencent en 870. |
| domnonee ([Q313136](https://www.wikidata.org/wiki/Q313136)) | start_year | 400 (wikidata), 602 (cliopatria) | Les formes de Cliopatria commencent en 602. |
| maine ([Q732738](https://www.wikidata.org/wiki/Q732738)) | end_year | 1790 (wikidata), 1481 (cliopatria) | Les formes de Cliopatria finissent en 1481. |
| principaute-de-mingrelie ([Q2907860](https://www.wikidata.org/wiki/Q2907860)) | start_year | 1442 (wikidata), 1468 (cliopatria) | Les formes de Cliopatria commencent en 1468. |
| royaume-d-imerethie ([Q1069959](https://www.wikidata.org/wiki/Q1069959)) | start_year | 1260 (wikidata), 1468 (cliopatria) | Les formes de Cliopatria commencent en 1468. |
| bernicie ([Q623751](https://www.wikidata.org/wiki/Q623751)) | start_year | 420 (wikidata), 555 (cliopatria) | Les formes de Cliopatria commencent en 555. |
| principaute-d-abkhazie ([Q1760473](https://www.wikidata.org/wiki/Q1760473)) | end_year | 1810 (wikidata), 1570 (wikidata) |  |
| duche-de-luxembourg ([Q2719360](https://www.wikidata.org/wiki/Q2719360)) | start_year | 1353 (wikidata), 1429 (cliopatria) | Les formes de Cliopatria commencent en 1429. |
| duche-de-luxembourg ([Q2719360](https://www.wikidata.org/wiki/Q2719360)) | end_year | 1795 (wikidata), 1449 (cliopatria) | Les formes de Cliopatria finissent en 1449. |
| touraine ([Q605051](https://www.wikidata.org/wiki/Q605051)) | start_year | 1584 (wikidata), 1206 (cliopatria) | Les formes de Cliopatria commencent en 1206. |
| touraine ([Q605051](https://www.wikidata.org/wiki/Q605051)) | end_year | 1790 (wikidata), 1491 (cliopatria) | Les formes de Cliopatria finissent en 1491. |
| compagnie-catalane ([Q1501196](https://www.wikidata.org/wiki/Q1501196)) | end_year | 1390 (wikidata), 1362 (cliopatria) | Les formes de Cliopatria finissent en 1362. |
| dauphine-de-viennois ([Q19955992](https://www.wikidata.org/wiki/Q19955992)) | start_year | 1142 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| patriarcat-d-aquilee ([Q836894](https://www.wikidata.org/wiki/Q836894)) | start_year | 300 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| patriarcat-d-aquilee ([Q836894](https://www.wikidata.org/wiki/Q836894)) | end_year | 1751 (wikidata), 1449 (cliopatria) | Les formes de Cliopatria finissent en 1449. |
| seisyllwg ([Q2456191](https://www.wikidata.org/wiki/Q2456191)) | start_year | 680 (wikidata), 878 (cliopatria) | Les formes de Cliopatria commencent en 878. |
| judicat-de-logudoro ([Q1761381](https://www.wikidata.org/wiki/Q1761381)) | start_year | 800 (wikidata), 866 (cliopatria) | Les formes de Cliopatria commencent en 866. |
| comte-d-artois ([Q778266](https://www.wikidata.org/wiki/Q778266)) | end_year | 1659 (wikidata), 1332 (cliopatria) | Les formes de Cliopatria finissent en 1332. |
| duche-de-parme-et-plaisance ([Q165040](https://www.wikidata.org/wiki/Q165040)) | start_year | 1545 (wikidata), 1815 (cliopatria) | Les formes de Cliopatria commencent en 1815. |
| duche-de-modene-et-reggio ([Q252580](https://www.wikidata.org/wiki/Q252580)) | start_year | 1452 (wikidata), 1815 (cliopatria) | Les formes de Cliopatria commencent en 1815. |
| principaute-de-tver ([Q163268](https://www.wikidata.org/wiki/Q163268)) | start_year | 1247 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| taifa-de-silves ([Q1994569](https://www.wikidata.org/wiki/Q1994569)) | end_year | 1063 (wikidata), 1151 (cliopatria) | Les formes de Cliopatria finissent en 1151. |
| royaume-de-powys ([Q769782](https://www.wikidata.org/wiki/Q769782)) | start_year | 500 (wikidata), 540 (cliopatria) | Les formes de Cliopatria commencent en 540. |
| nijni-novgorod ([Q891](https://www.wikidata.org/wiki/Q891)) | start_year | 1221 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| taifa-d-arcos ([Q2390604](https://www.wikidata.org/wiki/Q2390604)) | end_year | 1145 (wikidata), 1071 (cliopatria) | Les formes de Cliopatria finissent en 1071. |
| brycheiniog ([Q954585](https://www.wikidata.org/wiki/Q954585)) | start_year | 450 (wikidata), 540 (cliopatria) | Les formes de Cliopatria commencent en 540. |
| brycheiniog ([Q954585](https://www.wikidata.org/wiki/Q954585)) | end_year | 1045 (wikidata), 1084 (cliopatria) | Les formes de Cliopatria finissent en 1084. |
| comte-de-roussillon ([Q13522657](https://www.wikidata.org/wiki/Q13522657)) | start_year | 1659 (wikidata), 896 (cliopatria) | Les formes de Cliopatria commencent en 896. |
| comte-de-roussillon ([Q13522657](https://www.wikidata.org/wiki/Q13522657)) | end_year | 1790 (wikidata), 1176 (cliopatria) | Les formes de Cliopatria finissent en 1176. |
| hwicce ([Q733799](https://www.wikidata.org/wiki/Q733799)) | end_year | 780 (wikidata), 627 (cliopatria) | Les formes de Cliopatria finissent en 627. |
| judicat-de-gallura ([Q2723760](https://www.wikidata.org/wiki/Q2723760)) | start_year | 800 (wikidata), 866 (cliopatria) | Les formes de Cliopatria commencent en 866. |
| judicat-de-gallura ([Q2723760](https://www.wikidata.org/wiki/Q2723760)) | end_year | 1296 (wikidata), 1209 (cliopatria) | Les formes de Cliopatria finissent en 1209. |
| royaume-d-essex ([Q110888](https://www.wikidata.org/wiki/Q110888)) | end_year | 825 (wikidata), 665 (cliopatria) | Les formes de Cliopatria finissent en 665. |
| duche-de-saxe-cobourg-et-gotha ([Q3462133](https://www.wikidata.org/wiki/Q3462133)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| royaume-de-lindsey ([Q886986](https://www.wikidata.org/wiki/Q886986)) | end_year | 700 (wikidata), 625 (cliopatria) | Les formes de Cliopatria finissent en 625. |
| comte-d-aragon ([Q1235737](https://www.wikidata.org/wiki/Q1235737)) | start_year | 802 (wikidata), 830 (cliopatria) | Les formes de Cliopatria commencent en 830. |
| comte-d-aragon ([Q1235737](https://www.wikidata.org/wiki/Q1235737)) | end_year | 1035 (wikidata), 921 (cliopatria) | Les formes de Cliopatria finissent en 921. |
| principaute-de-reuss-branche-cadette ([Q639100](https://www.wikidata.org/wiki/Q639100)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| powys-wenwynwyn ([Q2670639](https://www.wikidata.org/wiki/Q2670639)) | end_year | 1283 (wikidata), 1209 (cliopatria) | Les formes de Cliopatria finissent en 1209. |
| royaume-de-glamorgan ([Q13131807](https://www.wikidata.org/wiki/Q13131807)) | start_year | 580 (wikidata), 540 (cliopatria) | Les formes de Cliopatria commencent en 540. |
| royaume-de-glamorgan ([Q13131807](https://www.wikidata.org/wiki/Q13131807)) | end_year | 1093 (wikidata), 1055 (cliopatria) | Les formes de Cliopatria finissent en 1055. |
| comte-d-ulster ([Q19872858](https://www.wikidata.org/wiki/Q19872858)) | start_year | 1177 (wikidata), 1326 (cliopatria) | Les formes de Cliopatria commencent en 1326. |
| comte-d-ulster ([Q19872858](https://www.wikidata.org/wiki/Q19872858)) | end_year | 1461 (wikidata), 1332 (cliopatria) | Les formes de Cliopatria finissent en 1332. |
| principaute-de-waldeck-pyrmont ([Q165763](https://www.wikidata.org/wiki/Q165763)) | start_year | 1180 (wikidata), 1806 (cliopatria) | Les formes de Cliopatria commencent en 1806. |
| principaute-de-waldeck-pyrmont ([Q165763](https://www.wikidata.org/wiki/Q165763)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| andorre ([Q228](https://www.wikidata.org/wiki/Q228)) | start_year | 1278 (wikidata), 1715 (wikidata), 1993 (wikidata), 1415 (cliopatria) | Les formes de Cliopatria commencent en 1415. |
| comte-de-hollande ([Q762943](https://www.wikidata.org/wiki/Q762943)) | start_year | 880 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| comte-de-hollande ([Q762943](https://www.wikidata.org/wiki/Q762943)) | end_year | 1795 (wikidata), 1362 (cliopatria) | Les formes de Cliopatria finissent en 1362. |
| duche-d-athenes ([Q334714](https://www.wikidata.org/wiki/Q334714)) | end_year | 1458 (wikidata), 1313 (cliopatria) | Les formes de Cliopatria finissent en 1313. |
| comte-de-besalu ([Q1541642](https://www.wikidata.org/wiki/Q1541642)) | start_year | 988 (wikidata), 898 (cliopatria) | Les formes de Cliopatria commencent en 898. |
| comte-de-besalu ([Q1541642](https://www.wikidata.org/wiki/Q1541642)) | end_year | 1111 (wikidata), 989 (cliopatria) | Les formes de Cliopatria finissent en 989. |
| royaume-de-sussex ([Q676184](https://www.wikidata.org/wiki/Q676184)) | end_year | 825 (wikidata), 771 (cliopatria) | Les formes de Cliopatria finissent en 771. |
| duche-de-liegnitz ([Q570740](https://www.wikidata.org/wiki/Q570740)) | start_year | 1248 (wikidata), 1279 (cliopatria) | Les formes de Cliopatria commencent en 1279. |
| duche-de-liegnitz ([Q570740](https://www.wikidata.org/wiki/Q570740)) | end_year | 1675 (wikidata), 1313 (cliopatria) | Les formes de Cliopatria finissent en 1313. |
| duche-d-oldenbourg ([Q697084](https://www.wikidata.org/wiki/Q697084)) | start_year | 1774 (wikidata), 1806 (cliopatria) | Les formes de Cliopatria commencent en 1806. |
| duche-d-oldenbourg ([Q697084](https://www.wikidata.org/wiki/Q697084)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| duche-de-brunswick ([Q326029](https://www.wikidata.org/wiki/Q326029)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| royaume-de-kent ([Q328818](https://www.wikidata.org/wiki/Q328818)) | start_year | 450 (wikidata), 490 (cliopatria) | Les formes de Cliopatria commencent en 490. |
| royaume-de-kent ([Q328818](https://www.wikidata.org/wiki/Q328818)) | end_year | 871 (wikidata), 762 (cliopatria) | Les formes de Cliopatria finissent en 762. |
| grand-duche-de-saxe-weimar-eisenach ([Q155570](https://www.wikidata.org/wiki/Q155570)) | start_year | 1741 (wikidata), 1809 (wikidata), 1806 (cliopatria) | Les formes de Cliopatria commencent en 1806. |
| grand-duche-de-saxe-weimar-eisenach ([Q155570](https://www.wikidata.org/wiki/Q155570)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| bearn ([Q213763](https://www.wikidata.org/wiki/Q213763)) | start_year | 1620 (wikidata), 1385 (cliopatria) | Les formes de Cliopatria commencent en 1385. |
| bearn ([Q213763](https://www.wikidata.org/wiki/Q213763)) | end_year | 1790 (wikidata), 1452 (cliopatria) | Les formes de Cliopatria finissent en 1452. |
| duche-de-schweidnitz-jauer ([Q561204](https://www.wikidata.org/wiki/Q561204)) | end_year | 1392 (wikidata), 1313 (cliopatria) | Les formes de Cliopatria finissent en 1313. |
| duche-de-ratibor ([Q700117](https://www.wikidata.org/wiki/Q700117)) | start_year | 1172 (wikidata), 1285 (cliopatria) | Les formes de Cliopatria commencent en 1285. |
| duche-de-ratibor ([Q700117](https://www.wikidata.org/wiki/Q700117)) | end_year | 1521 (wikidata), 1304 (cliopatria) | Les formes de Cliopatria finissent en 1304. |
| duche-de-saxe-altenbourg ([Q158151](https://www.wikidata.org/wiki/Q158151)) | start_year | 1603 (wikidata), 1806 (cliopatria) | Les formes de Cliopatria commencent en 1806. |
| duche-de-saxe-altenbourg ([Q158151](https://www.wikidata.org/wiki/Q158151)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| ville-libre-et-hanseatique-de-lubeck ([Q950240](https://www.wikidata.org/wiki/Q950240)) | start_year | 1226 (wikidata), 1806 (cliopatria) | Les formes de Cliopatria commencent en 1806. |
| ville-libre-et-hanseatique-de-lubeck ([Q950240](https://www.wikidata.org/wiki/Q950240)) | end_year | 1937 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| principaute-de-svanetie ([Q2919545](https://www.wikidata.org/wiki/Q2919545)) | start_year | 1463 (wikidata), 1721 (cliopatria) | Les formes de Cliopatria commencent en 1721. |
| principaute-de-svanetie ([Q2919545](https://www.wikidata.org/wiki/Q2919545)) | end_year | 1859 (wikidata), 1833 (cliopatria) | Les formes de Cliopatria finissent en 1833. |
| comte-d-ausona ([Q1541779](https://www.wikidata.org/wiki/Q1541779)) | start_year | 798 (wikidata), 990 (cliopatria) | Les formes de Cliopatria commencent en 990. |
| comte-d-ausona ([Q1541779](https://www.wikidata.org/wiki/Q1541779)) | end_year | 1364 (wikidata), 1110 (cliopatria) | Les formes de Cliopatria finissent en 1110. |
| luxembourg ([Q32](https://www.wikidata.org/wiki/Q32)) | start_year | 1815 (wikidata), 1890 (cliopatria) | Les formes de Cliopatria commencent en 1890. |
| comte-palatin-de-cephalonie-et-zante ([Q149846](https://www.wikidata.org/wiki/Q149846)) | start_year | 1185 (wikidata), 1363 (cliopatria) | Les formes de Cliopatria commencent en 1363. |
| comte-palatin-de-cephalonie-et-zante ([Q149846](https://www.wikidata.org/wiki/Q149846)) | end_year | 1479 (wikidata), 1414 (cliopatria) | Les formes de Cliopatria finissent en 1414. |
| principaute-de-koknese ([Q2502248](https://www.wikidata.org/wiki/Q2502248)) | start_year | 1180 (wikidata), 1111 (cliopatria) | Les formes de Cliopatria commencent en 1111. |
| seigneurs-terciers-d-eubee ([Q428634](https://www.wikidata.org/wiki/Q428634)) | end_year | 1470 (wikidata), 1209 (cliopatria) | Les formes de Cliopatria finissent en 1209. |
| duche-de-bytom ([Q682001](https://www.wikidata.org/wiki/Q682001)) | end_year | 1498 (wikidata), 1304 (cliopatria) | Les formes de Cliopatria finissent en 1304. |
| rhodes ([Q43048](https://www.wikidata.org/wiki/Q43048)) | start_year | -1600 (wikidata), -188 (cliopatria) | Les formes de Cliopatria commencent en -188. |
| duche-d-anhalt ([Q16550783](https://www.wikidata.org/wiki/Q16550783)) | start_year | 1863 (wikidata), 1806 (cliopatria) | Les formes de Cliopatria commencent en 1806. |
| duche-d-anhalt ([Q16550783](https://www.wikidata.org/wiki/Q16550783)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| taifa-de-niebla ([Q2668600](https://www.wikidata.org/wiki/Q2668600)) | end_year | 1053 (wikidata), 1249 (cliopatria) | Les formes de Cliopatria finissent en 1249. |
| royaume-de-gwent ([Q2594661](https://www.wikidata.org/wiki/Q2594661)) | start_year | 430 (wikidata), 540 (cliopatria) | Les formes de Cliopatria commencent en 540. |
| royaume-de-gwent ([Q2594661](https://www.wikidata.org/wiki/Q2594661)) | end_year | 950 (wikidata), 1055 (cliopatria) | Les formes de Cliopatria finissent en 1055. |
| dunoding ([Q2264840](https://www.wikidata.org/wiki/Q2264840)) | start_year | 460 (wikidata), 592 (cliopatria) | Les formes de Cliopatria commencent en 592. |
| dunoding ([Q2264840](https://www.wikidata.org/wiki/Q2264840)) | end_year | 900 (wikidata), 625 (cliopatria) | Les formes de Cliopatria finissent en 625. |
| powys-fadog ([Q2564694](https://www.wikidata.org/wiki/Q2564694)) | end_year | 1277 (wikidata), 1215 (cliopatria) | Les formes de Cliopatria finissent en 1215. |
| principaute-de-capoue ([Q1280122](https://www.wikidata.org/wiki/Q1280122)) | start_year | 900 (wikidata), 840 (cliopatria) | Les formes de Cliopatria commencent en 840. |
| principaute-de-capoue ([Q1280122](https://www.wikidata.org/wiki/Q1280122)) | end_year | 1156 (wikidata), 1065 (cliopatria) | Les formes de Cliopatria finissent en 1065. |
| principaute-de-theodoros ([Q874954](https://www.wikidata.org/wiki/Q874954)) | start_year | 1360 (wikidata), 1333 (cliopatria) | Les formes de Cliopatria commencent en 1333. |
| duche-de-naxos ([Q777981](https://www.wikidata.org/wiki/Q777981)) | end_year | 1579 (wikidata), 1313 (cliopatria) | Les formes de Cliopatria finissent en 1313. |
| principaute-de-schwarzbourg-rudolstadt ([Q695316](https://www.wikidata.org/wiki/Q695316)) | start_year | 1599 (wikidata), 1820 (cliopatria) | Les formes de Cliopatria commencent en 1820. |
| principaute-de-schwarzbourg-rudolstadt ([Q695316](https://www.wikidata.org/wiki/Q695316)) | end_year | 1919 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| principaute-de-hohenzollern-sigmaringen ([Q157013](https://www.wikidata.org/wiki/Q157013)) | start_year | 1576 (wikidata), 1806 (cliopatria) | Les formes de Cliopatria commencent en 1806. |
| ile-de-man ([Q9676](https://www.wikidata.org/wiki/Q9676)) | start_year | 1765 (wikidata), 1344 (cliopatria) | Les formes de Cliopatria commencent en 1344. |
| principaute-de-lippe ([Q14551680](https://www.wikidata.org/wiki/Q14551680)) | end_year | 1918 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| comte-d-empuries ([Q1541699](https://www.wikidata.org/wiki/Q1541699)) | start_year | 812 (wikidata), 1000 (cliopatria) | Les formes de Cliopatria commencent en 1000. |
| comte-de-boulogne ([Q1431527](https://www.wikidata.org/wiki/Q1431527)) | start_year | 896 (wikidata), 1188 (cliopatria) | Les formes de Cliopatria commencent en 1188. |
| comte-de-boulogne ([Q1431527](https://www.wikidata.org/wiki/Q1431527)) | end_year | 1501 (wikidata), 1259 (cliopatria) | Les formes de Cliopatria finissent en 1259. |
| coumanie ([Q1122052](https://www.wikidata.org/wiki/Q1122052)) | start_year | 1000 (wikidata), 1056 (cliopatria) | Les formes de Cliopatria commencent en 1056. |
| coumanie ([Q1122052](https://www.wikidata.org/wiki/Q1122052)) | end_year | 1241 (wikidata), 1065 (cliopatria) | Les formes de Cliopatria finissent en 1065. |
| monaco ([Q235](https://www.wikidata.org/wiki/Q235)) | start_year | 1297 (wikidata), 1642 (cliopatria) | Les formes de Cliopatria commencent en 1642. |
| principaute-d-orange ([Q2281221](https://www.wikidata.org/wiki/Q2281221)) | start_year | 1163 (wikidata), 1260 (cliopatria) | Les formes de Cliopatria commencent en 1260. |
| principaute-d-orange ([Q2281221](https://www.wikidata.org/wiki/Q2281221)) | end_year | 1713 (wikidata), 1571 (cliopatria) | Les formes de Cliopatria finissent en 1571. |
| ville-libre-de-francfort ([Q704300](https://www.wikidata.org/wiki/Q704300)) | start_year | 1372 (wikidata), 1820 (cliopatria) | Les formes de Cliopatria commencent en 1820. |
| liechtenstein ([Q347](https://www.wikidata.org/wiki/Q347)) | start_year | 1806 (wikidata), 1721 (cliopatria) | Les formes de Cliopatria commencent en 1721. |
| duche-d-amalfi ([Q686312](https://www.wikidata.org/wiki/Q686312)) | start_year | 839 (wikidata), 960 (cliopatria) | Les formes de Cliopatria commencent en 960. |
| duche-d-amalfi ([Q686312](https://www.wikidata.org/wiki/Q686312)) | end_year | 1137 (wikidata), 1033 (cliopatria) | Les formes de Cliopatria finissent en 1033. |
| saint-marin ([Q238](https://www.wikidata.org/wiki/Q238)) | start_year | 301 (wikidata), 1797 (cliopatria) | Les formes de Cliopatria commencent en 1797. |
| canada ([Q16](https://www.wikidata.org/wiki/Q16)) | start_year | 1867 (wikidata), 1932 (cliopatria) | Les formes de Cliopatria commencent en 1932. |
| empire-espagnol ([Q80702](https://www.wikidata.org/wiki/Q80702)) | start_year | 1402 (wikidata), 1516 (cliopatria) | Les formes de Cliopatria commencent en 1516. |
| empire-espagnol ([Q80702](https://www.wikidata.org/wiki/Q80702)) | end_year | 1976 (wikidata), 1931 (cliopatria) | Les formes de Cliopatria finissent en 1931. |
| bresil ([Q155](https://www.wikidata.org/wiki/Q155)) | start_year | 1822 (wikidata), 1890 (cliopatria) | Les formes de Cliopatria commencent en 1890. |
| empire-colonial-portugais ([Q200464](https://www.wikidata.org/wiki/Q200464)) | start_year | 1415 (wikidata), 1502 (cliopatria) | Les formes de Cliopatria commencent en 1502. |
| empire-colonial-portugais ([Q200464](https://www.wikidata.org/wiki/Q200464)) | end_year | 1999 (wikidata), 1910 (cliopatria) | Les formes de Cliopatria finissent en 1910. |
| argentine ([Q414](https://www.wikidata.org/wiki/Q414)) | start_year | 1816 (wikidata), 1861 (cliopatria) | Les formes de Cliopatria commencent en 1861. |
| mexique ([Q96](https://www.wikidata.org/wiki/Q96)) | start_year | 1810 (wikidata), 1868 (cliopatria) | Les formes de Cliopatria commencent en 1868. |
| empire-inca ([Q28573](https://www.wikidata.org/wiki/Q28573)) | end_year | 1533 (wikidata), 1571 (cliopatria) | Les formes de Cliopatria finissent en 1571. |
| provinces-unies-de-nouvelle-grenade ([Q2249661](https://www.wikidata.org/wiki/Q2249661)) | start_year | 1811 (cambridge-latin-america), 181 (wikidata) | Wikidata donne l'an 181, une faute de frappe pour 1811 (AV-A-2-002). |
| colombie ([Q739](https://www.wikidata.org/wiki/Q739)) | start_year | 1810 (wikidata), 1866 (cliopatria) | Les formes de Cliopatria commencent en 1866. |
| venezuela ([Q717](https://www.wikidata.org/wiki/Q717)) | start_year | 1811 (wikidata), 1845 (wikidata) |  |
| cites-etats-mayas ([Q28567](https://www.wikidata.org/wiki/Q28567)) | start_year | -2000 (wikidata), -247 (cliopatria) | Les formes de Cliopatria commencent en -247. |
| nouvelle-france ([Q170604](https://www.wikidata.org/wiki/Q170604)) | start_year | 1534 (wikidata), 1609 (cliopatria) | Les formes de Cliopatria commencent en 1609. |
| empire-azteque ([Q2608489](https://www.wikidata.org/wiki/Q2608489)) | start_year | 1325 (wikidata), 1429 (cliopatria) | Les formes de Cliopatria commencent en 1429. |
| antilles-neerlandaises ([Q25227](https://www.wikidata.org/wiki/Q25227)) | start_year | 1954 (wikidata), 1815 (cliopatria) | Les formes de Cliopatria commencent en 1815. |
| louisiane ([Q658054](https://www.wikidata.org/wiki/Q658054)) | start_year | 1682 (wikidata), 1800 (cliopatria) | Les formes de Cliopatria commencent en 1800. |
| cuba ([Q241](https://www.wikidata.org/wiki/Q241)) | start_year | 1898 (wikidata), 1960 (cliopatria) | Les formes de Cliopatria commencent en 1960. |
| empire-colonial-francais ([Q179023](https://www.wikidata.org/wiki/Q179023)) | start_year | 1534 (wikidata), 1763 (cliopatria) | Les formes de Cliopatria commencent en 1763. |
| empire-colonial-francais ([Q179023](https://www.wikidata.org/wiki/Q179023)) | end_year | 1980 (wikidata), 1814 (cliopatria) | Les formes de Cliopatria finissent en 1814. |
| chimor ([Q581741](https://www.wikidata.org/wiki/Q581741)) | start_year | 850 (wikidata), 911 (cliopatria) | Les formes de Cliopatria commencent en 911. |
| haiti ([Q790](https://www.wikidata.org/wiki/Q790)) | start_year | 1804 (wikidata), 1987 (cliopatria) | Les formes de Cliopatria commencent en 1987. |
| saint-domingue ([Q861551](https://www.wikidata.org/wiki/Q861551)) | start_year | 1626 (wikidata), 1792 (cliopatria) | Les formes de Cliopatria commencent en 1792. |
| royaume-mosquito ([Q1165546](https://www.wikidata.org/wiki/Q1165546)) | start_year | 1637 (wikidata), 1853 (cliopatria) | Les formes de Cliopatria commencent en 1853. |
| royaume-mosquito ([Q1165546](https://www.wikidata.org/wiki/Q1165546)) | end_year | 1894 (wikidata), 1859 (cliopatria) | Les formes de Cliopatria finissent en 1859. |
| royaume-de-cuzco ([Q2314963](https://www.wikidata.org/wiki/Q2314963)) | start_year | 1197 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| teotihuacan ([Q172613](https://www.wikidata.org/wiki/Q172613)) | start_year | -180 (wikidata), -50 (cliopatria) | Les formes de Cliopatria commencent en -50. |
| teotihuacan ([Q172613](https://www.wikidata.org/wiki/Q172613)) | end_year | 750 (wikidata), 704 (cliopatria) | Les formes de Cliopatria finissent en 704. |
| mexico-tenochtitlan ([Q13695](https://www.wikidata.org/wiki/Q13695)) | end_year | 1521 (wikidata), 1428 (cliopatria) | Les formes de Cliopatria finissent en 1428. |
| curacao ([Q25279](https://www.wikidata.org/wiki/Q25279)) | start_year | 1954 (wikidata), 2014 (cliopatria) | Les formes de Cliopatria commencent en 2014. |
| barbade ([Q244](https://www.wikidata.org/wiki/Q244)) | start_year | 1623 (wikidata), 1967 (cliopatria) | Les formes de Cliopatria commencent en 1967. |
| sainte-lucie ([Q760](https://www.wikidata.org/wiki/Q760)) | start_year | 1967 (wikidata), 1979 (wikidata) |  |
| aruba ([Q21203](https://www.wikidata.org/wiki/Q21203)) | start_year | 1986 (wikidata), 2014 (cliopatria) | Les formes de Cliopatria commencent en 2014. |
| tiwanaku ([Q1307407](https://www.wikidata.org/wiki/Q1307407)) | start_year | 500 (silverman-isbell-south-america), 300 (wikidata) | Date archéologique arrondie (AV-A-2-001). |
| tiwanaku ([Q1307407](https://www.wikidata.org/wiki/Q1307407)) | end_year | 1000 (silverman-isbell-south-america), 1150 (wikidata) | Date archéologique arrondie (AV-A-2-001). |
| wari ([Q923516](https://www.wikidata.org/wiki/Q923516)) | end_year | 1000 (silverman-isbell-south-america), 1100 (wikidata) | Date archéologique arrondie (AV-A-2-001). |
| chachapoyas ([Q752688](https://www.wikidata.org/wiki/Q752688)) | end_year | 1470 (silverman-isbell-south-america), 1570 (wikidata) | Date archéologique arrondie (AV-A-2-001). |
| royaumes-aymaras ([Q6104778](https://www.wikidata.org/wiki/Q6104778)) | start_year | 1100 (silverman-isbell-south-america), 1200 (wikidata) | Date archéologique arrondie (AV-A-2-001). |
| royaumes-aymaras ([Q6104778](https://www.wikidata.org/wiki/Q6104778)) | end_year | 1460 (silverman-isbell-south-america), 1438 (wikidata) | Date archéologique arrondie (AV-A-2-001). |
| muiscas ([Q5782830](https://www.wikidata.org/wiki/Q5782830)) | end_year | 1538 (silverman-isbell-south-america), 1540 (wikidata) | Date archéologique arrondie (AV-A-2-001). |
| afrique-orientale-britannique ([Q876185](https://www.wikidata.org/wiki/Q876185)) | start_year | 1895 (wikidata), 1961 (cliopatria) | Les formes de Cliopatria commencent en 1961. |
| afrique-orientale-britannique ([Q876185](https://www.wikidata.org/wiki/Q876185)) | end_year | 1920 (wikidata), 1972 (cliopatria) | Les formes de Cliopatria finissent en 1972. |
| cote-de-l-or ([Q503623](https://www.wikidata.org/wiki/Q503623)) | start_year | 1821 (wikidata), 1873 (cliopatria) | Les formes de Cliopatria commencent en 1873. |
| ethiopie ([Q115](https://www.wikidata.org/wiki/Q115)) | start_year | 1995 (wikidata), 1942 (cliopatria) | Les formes de Cliopatria commencent en 1942. |
| colonie-du-cap ([Q370736](https://www.wikidata.org/wiki/Q370736)) | end_year | 1910 (wikidata), 1884 (cliopatria) | Les formes de Cliopatria finissent en 1884. |
| empire-ethiopien ([Q207521](https://www.wikidata.org/wiki/Q207521)) | end_year | 1975 (wikidata), 1935 (cliopatria) | Les formes de Cliopatria finissent en 1935. |
| royaume-ptolemaique ([Q2320005](https://www.wikidata.org/wiki/Q2320005)) | start_year | -305 (wikidata), -331 (cliopatria) | Les formes de Cliopatria commencent en -331. |
| royaume-merina ([Q1071439](https://www.wikidata.org/wiki/Q1071439)) | start_year | 1540 (wikidata), 1792 (cliopatria) | Les formes de Cliopatria commencent en 1792. |
| royaume-de-macedoine ([Q83958](https://www.wikidata.org/wiki/Q83958)) | start_year | -808 (wikidata), -675 (cliopatria) | Les formes de Cliopatria commencent en -675. |
| royaume-de-macedoine ([Q83958](https://www.wikidata.org/wiki/Q83958)) | end_year | -167 (wikidata), -292 (cliopatria) | Les formes de Cliopatria finissent en -292. |
| carthage ([Q2429397](https://www.wikidata.org/wiki/Q2429397)) | start_year | -814 (wikidata), -650 (cliopatria) | Les formes de Cliopatria commencent en -650. |
| royaume-de-koush ([Q241790](https://www.wikidata.org/wiki/Q241790)) | start_year | -2180 (wikidata), -1000 (cliopatria) | Les formes de Cliopatria commencent en -1000. |
| xxvie-dynastie-egyptienne ([Q662410](https://www.wikidata.org/wiki/Q662410)) | start_year | -664 (wikidata), -615 (cliopatria) | Les formes de Cliopatria commencent en -615. |
| moyen-empire ([Q191324](https://www.wikidata.org/wiki/Q191324)) | start_year | -2040 (wikidata), -2000 (cliopatria) | Les formes de Cliopatria commencent en -2000. |
| moyen-empire ([Q191324](https://www.wikidata.org/wiki/Q191324)) | end_year | -1782 (wikidata), -1601 (cliopatria) | Les formes de Cliopatria finissent en -1601. |
| xxie-dynastie-egyptienne ([Q748151](https://www.wikidata.org/wiki/Q748151)) | start_year | -1077 (wikidata), -1000 (cliopatria) | Les formes de Cliopatria commencent en -1000. |
| xxie-dynastie-egyptienne ([Q748151](https://www.wikidata.org/wiki/Q748151)) | end_year | -943 (wikidata), -901 (cliopatria) | Les formes de Cliopatria finissent en -901. |
| xxiie-dynastie-egyptienne ([Q737629](https://www.wikidata.org/wiki/Q737629)) | start_year | -945 (wikidata), -900 (cliopatria) | Les formes de Cliopatria commencent en -900. |
| xxiie-dynastie-egyptienne ([Q737629](https://www.wikidata.org/wiki/Q737629)) | end_year | 715 (wikidata), -701 (cliopatria) | Les formes de Cliopatria finissent en -701. |
| mauretanie ([Q309272](https://www.wikidata.org/wiki/Q309272)) | start_year | -300 (wikidata), -212 (cliopatria) | Les formes de Cliopatria commencent en -212. |
| mauretanie ([Q309272](https://www.wikidata.org/wiki/Q309272)) | end_year | 698 (wikidata), 42 (cliopatria) | Les formes de Cliopatria finissent en 42. |
| algerie-francaise ([Q218272](https://www.wikidata.org/wiki/Q218272)) | end_year | 1962 (wikidata), 1847 (cliopatria) | Les formes de Cliopatria finissent en 1847. |
| empire-du-ghana ([Q206789](https://www.wikidata.org/wiki/Q206789)) | start_year | 100 (wikidata), 793 (cliopatria) | Les formes de Cliopatria commencent en 793. |
| royaume-de-sosso ([Q13099593](https://www.wikidata.org/wiki/Q13099593)) | end_year | 1300 (wikidata), 1235 (cliopatria) | Les formes de Cliopatria finissent en 1235. |
| empire-ashanti ([Q722071](https://www.wikidata.org/wiki/Q722071)) | start_year | 1670 (wikidata), 1702 (cliopatria) | Les formes de Cliopatria commencent en 1702. |
| royaume-de-kongo ([Q796583](https://www.wikidata.org/wiki/Q796583)) | start_year | 1395 (wikidata), 1440 (cliopatria) | Les formes de Cliopatria commencent en 1440. |
| royaume-de-kongo ([Q796583](https://www.wikidata.org/wiki/Q796583)) | end_year | 1888 (wikidata), 1669 (cliopatria) | Les formes de Cliopatria finissent en 1669. |
| royaume-bambara-de-segou ([Q762084](https://www.wikidata.org/wiki/Q762084)) | end_year | 1861 (wikidata), 1821 (cliopatria) | Les formes de Cliopatria finissent en 1821. |
| liberia ([Q1014](https://www.wikidata.org/wiki/Q1014)) | start_year | 1822 (wikidata), 1848 (cliopatria) | Les formes de Cliopatria commencent en 1848. |
| royaume-d-oyo ([Q849623](https://www.wikidata.org/wiki/Q849623)) | start_year | 1400 (wikidata), 1609 (cliopatria) | Les formes de Cliopatria commencent en 1609. |
| royaume-d-oyo ([Q849623](https://www.wikidata.org/wiki/Q849623)) | end_year | 1905 (wikidata), 1835 (cliopatria) | Les formes de Cliopatria finissent en 1835. |
| makurie ([Q829356](https://www.wikidata.org/wiki/Q829356)) | start_year | 500 (wikidata), 347 (cliopatria) | Les formes de Cliopatria commencent en 347. |
| royaume-lunda ([Q1796223](https://www.wikidata.org/wiki/Q1796223)) | start_year | 1665 (wikidata), 1709 (cliopatria) | Les formes de Cliopatria commencent en 1709. |
| ancien-empire-de-l-egypte ([Q177819](https://www.wikidata.org/wiki/Q177819)) | start_year | -2707 (wikidata), -2500 (cliopatria) | Les formes de Cliopatria commencent en -2500. |
| ancien-empire-de-l-egypte ([Q177819](https://www.wikidata.org/wiki/Q177819)) | end_year | -2216 (wikidata), -2101 (cliopatria) | Les formes de Cliopatria finissent en -2101. |
| nobatie ([Q568523](https://www.wikidata.org/wiki/Q568523)) | start_year | 400 (wikidata), 347 (cliopatria) | Les formes de Cliopatria commencent en 347. |
| xve-dynastie-egyptienne ([Q728479](https://www.wikidata.org/wiki/Q728479)) | start_year | -1650 (wikidata), -1600 (cliopatria) | Les formes de Cliopatria commencent en -1600. |
| xve-dynastie-egyptienne ([Q728479](https://www.wikidata.org/wiki/Q728479)) | end_year | -1550 (wikidata), -1501 (cliopatria) | Les formes de Cliopatria finissent en -1501. |
| alodie ([Q449639](https://www.wikidata.org/wiki/Q449639)) | start_year | 600 (wikidata), 347 (cliopatria) | Les formes de Cliopatria commencent en 347. |
| phenicie ([Q41642](https://www.wikidata.org/wiki/Q41642)) | start_year | -2500 (wikidata), -1150 (cliopatria) | Les formes de Cliopatria commencent en -1150. |
| phenicie ([Q41642](https://www.wikidata.org/wiki/Q41642)) | end_year | -64 (wikidata), -501 (cliopatria) | Les formes de Cliopatria finissent en -501. |
| etablissements-francais-de-l-inde ([Q646374](https://www.wikidata.org/wiki/Q646374)) | end_year | 1954 (wikidata), 1847 (cliopatria) | Les formes de Cliopatria finissent en 1847. |
| zagwes ([Q140446](https://www.wikidata.org/wiki/Q140446)) | start_year | 900 (wikidata), 947 (cliopatria) | Les formes de Cliopatria commencent en 947. |
| cap-vert-portugais ([Q3023340](https://www.wikidata.org/wiki/Q3023340)) | start_year | 1462 (wikidata), 1507 (cliopatria) | Les formes de Cliopatria commencent en 1507. |
| cap-vert-portugais ([Q3023340](https://www.wikidata.org/wiki/Q3023340)) | end_year | 1975 (wikidata), 1581 (cliopatria) | Les formes de Cliopatria finissent en 1581. |
| eswatini ([Q1050](https://www.wikidata.org/wiki/Q1050)) | start_year | 1968 (wikidata), 1885 (cliopatria) | Les formes de Cliopatria commencent en 1885. |
| cote-de-l-or-neerlandaise ([Q770776](https://www.wikidata.org/wiki/Q770776)) | start_year | 1598 (wikidata), 1653 (cliopatria) | Les formes de Cliopatria commencent en 1653. |
| maurice ([Q1027](https://www.wikidata.org/wiki/Q1027)) | start_year | 1968 (wikidata), 1996 (cliopatria) | Les formes de Cliopatria commencent en 1996. |
| cameroun-allemand ([Q668294](https://www.wikidata.org/wiki/Q668294)) | end_year | 1919 (wikidata), 1870 (cliopatria) | Les formes de Cliopatria finissent en 1870. |
| royaume-d-aksoum ([Q139377](https://www.wikidata.org/wiki/Q139377)) | start_year | -400 (wikidata), -50 (cliopatria) | Les formes de Cliopatria commencent en -50. |
| republique-de-chine ([Q13426199](https://www.wikidata.org/wiki/Q13426199)) | end_year | 1971 (wikidata), 1949 (wikidata) |  |
| xiongnu ([Q188836](https://www.wikidata.org/wiki/Q188836)) | start_year | -300 (wikidata), -208 (cliopatria) | Les formes de Cliopatria commencent en -208. |
| xiongnu ([Q188836](https://www.wikidata.org/wiki/Q188836)) | end_year | 500 (wikidata), 153 (cliopatria) | Les formes de Cliopatria finissent en 153. |
| xianbei ([Q861054](https://www.wikidata.org/wiki/Q861054)) | start_year | -208 (wikidata), 60 (cliopatria) | Les formes de Cliopatria commencent en 60. |
| xianbei ([Q861054](https://www.wikidata.org/wiki/Q861054)) | end_year | 670 (wikidata), 237 (cliopatria) | Les formes de Cliopatria finissent en 237. |
| dynastie-yuan-du-nord ([Q8959](https://www.wikidata.org/wiki/Q8959)) | end_year | 1691 (wikidata), 1635 (cliopatria) | Les formes de Cliopatria finissent en 1635. |
| khaganat-rouran ([Q155361](https://www.wikidata.org/wiki/Q155361)) | start_year | 330 (wikidata), 402 (cliopatria) | Les formes de Cliopatria commencent en 402. |
| compagnie-anglaise-des-indes-orientales ([Q83164](https://www.wikidata.org/wiki/Q83164)) | start_year | 1600 (wikidata), 1757 (cliopatria) | Les formes de Cliopatria commencent en 1757. |
| shvetahuna ([Q26576](https://www.wikidata.org/wiki/Q26576)) | end_year | 670 (wikidata), 560 (cliopatria) | Les formes de Cliopatria finissent en 560. |
| empire-kouchan ([Q25979](https://www.wikidata.org/wiki/Q25979)) | end_year | 375 (wikidata), 346 (cliopatria) | Les formes de Cliopatria finissent en 346. |
| royaume-des-medes ([Q20437507](https://www.wikidata.org/wiki/Q20437507)) | start_year | -678 (wikidata), -615 (cliopatria) | Les formes de Cliopatria commencent en -615. |
| dynastie-liang ([Q1069868](https://www.wikidata.org/wiki/Q1069868)) | end_year | 587 (wikidata), 560 (cliopatria) | Les formes de Cliopatria finissent en 560. |
| qin ([Q34756](https://www.wikidata.org/wiki/Q34756)) | start_year | -905 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| indo-scythes ([Q240123](https://www.wikidata.org/wiki/Q240123)) | start_year | -200 (wikidata), -144 (cliopatria) | Les formes de Cliopatria commencent en -144. |
| indo-scythes ([Q240123](https://www.wikidata.org/wiki/Q240123)) | end_year | 400 (wikidata), 282 (cliopatria) | Les formes de Cliopatria finissent en 282. |
| royaume-de-wu ([Q274488](https://www.wikidata.org/wiki/Q274488)) | start_year | 198 (wikidata), 229 (wikidata), 221 (wikidata) |  |
| royaume-kidarite ([Q26996](https://www.wikidata.org/wiki/Q26996)) | start_year | 301 (wikidata), 358 (cliopatria) | Les formes de Cliopatria commencent en 358. |
| royaume-kidarite ([Q26996](https://www.wikidata.org/wiki/Q26996)) | end_year | 520 (wikidata), 477 (wikidata), 450 (cliopatria) | Les formes de Cliopatria finissent en 450. |
| pratihara ([Q5324](https://www.wikidata.org/wiki/Q5324)) | start_year | 800 (wikidata), 732 (cliopatria) | Les formes de Cliopatria commencent en 732. |
| chalukya ([Q1395011](https://www.wikidata.org/wiki/Q1395011)) | end_year | 1200 (wikidata), 753 (wikidata), 756 (cliopatria) | Les formes de Cliopatria finissent en 756. |
| royaumes-indo-grecs ([Q215643](https://www.wikidata.org/wiki/Q215643)) | start_year | -180 (wikidata), -126 (cliopatria) | Les formes de Cliopatria commencent en -126. |
| dynastie-zhou ([Q35216](https://www.wikidata.org/wiki/Q35216)) | start_year | -1046 (wikidata), -1000 (cliopatria) | Les formes de Cliopatria commencent en -1000. |
| dynastie-zhou ([Q35216](https://www.wikidata.org/wiki/Q35216)) | end_year | -256 (wikidata), -751 (cliopatria) | Les formes de Cliopatria finissent en -751. |
| royaume-ouighour-de-qocho ([Q2662180](https://www.wikidata.org/wiki/Q2662180)) | end_year | 1335 (wikidata), 1138 (cliopatria) | Les formes de Cliopatria finissent en 1138. |
| birmanie ([Q836](https://www.wikidata.org/wiki/Q836)) | start_year | 1948 (wikidata), 1820 (cliopatria) | Les formes de Cliopatria commencent en 1820. |
| empire-vakataka ([Q1501306](https://www.wikidata.org/wiki/Q1501306)) | end_year | 500 (wikidata), 554 (cliopatria) | Les formes de Cliopatria finissent en 554. |
| empire-neo-babylonien ([Q624887](https://www.wikidata.org/wiki/Q624887)) | start_year | -626 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| indochine-francaise ([Q185682](https://www.wikidata.org/wiki/Q185682)) | start_year | 1887 (wikidata), 1860 (cliopatria) | Les formes de Cliopatria commencent en 1860. |
| dynastie-konbaung ([Q1062422](https://www.wikidata.org/wiki/Q1062422)) | end_year | 1885 (wikidata), 1819 (cliopatria) | Les formes de Cliopatria finissent en 1819. |
| assyrie ([Q41137](https://www.wikidata.org/wiki/Q41137)) | start_year | -2025 (wikidata), -1800 (cliopatria) | Les formes de Cliopatria commencent en -1800. |
| assyrie ([Q41137](https://www.wikidata.org/wiki/Q41137)) | end_year | -609 (wikidata), -901 (cliopatria) | Les formes de Cliopatria finissent en -901. |
| etat-de-chu ([Q504759](https://www.wikidata.org/wiki/Q504759)) | start_year | -722 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| nanyue ([Q827040](https://www.wikidata.org/wiki/Q827040)) | start_year | -207 (wikidata), -204 (wikidata) |  |
| dynastie-des-xia-occidentaux ([Q7427](https://www.wikidata.org/wiki/Q7427)) | start_year | 1038 (wikidata), 990 (cliopatria) | Les formes de Cliopatria commencent en 990. |
| varman-de-kannauj ([Q104880990](https://www.wikidata.org/wiki/Q104880990)) | start_year | 650 (wikidata), 732 (cliopatria) | Les formes de Cliopatria commencent en 732. |
| maukhari ([Q12448145](https://www.wikidata.org/wiki/Q12448145)) | start_year | 510 (wikidata), 555 (cliopatria) | Les formes de Cliopatria commencent en 555. |
| royaume-de-vijayanagara ([Q167639](https://www.wikidata.org/wiki/Q167639)) | end_year | 1646 (wikidata), 1571 (cliopatria) | Les formes de Cliopatria finissent en 1571. |
| royaume-indo-parthe ([Q1255614](https://www.wikidata.org/wiki/Q1255614)) | end_year | 226 (wikidata), 90 (cliopatria) | Les formes de Cliopatria finissent en 90. |
| thailande ([Q869](https://www.wikidata.org/wiki/Q869)) | start_year | 1238 (wikidata), 1768 (wikidata), 1932 (cliopatria) | Les formes de Cliopatria commencent en 1932. |
| sriwijaya ([Q234197](https://www.wikidata.org/wiki/Q234197)) | end_year | 1377 (wikidata), 1293 (cliopatria) | Les formes de Cliopatria finissent en 1293. |
| empire-sikh ([Q83572](https://www.wikidata.org/wiki/Q83572)) | start_year | 1733 (wikidata), 1799 (cliopatria) | Les formes de Cliopatria commencent en 1799. |
| etats-shan ([Q4765854](https://www.wikidata.org/wiki/Q4765854)) | start_year | 1215 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| chenla ([Q1057118](https://www.wikidata.org/wiki/Q1057118)) | end_year | 706 (wikidata), 805 (cliopatria) | Les formes de Cliopatria finissent en 805. |
| royaume-de-khotan ([Q914898](https://www.wikidata.org/wiki/Q914898)) | start_year | 56 (wikidata), 888 (cliopatria) | Les formes de Cliopatria commencent en 888. |
| hittites ([Q5406](https://www.wikidata.org/wiki/Q5406)) | start_year | -1700 (wikidata), -1600 (cliopatria) | Les formes de Cliopatria commencent en -1600. |
| khanat-qoshot ([Q10921634](https://www.wikidata.org/wiki/Q10921634)) | end_year | 1724 (wikidata), 1695 (cliopatria) | Les formes de Cliopatria finissent en 1695. |
| dynastie-haryanka ([Q12459974](https://www.wikidata.org/wiki/Q12459974)) | start_year | -544 (wikidata), -500 (cliopatria) | Les formes de Cliopatria commencent en -500. |
| himyar ([Q289577](https://www.wikidata.org/wiki/Q289577)) | end_year | 525 (wikidata), 576 (cliopatria) | Les formes de Cliopatria finissent en 576. |
| dynastie-pallava ([Q466803](https://www.wikidata.org/wiki/Q466803)) | end_year | 897 (wikidata), 805 (cliopatria) | Les formes de Cliopatria finissent en 805. |
| maitraka ([Q6737189](https://www.wikidata.org/wiki/Q6737189)) | end_year | 767 (wikidata), 731 (cliopatria) | Les formes de Cliopatria finissent en 731. |
| dynastie-nguyen ([Q6500483](https://www.wikidata.org/wiki/Q6500483)) | end_year | 1945 (wikidata), 1884 (cliopatria) | Les formes de Cliopatria finissent en 1884. |
| lakhmides ([Q943191](https://www.wikidata.org/wiki/Q943191)) | end_year | 602 (wikidata), 633 (cliopatria) | Les formes de Cliopatria finissent en 633. |
| ghassanides ([Q733668](https://www.wikidata.org/wiki/Q733668)) | start_year | 220 (wikidata), 510 (cliopatria) | Les formes de Cliopatria commencent en 510. |
| dynastie-lohara ([Q1315339](https://www.wikidata.org/wiki/Q1315339)) | end_year | 1320 (wikidata), 1259 (cliopatria) | Les formes de Cliopatria finissent en 1259. |
| lydie ([Q620765](https://www.wikidata.org/wiki/Q620765)) | start_year | -1200 (wikidata), -700 (cliopatria) | Les formes de Cliopatria commencent en -700. |
| yaudheya ([Q8050331](https://www.wikidata.org/wiki/Q8050331)) | start_year | -500 (wikidata), 306 (cliopatria) | Les formes de Cliopatria commencent en 306. |
| babylonie ([Q47690](https://www.wikidata.org/wiki/Q47690)) | start_year | -1900 (wikidata), -1800 (cliopatria) | Les formes de Cliopatria commencent en -1800. |
| babylonie ([Q47690](https://www.wikidata.org/wiki/Q47690)) | end_year | -539 (wikidata), -601 (cliopatria) | Les formes de Cliopatria finissent en -601. |
| dynastie-paramara ([Q7135130](https://www.wikidata.org/wiki/Q7135130)) | end_year | 1305 (wikidata), 1235 (cliopatria) | Les formes de Cliopatria finissent en 1235. |
| elam ([Q128904](https://www.wikidata.org/wiki/Q128904)) | start_year | -2700 (wikidata), -3200 (cliopatria) | Les formes de Cliopatria commencent en -3200. |
| elam ([Q128904](https://www.wikidata.org/wiki/Q128904)) | end_year | -539 (wikidata), -601 (cliopatria) | Les formes de Cliopatria finissent en -601. |
| fou-nan ([Q867782](https://www.wikidata.org/wiki/Q867782)) | end_year | 550 (wikidata), 627 (cliopatria) | Les formes de Cliopatria finissent en 627. |
| dynastie-karkota ([Q466433](https://www.wikidata.org/wiki/Q466433)) | start_year | 625 (wikidata), 592 (cliopatria) | Les formes de Cliopatria commencent en 592. |
| dynastie-karkota ([Q466433](https://www.wikidata.org/wiki/Q466433)) | end_year | 885 (wikidata), 859 (cliopatria) | Les formes de Cliopatria finissent en 859. |
| laos ([Q819](https://www.wikidata.org/wiki/Q819)) | start_year | 1949 (wikidata), 1976 (cliopatria) | Les formes de Cliopatria commencent en 1976. |
| empire-pandya ([Q844910](https://www.wikidata.org/wiki/Q844910)) | start_year | -300 (wikidata), 592 (cliopatria) | Les formes de Cliopatria commencent en 592. |
| empire-pandya ([Q844910](https://www.wikidata.org/wiki/Q844910)) | end_year | 1650 (wikidata), 1325 (cliopatria) | Les formes de Cliopatria finissent en 1325. |
| mineens ([Q1177379](https://www.wikidata.org/wiki/Q1177379)) | start_year | -1000 (wikidata), -383 (cliopatria) | Les formes de Cliopatria commencent en -383. |
| mineens ([Q1177379](https://www.wikidata.org/wiki/Q1177379)) | end_year | -1000 (wikidata), -26 (cliopatria) | Les formes de Cliopatria finissent en -26. |
| royaume-d-ava ([Q2500952](https://www.wikidata.org/wiki/Q2500952)) | end_year | 1555 (wikidata), 1528 (cliopatria) | Les formes de Cliopatria finissent en 1528. |
| etat-yue ([Q1137403](https://www.wikidata.org/wiki/Q1137403)) | start_year | -1100 (wikidata), -500 (cliopatria) | Les formes de Cliopatria commencent en -500. |
| etat-yue ([Q1137403](https://www.wikidata.org/wiki/Q1137403)) | end_year | -222 (wikidata), -334 (cliopatria) | Les formes de Cliopatria finissent en -334. |
| etat-wu ([Q912068](https://www.wikidata.org/wiki/Q912068)) | start_year | -900 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| dynastie-le ([Q10800789](https://www.wikidata.org/wiki/Q10800789)) | end_year | 1788 (wikidata), 1571 (cliopatria) | Les formes de Cliopatria finissent en 1571. |
| mitanni ([Q178665](https://www.wikidata.org/wiki/Q178665)) | start_year | -1650 (wikidata), -1500 (cliopatria) | Les formes de Cliopatria commencent en -1500. |
| utpala ([Q1617123](https://www.wikidata.org/wiki/Q1617123)) | start_year | 855 (wikidata), 960 (cliopatria) | Les formes de Cliopatria commencent en 960. |
| dynastie-shang ([Q128938](https://www.wikidata.org/wiki/Q128938)) | end_year | -1046 (wikidata), -1001 (cliopatria) | Les formes de Cliopatria finissent en -1001. |
| etat-jin ([Q912043](https://www.wikidata.org/wiki/Q912043)) | start_year | -1100 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| etat-jin ([Q912043](https://www.wikidata.org/wiki/Q912043)) | end_year | -376 (wikidata), -405 (cliopatria) | Les formes de Cliopatria finissent en -405. |
| atropatene ([Q260437](https://www.wikidata.org/wiki/Q260437)) | end_year | 226 (wikidata), -165 (cliopatria) | Les formes de Cliopatria finissent en -165. |
| ai-viet ([Q430309](https://www.wikidata.org/wiki/Q430309)) | start_year | 1054 (wikidata), 1428 (wikidata), 970 (cliopatria) | Les formes de Cliopatria commencent en 970. |
| royaume-d-ourartou ([Q185068](https://www.wikidata.org/wiki/Q185068)) | start_year | -860 (wikidata), -800 (cliopatria) | Les formes de Cliopatria commencent en -800. |
| royaume-d-ourartou ([Q185068](https://www.wikidata.org/wiki/Q185068)) | end_year | -590 (wikidata), -551 (cliopatria) | Les formes de Cliopatria finissent en -551. |
| periode-silla ([Q715257](https://www.wikidata.org/wiki/Q715257)) | end_year | 892 (wikidata), 935 (cliopatria) | Les formes de Cliopatria finissent en 935. |
| royaume-gorkha ([Q3332217](https://www.wikidata.org/wiki/Q3332217)) | start_year | 1559 (wikidata), 1588 (cliopatria) | Les formes de Cliopatria commencent en 1588. |
| kalabhra ([Q2572901](https://www.wikidata.org/wiki/Q2572901)) | start_year | 250 (wikidata), 353 (cliopatria) | Les formes de Cliopatria commencent en 353. |
| royaume-de-lavo ([Q1332305](https://www.wikidata.org/wiki/Q1332305)) | start_year | 700 (wikidata), 638 (cliopatria) | Les formes de Cliopatria commencent en 638. |
| jin-anterieur ([Q6201794](https://www.wikidata.org/wiki/Q6201794)) | start_year | 896 (wikidata), 922 (cliopatria) | Les formes de Cliopatria commencent en 922. |
| etat-qi ([Q837855](https://www.wikidata.org/wiki/Q837855)) | start_year | -1045 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| etat-yan ([Q1055713](https://www.wikidata.org/wiki/Q1055713)) | start_year | -1050 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| royaume-de-kalinga ([Q1150706](https://www.wikidata.org/wiki/Q1150706)) | end_year | -261 (wikidata), -189 (cliopatria) | Les formes de Cliopatria finissent en -189. |
| langkasuka ([Q2320075](https://www.wikidata.org/wiki/Q2320075)) | start_year | 100 (wikidata), 1294 (cliopatria) | Les formes de Cliopatria commencent en 1294. |
| langkasuka ([Q2320075](https://www.wikidata.org/wiki/Q2320075)) | end_year | 1500 (wikidata), 1351 (cliopatria) | Les formes de Cliopatria finissent en 1351. |
| royaume-de-champa ([Q216786](https://www.wikidata.org/wiki/Q216786)) | end_year | 1832 (wikidata), 1652 (cliopatria) | Les formes de Cliopatria finissent en 1652. |
| pyu ([Q1627675](https://www.wikidata.org/wiki/Q1627675)) | start_year | -200 (wikidata), 84 (cliopatria) | Les formes de Cliopatria commencent en 84. |
| royaume-de-cappadoce ([Q29654286](https://www.wikidata.org/wiki/Q29654286)) | start_year | -320 (wikidata), -239 (cliopatria) | Les formes de Cliopatria commencent en -239. |
| jin-coreen ([Q1155101](https://www.wikidata.org/wiki/Q1155101)) | start_year | -300 (wikidata), -197 (cliopatria) | Les formes de Cliopatria commencent en -197. |
| seigneurs-nguyen ([Q2301908](https://www.wikidata.org/wiki/Q2301908)) | end_year | 1802 (wikidata), 1775 (cliopatria) | Les formes de Cliopatria finissent en 1775. |
| dynastie-xia ([Q169705](https://www.wikidata.org/wiki/Q169705)) | start_year | -2205 (wikidata), -2100 (cliopatria) | Les formes de Cliopatria commencent en -2100. |
| dynastie-xia ([Q169705](https://www.wikidata.org/wiki/Q169705)) | end_year | -1600 (wikidata), -1501 (cliopatria) | Les formes de Cliopatria finissent en -1501. |
| hoysala ([Q466581](https://www.wikidata.org/wiki/Q466581)) | start_year | 1026 (wikidata), 1111 (cliopatria) | Les formes de Cliopatria commencent en 1111. |
| royaume-de-mysore ([Q266923](https://www.wikidata.org/wiki/Q266923)) | start_year | 1399 (wikidata), 1572 (cliopatria) | Les formes de Cliopatria commencent en 1572. |
| royaume-de-mysore ([Q266923](https://www.wikidata.org/wiki/Q266923)) | end_year | 1950 (wikidata), 1799 (cliopatria) | Les formes de Cliopatria finissent en 1799. |
| royaume-de-gauda ([Q17076645](https://www.wikidata.org/wiki/Q17076645)) | start_year | 400 (wikidata), 602 (cliopatria) | Les formes de Cliopatria commencent en 602. |
| gojoseon ([Q28405](https://www.wikidata.org/wiki/Q28405)) | start_year | -2333 (wikidata), -197 (cliopatria) | Les formes de Cliopatria commencent en -197. |
| chandela ([Q2039087](https://www.wikidata.org/wiki/Q2039087)) | start_year | 831 (wikidata), 960 (cliopatria) | Les formes de Cliopatria commencent en 960. |
| silla ([Q28456](https://www.wikidata.org/wiki/Q28456)) | start_year | -57 (wikidata), 378 (cliopatria) | Les formes de Cliopatria commencent en 378. |
| silla ([Q28456](https://www.wikidata.org/wiki/Q28456)) | end_year | 892 (wikidata), 681 (cliopatria) | Les formes de Cliopatria finissent en 681. |
| taiwan ([Q865](https://www.wikidata.org/wiki/Q865)) | start_year | 1912 (wikidata), 1950 (cliopatria) | Les formes de Cliopatria commencent en 1950. |
| royaume-de-polonnaruva ([Q3167772](https://www.wikidata.org/wiki/Q3167772)) | start_year | 1017 (wikidata), 1072 (cliopatria) | Les formes de Cliopatria commencent en 1072. |
| bhoutan ([Q917](https://www.wikidata.org/wiki/Q917)) | start_year | 1949 (wikidata), 1636 (cliopatria) | Les formes de Cliopatria commencent en 1636. |
| royaume-de-chiangmai ([Q4202331](https://www.wikidata.org/wiki/Q4202331)) | start_year | 1802 (wikidata), 1775 (cliopatria) | Les formes de Cliopatria commencent en 1775. |
| royaume-de-saba ([Q216068](https://www.wikidata.org/wiki/Q216068)) | start_year | -1000 (wikidata), -800 (cliopatria) | Les formes de Cliopatria commencent en -800. |
| royaume-de-tarumanagara ([Q2247225](https://www.wikidata.org/wiki/Q2247225)) | start_year | 450 (wikidata), 367 (cliopatria) | Les formes de Cliopatria commencent en 367. |
| royaume-de-kotte ([Q1589163](https://www.wikidata.org/wiki/Q1589163)) | end_year | 1597 (wikidata), 1506 (cliopatria) | Les formes de Cliopatria finissent en 1506. |
| sumer ([Q35355](https://www.wikidata.org/wiki/Q35355)) | start_year | -5500 (wikidata), -3000 (cliopatria) | Les formes de Cliopatria commencent en -3000. |
| sumer ([Q35355](https://www.wikidata.org/wiki/Q35355)) | end_year | -1900 (wikidata), -1761 (cliopatria) | Les formes de Cliopatria finissent en -1761. |
| etat-jiaodong ([Q17034723](https://www.wikidata.org/wiki/Q17034723)) | end_year | 8 (wikidata), -204 (cliopatria) | Les formes de Cliopatria finissent en -204. |
| osroene ([Q237234](https://www.wikidata.org/wiki/Q237234)) | start_year | -132 (wikidata), -63 (cliopatria) | Les formes de Cliopatria commencent en -63. |
| baekje ([Q28428](https://www.wikidata.org/wiki/Q28428)) | start_year | -18 (wikidata), 347 (cliopatria) | Les formes de Cliopatria commencent en 347. |
| mahan ([Q704278](https://www.wikidata.org/wiki/Q704278)) | start_year | 100 (wikidata), -91 (cliopatria) | Les formes de Cliopatria commencent en -91. |
| mahan ([Q704278](https://www.wikidata.org/wiki/Q704278)) | end_year | 300 (wikidata), 346 (cliopatria) | Les formes de Cliopatria finissent en 346. |
| etat-dai ([Q10884385](https://www.wikidata.org/wiki/Q10884385)) | end_year | -114 (wikidata), -204 (cliopatria) | Les formes de Cliopatria finissent en -204. |
| colchide ([Q183150](https://www.wikidata.org/wiki/Q183150)) | start_year | -1700 (wikidata), -301 (cliopatria) | Les formes de Cliopatria commencent en -301. |
| colchide ([Q183150](https://www.wikidata.org/wiki/Q183150)) | end_year | -164 (wikidata), -231 (cliopatria) | Les formes de Cliopatria finissent en -231. |
| etat-de-lu ([Q736936](https://www.wikidata.org/wiki/Q736936)) | start_year | -1100 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| etat-song ([Q1065073](https://www.wikidata.org/wiki/Q1065073)) | start_year | -1100 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| tabal ([Q727710](https://www.wikidata.org/wiki/Q727710)) | start_year | -1000 (wikidata), -900 (cliopatria) | Les formes de Cliopatria commencent en -900. |
| tabal ([Q727710](https://www.wikidata.org/wiki/Q727710)) | end_year | -800 (wikidata), -701 (cliopatria) | Les formes de Cliopatria finissent en -701. |
| okcho ([Q713393](https://www.wikidata.org/wiki/Q713393)) | start_year | -300 (wikidata), -36 (cliopatria) | Les formes de Cliopatria commencent en -36. |
| okcho ([Q713393](https://www.wikidata.org/wiki/Q713393)) | end_year | 300 (wikidata), 153 (cliopatria) | Les formes de Cliopatria finissent en 153. |
| tongye ([Q713397](https://www.wikidata.org/wiki/Q713397)) | start_year | -300 (wikidata), -91 (cliopatria) | Les formes de Cliopatria commencent en -91. |
| tongye ([Q713397](https://www.wikidata.org/wiki/Q713397)) | end_year | 500 (wikidata), 391 (cliopatria) | Les formes de Cliopatria finissent en 391. |
| etats-neo-hittites ([Q770281](https://www.wikidata.org/wiki/Q770281)) | start_year | -1200 (wikidata), -1150 (cliopatria) | Les formes de Cliopatria commencent en -1150. |
| etats-neo-hittites ([Q770281](https://www.wikidata.org/wiki/Q770281)) | end_year | -700 (wikidata), -801 (cliopatria) | Les formes de Cliopatria finissent en -801. |
| monarchie-unifiee-d-israel-et-juda ([Q3185305](https://www.wikidata.org/wiki/Q3185305)) | start_year | -1050 (wikidata), -1000 (cliopatria) | Les formes de Cliopatria commencent en -1000. |
| monarchie-unifiee-d-israel-et-juda ([Q3185305](https://www.wikidata.org/wiki/Q3185305)) | end_year | -930 (wikidata), -901 (cliopatria) | Les formes de Cliopatria finissent en -901. |
| ceylan-britannique ([Q918153](https://www.wikidata.org/wiki/Q918153)) | end_year | 1948 (wikidata), 1814 (cliopatria) | Les formes de Cliopatria finissent en 1814. |
| chera ([Q877155](https://www.wikidata.org/wiki/Q877155)) | start_year | 800 (wikidata), -291 (cliopatria) | Les formes de Cliopatria commencent en -291. |
| chera ([Q877155](https://www.wikidata.org/wiki/Q877155)) | end_year | 1102 (wikidata), 305 (cliopatria) | Les formes de Cliopatria finissent en 305. |
| royaume-de-jaffna ([Q1311219](https://www.wikidata.org/wiki/Q1311219)) | start_year | 1215 (wikidata), 1314 (cliopatria) | Les formes de Cliopatria commencent en 1314. |
| royaume-de-jaffna ([Q1311219](https://www.wikidata.org/wiki/Q1311219)) | end_year | 1624 (wikidata), 1594 (cliopatria) | Les formes de Cliopatria finissent en 1594. |
| royaume-de-sophene ([Q2626105](https://www.wikidata.org/wiki/Q2626105)) | start_year | -201 (wikidata), -256 (cliopatria) | Les formes de Cliopatria commencent en -256. |
| etat-chen ([Q1069690](https://www.wikidata.org/wiki/Q1069690)) | start_year | -900 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| royaume-de-janggala ([Q13093931](https://www.wikidata.org/wiki/Q13093931)) | start_year | 1100 (wikidata), 1046 (cliopatria) | Les formes de Cliopatria commencent en 1046. |
| royaume-de-janggala ([Q13093931](https://www.wikidata.org/wiki/Q13093931)) | end_year | 1200 (wikidata), 1138 (cliopatria) | Les formes de Cliopatria finissent en 1138. |
| timor-oriental ([Q574](https://www.wikidata.org/wiki/Q574)) | start_year | 1975 (wikidata), 2006 (cliopatria) | Les formes de Cliopatria commencent en 2006. |
| premiere-dynastie-du-pays-de-la-mer ([Q7440601](https://www.wikidata.org/wiki/Q7440601)) | start_year | -1732 (wikidata), -1700 (cliopatria) | Les formes de Cliopatria commencent en -1700. |
| royaume-maratha-de-tanjore ([Q3530610](https://www.wikidata.org/wiki/Q3530610)) | end_year | 1855 (wikidata), 1799 (cliopatria) | Les formes de Cliopatria finissent en 1799. |
| royaume-d-israel ([Q230407](https://www.wikidata.org/wiki/Q230407)) | start_year | -930 (wikidata), -900 (cliopatria) | Les formes de Cliopatria commencent en -900. |
| byeonhan ([Q1378584](https://www.wikidata.org/wiki/Q1378584)) | start_year | -200 (wikidata), -91 (cliopatria) | Les formes de Cliopatria commencent en -91. |
| byeonhan ([Q1378584](https://www.wikidata.org/wiki/Q1378584)) | end_year | 400 (wikidata), 42 (cliopatria) | Les formes de Cliopatria finissent en 42. |
| philistie ([Q7185566](https://www.wikidata.org/wiki/Q7185566)) | end_year | -604 (wikidata), -701 (cliopatria) | Les formes de Cliopatria finissent en -701. |
| etat-zheng ([Q197598](https://www.wikidata.org/wiki/Q197598)) | start_year | -806 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| sultanat-de-bima ([Q2817348](https://www.wikidata.org/wiki/Q2817348)) | end_year | 1958 (wikidata), 1889 (cliopatria) | Les formes de Cliopatria finissent en 1889. |
| royaume-de-commagene ([Q332137](https://www.wikidata.org/wiki/Q332137)) | start_year | -163 (wikidata), -63 (cliopatria) | Les formes de Cliopatria commencent en -63. |
| wey ([Q1147897](https://www.wikidata.org/wiki/Q1147897)) | start_year | -1040 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| wey ([Q1147897](https://www.wikidata.org/wiki/Q1147897)) | end_year | -209 (wikidata), -248 (cliopatria) | Les formes de Cliopatria finissent en -248. |
| etat-zou ([Q227007](https://www.wikidata.org/wiki/Q227007)) | start_year | -700 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| royaume-de-kutai ([Q1794655](https://www.wikidata.org/wiki/Q1794655)) | start_year | 400 (wikidata), 1648 (cliopatria) | Les formes de Cliopatria commencent en 1648. |
| sultanat-de-sambas ([Q3109927](https://www.wikidata.org/wiki/Q3109927)) | end_year | 1956 (wikidata), 1821 (cliopatria) | Les formes de Cliopatria finissent en 1821. |
| royaume-d-anga ([Q1155818](https://www.wikidata.org/wiki/Q1155818)) | start_year | -1100 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| royaume-matsya ([Q2665398](https://www.wikidata.org/wiki/Q2665398)) | start_year | -700 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| royaume-matsya ([Q2665398](https://www.wikidata.org/wiki/Q2665398)) | end_year | -300 (wikidata), -405 (cliopatria) | Les formes de Cliopatria finissent en -405. |
| surasena ([Q1330149](https://www.wikidata.org/wiki/Q1330149)) | start_year | -700 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| surasena ([Q1330149](https://www.wikidata.org/wiki/Q1330149)) | end_year | -300 (wikidata), -405 (cliopatria) | Les formes de Cliopatria finissent en -405. |
| royaume-kourou ([Q1068408](https://www.wikidata.org/wiki/Q1068408)) | start_year | -1200 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| royaume-kourou ([Q1068408](https://www.wikidata.org/wiki/Q1068408)) | end_year | -900 (wikidata), -405 (cliopatria) | Les formes de Cliopatria finissent en -405. |
| royaume-de-kashi ([Q12660335](https://www.wikidata.org/wiki/Q12660335)) | start_year | -1000 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| royaume-de-kashi ([Q12660335](https://www.wikidata.org/wiki/Q12660335)) | end_year | -600 (wikidata), -451 (cliopatria) | Les formes de Cliopatria finissent en -451. |
| royaume-de-dambadeniya ([Q3136869](https://www.wikidata.org/wiki/Q3136869)) | end_year | 1345 (wikidata), 1293 (cliopatria) | Les formes de Cliopatria finissent en 1293. |
| kambojas ([Q2586782](https://www.wikidata.org/wiki/Q2586782)) | start_year | -300 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| gandhara ([Q213651](https://www.wikidata.org/wiki/Q213651)) | start_year | -750 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| gandhara ([Q213651](https://www.wikidata.org/wiki/Q213651)) | end_year | 535 (wikidata), -501 (cliopatria) | Les formes de Cliopatria finissent en -501. |
| tondo ([Q1642472](https://www.wikidata.org/wiki/Q1642472)) | start_year | 900 (wikidata), 1375 (cliopatria) | Les formes de Cliopatria commencent en 1375. |
| royaume-de-juda ([Q48685](https://www.wikidata.org/wiki/Q48685)) | start_year | -930 (wikidata), -900 (cliopatria) | Les formes de Cliopatria commencent en -900. |
| royaume-de-juda ([Q48685](https://www.wikidata.org/wiki/Q48685)) | end_year | -586 (wikidata), -701 (cliopatria) | Les formes de Cliopatria finissent en -701. |
| sultanat-de-pontianak ([Q3048747](https://www.wikidata.org/wiki/Q3048747)) | end_year | 1950 (wikidata), 1827 (cliopatria) | Les formes de Cliopatria finissent en 1827. |
| etat-cao ([Q284964](https://www.wikidata.org/wiki/Q284964)) | start_year | -1046 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| cai ([Q1025803](https://www.wikidata.org/wiki/Q1025803)) | start_year | -1045 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| royaume-de-surakarta ([Q2122499](https://www.wikidata.org/wiki/Q2122499)) | end_year | 1946 (wikidata), 1829 (cliopatria) | Les formes de Cliopatria finissent en 1829. |
| tamna ([Q28057](https://www.wikidata.org/wiki/Q28057)) | start_year | -2337 (wikidata), 263 (cliopatria) | Les formes de Cliopatria commencent en 263. |
| tamna ([Q28057](https://www.wikidata.org/wiki/Q28057)) | end_year | 1404 (wikidata), 1278 (cliopatria) | Les formes de Cliopatria finissent en 1278. |
| qataban ([Q748595](https://www.wikidata.org/wiki/Q748595)) | start_year | -800 (wikidata), -350 (cliopatria) | Les formes de Cliopatria commencent en -350. |
| qataban ([Q748595](https://www.wikidata.org/wiki/Q748595)) | end_year | 150 (wikidata), 183 (cliopatria) | Les formes de Cliopatria finissent en 183. |
| chypre ([Q229](https://www.wikidata.org/wiki/Q229)) | start_year | 1960 (wikidata), 692 (cliopatria) | Les formes de Cliopatria commencent en 692. |
| rajahnat-de-cebu ([Q4401071](https://www.wikidata.org/wiki/Q4401071)) | start_year | 1450 (wikidata), 1497 (cliopatria) | Les formes de Cliopatria commencent en 1497. |
| malla ([Q1376303](https://www.wikidata.org/wiki/Q1376303)) | end_year | -300 (wikidata), -451 (cliopatria) | Les formes de Cliopatria finissent en -451. |
| assaka ([Q1194906](https://www.wikidata.org/wiki/Q1194906)) | start_year | -700 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| assaka ([Q1194906](https://www.wikidata.org/wiki/Q1194906)) | end_year | -425 (wikidata), -351 (cliopatria) | Les formes de Cliopatria finissent en -351. |
| royaume-d-avanti ([Q4827705](https://www.wikidata.org/wiki/Q4827705)) | start_year | -700 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| royaume-d-avanti ([Q4827705](https://www.wikidata.org/wiki/Q4827705)) | end_year | -300 (wikidata), -405 (cliopatria) | Les formes de Cliopatria finissent en -405. |
| vajji ([Q605199](https://www.wikidata.org/wiki/Q605199)) | start_year | -700 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| vajji ([Q605199](https://www.wikidata.org/wiki/Q605199)) | end_year | -400 (wikidata), -481 (cliopatria) | Les formes de Cliopatria finissent en -481. |
| royaume-de-magadha ([Q234009](https://www.wikidata.org/wiki/Q234009)) | start_year | -1200 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| royaume-de-magadha ([Q234009](https://www.wikidata.org/wiki/Q234009)) | end_year | -345 (wikidata), -501 (cliopatria) | Les formes de Cliopatria finissent en -501. |
| kosala ([Q756854](https://www.wikidata.org/wiki/Q756854)) | start_year | -700 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| kosala ([Q756854](https://www.wikidata.org/wiki/Q756854)) | end_year | -500 (wikidata), -451 (cliopatria) | Les formes de Cliopatria finissent en -451. |
| panchala ([Q558603](https://www.wikidata.org/wiki/Q558603)) | start_year | -900 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| etat-de-xu ([Q2650109](https://www.wikidata.org/wiki/Q2650109)) | end_year | -512 (wikidata), -285 (cliopatria) | Les formes de Cliopatria finissent en -285. |
| teng ([Q1356151](https://www.wikidata.org/wiki/Q1356151)) | start_year | -1046 (wikidata), -750 (cliopatria) | Les formes de Cliopatria commencent en -750. |
| teng ([Q1356151](https://www.wikidata.org/wiki/Q1356151)) | end_year | -414 (wikidata), -451 (cliopatria) | Les formes de Cliopatria finissent en -451. |
| royaume-de-ryukyu ([Q28025](https://www.wikidata.org/wiki/Q28025)) | end_year | 1879 (wikidata), 1599 (cliopatria) | Les formes de Cliopatria finissent en 1599. |
| vatsa ([Q1331184](https://www.wikidata.org/wiki/Q1331184)) | start_year | -700 (wikidata), -600 (cliopatria) | Les formes de Cliopatria commencent en -600. |
| vatsa ([Q1331184](https://www.wikidata.org/wiki/Q1331184)) | end_year | -300 (wikidata), -451 (cliopatria) | Les formes de Cliopatria finissent en -451. |
| principaute-de-mempawah ([Q19746028](https://www.wikidata.org/wiki/Q19746028)) | start_year | 1740 (wikidata), 1619 (cliopatria) | Les formes de Cliopatria commencent en 1619. |
| principaute-de-mempawah ([Q19746028](https://www.wikidata.org/wiki/Q19746028)) | end_year | 1945 (wikidata), 1827 (cliopatria) | Les formes de Cliopatria finissent en 1827. |
| inde-danoise ([Q912382](https://www.wikidata.org/wiki/Q912382)) | start_year | 1620 (wikidata), 1757 (cliopatria) | Les formes de Cliopatria commencent en 1757. |
| dynastie-shunten ([Q6151113](https://www.wikidata.org/wiki/Q6151113)) | end_year | 1259 (wikidata), 1313 (cliopatria) | Les formes de Cliopatria finissent en 1313. |
| katmandou ([Q3037](https://www.wikidata.org/wiki/Q3037)) | start_year | 723 (wikidata), 1202 (cliopatria) | Les formes de Cliopatria commencent en 1202. |
| nanzan ([Q55522](https://www.wikidata.org/wiki/Q55522)) | end_year | 1429 (wikidata), 1401 (cliopatria) | Les formes de Cliopatria finissent en 1401. |

## Formes prolongées après la date de fin

Formes de Cliopatria qui dépassent la date de fin retenue (AV-3-009) : gardées pour ne pas laisser de trou, mais atténuées sur la carte avec une mention au survol (sauf phases tardives de `data/curated/late-phases.csv`). Un écart de plus de 25 ans figure aussi dans les dates disputées.

| Dynastie | Fin retenue | Fin des formes | Formes signalées |
| --- | --- | --- | --- |
| abbassides | 1258 | 1259 | 1 |
| afrique-orientale-britannique | 1920 | 1972 | 4 |
| aghlabides | 909 | 910 | 1 |
| alba | 1286 | 1293 | 1 |
| albanie-du-caucase | 461 | 509 | 2 |
| alides-du-tabaristan | 928 | 935 | 1 |
| almoravides | 1147 | 1151 | 1 |
| alodie | 1504 | 1506 | 1 |
| ancien-empire-de-l-egypte | -2216 | -2101 | 2 |
| ancienne-grande-bulgarie | 668 | 681 | 2 |
| antilles-neerlandaises | 2010 | 2013 | 1 |
| aq-qoyunlu | 1508 | 1511 | 1 |
| assaka | -425 | -351 | 1 |
| aydinides | 1426 | 1428 | 1 |
| bahrein-et-dependances | 1971 | 1972 | 2 |
| banat-de-bosnie | 1377 | 1384 | 1 |
| berghouata | 1058 | 1065 | 1 |
| brandebourg-prusse | 1701 | 1720 | 1 |
| brycheiniog | 1045 | 1084 | 3 |
| califat-de-cordoue | 1031 | 1033 | 1 |
| califat-de-sokoto | 1903 | 1904 | 1 |
| cambodge-post-angkorien | 1863 | 1865 | 1 |
| carthage | -146 | -145 | 1 |
| chandela | 1311 | 1313 | 1 |
| changshan | -205 | -204 | 1 |
| chenla | 706 | 805 | 6 |
| chevaliers-porte-glaive | 1237 | 1240 | 1 |
| chimor | 1470 | 1481 | 2 |
| chu | 951 | 959 | 1 |
| cites-etats-mayas | 1521 | 1546 | 4 |
| colonie-neerlandaise-du-cap | 1795 | 1805 | 1 |
| commonwealth-d-angleterre | 1660 | 1661 | 1 |
| comte-d-edesse | 1150 | 1151 | 1 |
| comte-d-empuries | 1402 | 1414 | 1 |
| comte-d-urgell | 1413 | 1414 | 1 |
| comte-de-barcelone | 1164 | 1168 | 1 |
| comte-de-pallars | 1011 | 1014 | 1 |
| comte-de-portugal | 1143 | 1146 | 1 |
| comte-de-tripoli | 1289 | 1293 | 1 |
| confederation-de-gaya | 562 | 566 | 1 |
| confederation-du-rhin | 1813 | 1814 | 1 |
| confederation-germanique | 1866 | 1867 | 1 |
| confederation-sikh | 1799 | 1806 | 2 |
| congo-belge | 1960 | 1962 | 1 |
| cote-de-l-or | 1957 | 1960 | 1 |
| cote-de-l-or-danoise | 1850 | 1852 | 1 |
| dal-riata | 843 | 899 | 1 |
| danichmendides | 1178 | 1187 | 1 |
| dauphine-de-viennois | 1349 | 1351 | 1 |
| despotat-d-arta | 1416 | 1421 | 1 |
| despotat-d-epire | 1479 | 1481 | 1 |
| deuxieme-republique-federale-mexicaine | 1863 | 1864 | 1 |
| dictature-des-colonels | 1974 | 1975 | 1 |
| djalayirides | 1432 | 1439 | 1 |
| domaine-gallo-romain | 486 | 489 | 1 |
| domnonee | 927 | 946 | 1 |
| duche-d-apulie-et-de-calabre | 1130 | 1138 | 1 |
| duche-de-benevent | 1081 | 1084 | 1 |
| duche-de-bourgogne | 1477 | 1481 | 1 |
| duche-de-lorraine | 1766 | 1768 | 1 |
| duche-de-mecklembourg-strelitz | 1815 | 1870 | 7 |
| duche-de-naples | 1137 | 1138 | 1 |
| dynastie-chen | 589 | 591 | 1 |
| dynastie-des-ming-du-sud | 1661 | 1682 | 3 |
| dynastie-ganga-orientale | 1434 | 1439 | 1 |
| dynastie-han | 220 | 237 | 2 |
| dynastie-haryanka | -413 | -405 | 1 |
| dynastie-jin | 420 | 425 | 1 |
| dynastie-jin-1126 | 1234 | 1235 | 1 |
| dynastie-kadamba | 525 | 545 | 1 |
| dynastie-ngo | 965 | 969 | 1 |
| dynastie-qi-du-sud | 502 | 509 | 1 |
| dynastie-qin | -206 | -204 | 1 |
| dynastie-shang | -1046 | -1001 | 1 |
| dynastie-shunga | -75 | -67 | 1 |
| dynastie-shunten | 1259 | 1313 | 1 |
| dynastie-sui | 618 | 627 | 3 |
| dynastie-tang | 907 | 910 | 1 |
| dynastie-taungu | 1752 | 1756 | 1 |
| dynastie-wei-de-l-est | 550 | 554 | 1 |
| dynastie-wei-de-l-ouest | 557 | 560 | 1 |
| dynastie-xia | -1600 | -1501 | 1 |
| dynastie-xin | 23 | 29 | 1 |
| dynastie-yuan | 1368 | 1374 | 1 |
| dynastie-zhou-du-nord | 581 | 586 | 1 |
| electorat-de-hesse | 1866 | 1867 | 1 |
| emirat-de-cordoue | 929 | 935 | 1 |
| emirat-de-diriyah | 1818 | 1819 | 1 |
| emirat-de-nekor | 1019 | 1027 | 1 |
| emirat-de-sicile | 1091 | 1093 | 1 |
| emirat-du-nejd | 1891 | 1904 | 2 |
| emirat-islamique-d-afghanistan | 2001 | 2005 | 1 |
| empire-achemenide | -330 | -327 | 1 |
| empire-allemand | 1918 | 1919 | 1 |
| empire-anglo-scandinave | 1035 | 1039 | 1 |
| empire-britannique | 1997 | 1999 | 3 |
| empire-de-nicee | 1261 | 1278 | 2 |
| empire-de-samo | 658 | 660 | 1 |
| empire-de-thessalonique | 1246 | 1249 | 1 |
| empire-de-trebizonde | 1461 | 1462 | 1 |
| empire-du-ghana | 1200 | 1201 | 1 |
| empire-du-ouaddai | 1909 | 1910 | 1 |
| empire-du-tibet | 842 | 849 | 1 |
| empire-durrani | 1826 | 1845 | 3 |
| empire-gupta | 550 | 554 | 1 |
| empire-inca | 1533 | 1571 | 2 |
| empire-khmer | 1431 | 1439 | 1 |
| empire-latin-de-constantinople | 1261 | 1278 | 2 |
| empire-marathe | 1818 | 1819 | 1 |
| empire-maurya | -185 | -171 | 1 |
| empire-nanda | -321 | -319 | 1 |
| empire-neo-assyrien | -609 | -601 | 1 |
| empire-neo-babylonien | -539 | -531 | 1 |
| empire-parthe | 224 | 237 | 1 |
| empire-serbe | 1371 | 1374 | 1 |
| empire-vakataka | 500 | 554 | 2 |
| estado-novo | 1974 | 1975 | 1 |
| etat-cao | -487 | -481 | 1 |
| etat-de-lu | -249 | -248 | 1 |
| etat-de-xu | -512 | -285 | 4 |
| etat-libre-islandais | 1262 | 1271 | 1 |
| etat-qi | -221 | -219 | 1 |
| etat-song | -286 | -285 | 1 |
| etat-yan-911 | 914 | 921 | 1 |
| etat-zheng | -375 | -367 | 1 |
| etats-de-la-treve | 1971 | 1972 | 1 |
| federation-arabe | 1958 | 1959 | 1 |
| fou-nan | 550 | 627 | 3 |
| france-antarctique | 1567 | 1571 | 1 |
| france-libre | 1943 | 1944 | 1 |
| francie-mediane | 855 | 969 | 9 |
| francie-occidentale | 987 | 989 | 2 |
| gahadavala | 1197 | 1201 | 1 |
| germiyanides | 1429 | 1439 | 1 |
| ghaznevides | 1187 | 1209 | 2 |
| gojoseon | -108 | -92 | 1 |
| gokturks | 657 | 660 | 1 |
| goryeo | 1392 | 1394 | 1 |
| gouvernement-provisoire-du-primorie | 1922 | 1923 | 1 |
| grand-duche-de-berg | 1813 | 1827 | 3 |
| grande-colombie | 1831 | 1833 | 1 |
| grande-moravie | 907 | 910 | 1 |
| guyana | 1970 | 1972 | 1 |
| hamdanides | 1004 | 1009 | 1 |
| han-du-sud | 971 | 979 | 1 |
| han-posterieurs | 951 | 959 | 1 |
| hariphunchai | 1292 | 1293 | 1 |
| hetmanat | 1918 | 1919 | 1 |
| himyar | 525 | 576 | 2 |
| hokuzan | 1416 | 1421 | 1 |
| horde-nogai | 1634 | 1737 | 9 |
| hoysala | 1343 | 1351 | 1 |
| idrissides | 974 | 979 | 1 |
| ilkhanat | 1335 | 1343 | 1 |
| imamat-du-yemen | 1849 | 1869 | 1 |
| indjouides | 1357 | 1362 | 1 |
| indochine-francaise | 1954 | 1955 | 1 |
| isfendiyarides | 1461 | 1462 | 1 |
| jamahiriya-arabe-libyenne | 2011 | 2013 | 1 |
| jarwanides | 1417 | 1421 | 1 |
| jin-anterieur | 923 | 925 | 1 |
| jin-coreen | -108 | -92 | 1 |
| jin-posterieurs-1616 | 1636 | 1644 | 2 |
| jingnan | 963 | 969 | 1 |
| jinhan | 356 | 377 | 1 |
| judicat-d-arboree | 1420 | 1421 | 1 |
| kakatiya | 1323 | 1325 | 1 |
| kalabhra | 600 | 601 | 1 |
| kampili | 1328 | 1332 | 1 |
| kara-khitans | 1218 | 1219 | 1 |
| kartides | 1381 | 1384 | 1 |
| khaganat-de-mongolie-du-bogdo | 1924 | 1925 | 1 |
| khaganat-ouigour | 840 | 849 | 1 |
| khaljis | 1320 | 1325 | 1 |
| khanat-de-boukhara | 1785 | 1787 | 1 |
| khanat-kimek | 1220 | 1235 | 2 |
| khwarazmchahs | 1231 | 1235 | 1 |
| koguryo | 668 | 681 | 2 |
| kosala | -500 | -451 | 1 |
| lakhmides | 602 | 633 | 2 |
| lanxang | 1707 | 1708 | 1 |
| liang-anterieur | 376 | 377 | 1 |
| liang-posterieur-386-403 | 403 | 406 | 1 |
| liang-posterieurs | 923 | 925 | 1 |
| liang-septentrional | 439 | 440 | 1 |
| liaodong | -206 | -204 | 1 |
| lodis | 1526 | 1528 | 1 |
| los-altos | 1840 | 1841 | 1 |
| lydie | -546 | -541 | 1 |
| mahan | 300 | 346 | 1 |
| mamelouks | 1517 | 1518 | 1 |
| mamelouks-de-delhi | 1290 | 1293 | 1 |
| maukhari | 606 | 611 | 1 |
| maurice-royaume-du-commonwealth | 1992 | 1995 | 1 |
| mercie | 918 | 925 | 1 |
| merinides | 1465 | 1467 | 1 |
| min | 945 | 946 | 1 |
| mineens | -1000 | -26 | 5 |
| mitanni | -1260 | -1241 | 1 |
| moghols | 1857 | 1858 | 1 |
| monarchie-unifiee-d-israel-et-juda | -930 | -901 | 1 |
| moyen-empire | -1782 | -1601 | 1 |
| muzaffarides | 1393 | 1394 | 1 |
| najahides | 1158 | 1168 | 1 |
| nawabs-du-bengale | 1757 | 1761 | 1 |
| nieuwe-republiek | 1888 | 1889 | 1 |
| nobatie | 650 | 655 | 1 |
| nouvelle-neerlande | 1667 | 1669 | 1 |
| nouvelle-suede | 1655 | 1658 | 1 |
| omeyyades | 750 | 756 | 2 |
| ottomans | 1922 | 1923 | 1 |
| pahang | 1881 | 1889 | 1 |
| periode-silla | 892 | 935 | 2 |
| pratihara | 1036 | 1039 | 1 |
| premiere-republique-autriche | 1934 | 1937 | 2 |
| premiere-republique-du-venezuela | 1812 | 1814 | 1 |
| premiere-republique-espagnole | 1874 | 1876 | 1 |
| premiere-republique-hellenique | 1832 | 1833 | 1 |
| principaute-d-abkhazie | 1810 | 1829 | 2 |
| principaute-d-achaie | 1432 | 1439 | 1 |
| principaute-d-antioche | 1268 | 1271 | 1 |
| principaute-de-galicie | 1199 | 1201 | 1 |
| principaute-de-galicie-volhynie | 1349 | 1351 | 1 |
| principaute-de-haute-hongrie | 1685 | 1686 | 1 |
| principaute-de-hohenzollern-sigmaringen | 1850 | 1852 | 1 |
| principaute-de-koknese | 1206 | 1209 | 1 |
| principaute-de-mingrelie | 1803 | 1810 | 1 |
| principaute-de-pajang | 1586 | 1587 | 1 |
| principaute-de-pereiaslavl | 1239 | 1240 | 1 |
| principaute-de-przemysl | 1124 | 1146 | 2 |
| principaute-de-ratisbonne | 1810 | 1813 | 1 |
| principaute-de-salerne | 1076 | 1084 | 1 |
| principaute-de-terebovlia | 1141 | 1146 | 1 |
| principaute-de-tver | 1485 | 1486 | 1 |
| principaute-de-valona | 1417 | 1421 | 1 |
| principaute-de-vladimir-souzdal | 1389 | 1394 | 1 |
| provinces-unies-de-nouvelle-grenade | 1816 | 1821 | 2 |
| provinces-unies-du-rio-de-la-plata | 1831 | 1833 | 1 |
| qataban | 150 | 183 | 1 |
| qi | 924 | 925 | 1 |
| qin | -221 | -219 | 1 |
| qin-occidental | 431 | 438 | 1 |
| quatre-oirats | 1628 | 1635 | 2 |
| rajahnat-de-cebu | 1565 | 1571 | 1 |
| rascie | 1217 | 1219 | 1 |
| rashidun | 661 | 665 | 1 |
| rashtrakuta | 982 | 989 | 1 |
| rassoulides | 1454 | 1458 | 1 |
| regence-d-alger | 1830 | 1845 | 4 |
| republique-ambrosienne | 1450 | 1452 | 1 |
| republique-arabe-unie | 1971 | 1972 | 1 |
| republique-batave | 1806 | 1810 | 4 |
| republique-cispadane | 1797 | 1802 | 1 |
| republique-de-basse-californie | 1854 | 1855 | 1 |
| republique-de-novgorod | 1478 | 1481 | 1 |
| republique-de-pskov | 1510 | 1511 | 1 |
| republique-de-raguse | 1806 | 1808 | 1 |
| republique-de-weimar | 1933 | 1935 | 1 |
| republique-des-sept-iles | 1807 | 1819 | 2 |
| republique-du-natalia | 1843 | 1845 | 1 |
| republique-du-rio-grande | 1840 | 1841 | 1 |
| republique-du-turkestan-oriental | 1946 | 1949 | 1 |
| republique-florentine | 1569 | 1571 | 1 |
| republique-helvetique | 1803 | 1814 | 4 |
| republique-ligurienne | 1805 | 1814 | 1 |
| republique-populaire-d-angola | 1992 | 1995 | 1 |
| republique-populaire-de-zanzibar | 1964 | 1966 | 1 |
| republique-populaire-du-kampuchea | 1989 | 1995 | 1 |
| republique-russe | 1917 | 1919 | 2 |
| restauration | 1830 | 1848 | 13 |
| restauration-de-kenmu | 1336 | 1343 | 1 |
| rostemides | 909 | 910 | 1 |
| royaume-d-afrique | 1160 | 1168 | 1 |
| royaume-d-angleterre | 1707 | 1708 | 2 |
| royaume-d-arakan | 1785 | 1787 | 1 |
| royaume-d-arles | 1378 | 1384 | 1 |
| royaume-d-armenie | 428 | 646 | 4 |
| royaume-d-ayutthaya | 1767 | 1768 | 1 |
| royaume-d-espagne | 1813 | 1814 | 1 |
| royaume-d-israel | -720 | -701 | 1 |
| royaume-d-ourartou | -590 | -551 | 1 |
| royaume-de-bosnie | 1463 | 1481 | 3 |
| royaume-de-cappadoce | 17 | 22 | 1 |
| royaume-de-chypre | 1489 | 1491 | 1 |
| royaume-de-commagene | 72 | 77 | 1 |
| royaume-de-cuzco | 1438 | 1439 | 1 |
| royaume-de-dali | 1253 | 1259 | 1 |
| royaume-de-frise | 734 | 771 | 2 |
| royaume-de-gampola | 1406 | 1414 | 1 |
| royaume-de-georgie | 1466 | 1467 | 1 |
| royaume-de-grande-bretagne | 1801 | 1802 | 1 |
| royaume-de-gwent | 950 | 1055 | 1 |
| royaume-de-gwynedd | 1216 | 1284 | 4 |
| royaume-de-haute-bourgogne | 933 | 935 | 1 |
| royaume-de-hongrie | 1526 | 1546 | 4 |
| royaume-de-hongrie-orientale | 1570 | 1571 | 1 |
| royaume-de-jerusalem | 1291 | 1293 | 1 |
| royaume-de-kalinga | -261 | -189 | 2 |
| royaume-de-kartl-kakhetie | 1801 | 1802 | 1 |
| royaume-de-kashi | -600 | -451 | 1 |
| royaume-de-kediri | 1221 | 1226 | 1 |
| royaume-de-khotan | 1006 | 1009 | 1 |
| royaume-de-kutai | 1844 | 1845 | 1 |
| royaume-de-lavo | 1388 | 1394 | 1 |
| royaume-de-lazique | 700 | 777 | 3 |
| royaume-de-luang-prabang | 1893 | 1894 | 1 |
| royaume-de-man-et-des-iles | 1266 | 1271 | 1 |
| royaume-de-nanzhao | 902 | 910 | 1 |
| royaume-de-pergame | -133 | -127 | 1 |
| royaume-de-phayao | 1338 | 1343 | 1 |
| royaume-de-pinya | 1364 | 1374 | 1 |
| royaume-de-polonnaruva | 1236 | 1259 | 1 |
| royaume-de-portugal | 1910 | 1911 | 1 |
| royaume-de-powys | 1160 | 1168 | 1 |
| royaume-de-prome | 1542 | 1546 | 1 |
| royaume-de-provence | 933 | 935 | 1 |
| royaume-de-saba | 275 | 282 | 1 |
| royaume-de-sagaing | 1364 | 1374 | 1 |
| royaume-de-serbie | 1346 | 1351 | 1 |
| royaume-de-singapura | 1398 | 1401 | 1 |
| royaume-de-singasari | 1292 | 1293 | 1 |
| royaume-de-sophene | -94 | -88 | 1 |
| royaume-de-sukhothai | 1438 | 1458 | 2 |
| royaume-de-tarumanagara | 669 | 673 | 1 |
| royaume-de-thessalonique | 1224 | 1226 | 1 |
| royaume-de-vaspurakan | 1021 | 1027 | 1 |
| royaume-de-wu | 280 | 282 | 1 |
| royaume-des-asturies | 924 | 925 | 1 |
| royaume-des-francs | 843 | 849 | 3 |
| royaume-des-kartvels | 1008 | 1009 | 1 |
| royaume-des-ostrogoths | 553 | 560 | 2 |
| royaume-des-wisigoths | 718 | 723 | 1 |
| royaume-du-cambodge | 1970 | 1972 | 1 |
| royaume-du-henan | -205 | -204 | 1 |
| royaume-du-nepal | 2008 | 2013 | 1 |
| royaume-du-pont | 62 | 67 | 1 |
| royaume-gorkha | 1768 | 1787 | 2 |
| royaume-kourou | -900 | -405 | 1 |
| royaume-lunda | 1884 | 1889 | 1 |
| royaume-mutawakkilite-du-yemen | 1970 | 1972 | 1 |
| royaume-nayak-de-tanjore | 1673 | 1676 | 1 |
| royaume-ptolemaique | -30 | -28 | 1 |
| royaume-sueve | 585 | 586 | 1 |
| royaume-tarasque | 1530 | 1533 | 1 |
| royaumes-indo-grecs | 10 | 13 | 1 |
| rugiland | 487 | 489 | 1 |
| saadiens | 1659 | 1669 | 1 |
| safavides | 1736 | 1737 | 1 |
| sai | -206 | -204 | 1 |
| sajides | 929 | 935 | 1 |
| sammas | 1520 | 1525 | 1 |
| sarbedariens | 1381 | 1394 | 2 |
| saroukhanides | 1412 | 1414 | 1 |
| satavahana | 220 | 223 | 1 |
| satrapes-occidentaux | 405 | 409 | 2 |
| sayyides-de-delhi | 1451 | 1452 | 1 |
| seisyllwg | 920 | 921 | 1 |
| seldjoukides | 1194 | 1201 | 1 |
| seuna | 1317 | 1325 | 1 |
| shaishunaga | -345 | -334 | 1 |
| shogunat-tokugawa | 1867 | 1869 | 1 |
| shu-posterieurs | 965 | 969 | 1 |
| solanki | 1244 | 1249 | 1 |
| songhai | 1591 | 1594 | 1 |
| sultanat-d-aceh | 1903 | 1913 | 1 |
| sultanat-d-adal | 1577 | 1578 | 1 |
| sultanat-d-ahmadnagar | 1636 | 1652 | 2 |
| sultanat-de-berar | 1574 | 1578 | 1 |
| sultanat-de-brunei | 1888 | 1889 | 1 |
| sultanat-de-demak | 1548 | 1551 | 1 |
| sultanat-de-jaunpur | 1479 | 1481 | 1 |
| sultanat-de-kedah | 1909 | 1910 | 1 |
| sultanat-de-mascate-et-oman | 1970 | 1972 | 1 |
| sultanat-de-roum | 1307 | 1313 | 1 |
| sumer | -1900 | -1761 | 2 |
| tabal | -800 | -701 | 1 |
| taebong | 918 | 921 | 1 |
| taifa-d-albarracin | 1104 | 1110 | 1 |
| taifa-d-algesiras | 1058 | 1065 | 1 |
| taifa-d-alpuente | 1106 | 1110 | 1 |
| taifa-de-carmona | 1150 | 1151 | 1 |
| taifa-de-cordoue | 1070 | 1071 | 1 |
| taifa-de-grenade | 1090 | 1093 | 1 |
| taifa-de-niebla | 1053 | 1249 | 4 |
| taifa-de-sainte-marie-d-algarve | 1051 | 1055 | 1 |
| taifa-de-saltes-et-de-huelva | 1051 | 1055 | 1 |
| taifa-de-seville | 1091 | 1093 | 1 |
| taifa-de-silves | 1063 | 1151 | 2 |
| taifa-de-tejada | 1150 | 1151 | 1 |
| taifa-de-tolede | 1085 | 1093 | 1 |
| taifa-de-tortosa | 1099 | 1110 | 1 |
| taifa-de-valence | 1094 | 1098 | 1 |
| talpurs | 1843 | 1894 | 10 |
| tang-du-sud | 976 | 979 | 1 |
| tchoupanides | 1357 | 1362 | 1 |
| tekkeogullari | 1423 | 1428 | 1 |
| timourides | 1507 | 1511 | 1 |
| toulounides | 905 | 910 | 1 |
| troisieme-etat-saoudien | 1932 | 1935 | 1 |
| tsarat-de-vidin | 1396 | 1401 | 1 |
| tughluqides | 1413 | 1414 | 1 |
| union-de-kalmar | 1523 | 1525 | 2 |
| varman-de-kannauj | 770 | 771 | 1 |
| wattassides | 1554 | 1555 | 1 |
| wei | -225 | -223 | 2 |
| wei-208 | -205 | -204 | 1 |
| wessex | 927 | 935 | 1 |
| wihtware | 686 | 691 | 1 |
| wu | 937 | 959 | 2 |
| wuyue | 978 | 979 | 1 |
| xia | 431 | 438 | 1 |
| xve-dynastie-egyptienne | -1550 | -1501 | 1 |
| xxie-dynastie-egyptienne | -943 | -901 | 1 |
| xxiiie-dynastie-egyptienne | -715 | -701 | 1 |
| xxxe-dynastie-egyptienne | -343 | -338 | 1 |
| yan-septentrional | 436 | 438 | 1 |
| yarubides | 1742 | 1743 | 1 |
| yin | -205 | -204 | 1 |
| zagwes | 1270 | 1271 | 1 |
| zengides | 1250 | 1259 | 1 |
| zhao-anterieur | 329 | 336 | 1 |
| zhao-posterieur | 351 | 352 | 1 |
| zhongshan | -296 | -292 | 1 |
| zimbabwe-rhodesie | 1979 | 1982 | 1 |
| zirides | 1148 | 1151 | 1 |
| ziyadides | 1018 | 1138 | 5 |
| zone-internationale-de-tanger | 1956 | 1957 | 1 |

## Batailles et lieux sans position

- [Q20386327](https://www.wikidata.org/wiki/Q20386327) bataille de Bajarwan (bataille)
- [Q22690035](https://www.wikidata.org/wiki/Q22690035) bataille d'al-Qarn (bataille)
- [Q4870393](https://www.wikidata.org/wiki/Q4870393) bataille de Balanjar (bataille)
- [Q1264833](https://www.wikidata.org/wiki/Q1264833) Battle of Dulu (bataille)
- [Q2888966](https://www.wikidata.org/wiki/Q2888966) bataille de Krasos (bataille)
- [Q22949292](https://www.wikidata.org/wiki/Q22949292) bataille de Hama (bataille)
- [Q23710152](https://www.wikidata.org/wiki/Q23710152) Battle of Blood Lake (bataille)
- [Q61138213](https://www.wikidata.org/wiki/Q61138213) Battle of Rekha (bataille)
- [Q4870395](https://www.wikidata.org/wiki/Q4870395) bataille de Balanjar (bataille)
- [Q4870396](https://www.wikidata.org/wiki/Q4870396) bataille de Balanjar (bataille)
- [Q139761114](https://www.wikidata.org/wiki/Q139761114) Siege of Sozopetra (bataille)
- [Q140357841](https://www.wikidata.org/wiki/Q140357841) Battle of Kibyrrhaiotai coast (bataille)
- [Q136446347](https://www.wikidata.org/wiki/Q136446347) Siege of Bhatiya (bataille)
- [Q130642054](https://www.wikidata.org/wiki/Q130642054) Battle of Diyarbakır (bataille)
- [Q537923](https://www.wikidata.org/wiki/Q537923) bataille de Ridaniya (bataille)
- [Q119185133](https://www.wikidata.org/wiki/Q119185133) Battle of Al Rahlayn (bataille)
- [Q120354966](https://www.wikidata.org/wiki/Q120354966) Battle of Botori (bataille)
- [Q141478276](https://www.wikidata.org/wiki/Q141478276) Battle of Malham and Sulaysil (bataille)
- [Q4870985](https://www.wikidata.org/wiki/Q4870985) Battle of Ertsukhi (bataille)
- [Q141254171](https://www.wikidata.org/wiki/Q141254171) Battle of Aqsu (bataille)
- [Q136497695](https://www.wikidata.org/wiki/Q136497695) Battle of Batawa (bataille)
- [Q31199061](https://www.wikidata.org/wiki/Q31199061) Q31199061 (bataille)
- [Q52257000](https://www.wikidata.org/wiki/Q52257000) Battle of Romhány (bataille)
- [Q52775547](https://www.wikidata.org/wiki/Q52775547) Battle of the Seesaw (bataille)
- [Q54352953](https://www.wikidata.org/wiki/Q54352953) Q54352953 (bataille)
- [Q117621513](https://www.wikidata.org/wiki/Q117621513) bataille d'Angad (bataille)
- [Q137258750](https://www.wikidata.org/wiki/Q137258750) Battle of Al-Qahira (bataille)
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
- [Q4870259](https://www.wikidata.org/wiki/Q4870259) Battle of Algami Canal (bataille)
- [Q136483678](https://www.wikidata.org/wiki/Q136483678) Battle of Lekarawa (bataille)
- [Q136483682](https://www.wikidata.org/wiki/Q136483682) Battle of Dimurwa (bataille)
- [Q118900298](https://www.wikidata.org/wiki/Q118900298) Battle of Sangrana (bataille)
- [Q118902843](https://www.wikidata.org/wiki/Q118902843) Battle of Khankala (bataille)
- [Q131360015](https://www.wikidata.org/wiki/Q131360015) Battle of Burmi (bataille)
- [Q116345741](https://www.wikidata.org/wiki/Q116345741) bataille de Tednest (bataille)
- [Q135741959](https://www.wikidata.org/wiki/Q135741959) Battle of Sembulan (bataille)
- [Q108030121](https://www.wikidata.org/wiki/Q108030121) Siege of Hubat (bataille)
- [Q112871976](https://www.wikidata.org/wiki/Q112871976) Siege of Mukha (bataille)
- [Q114607967](https://www.wikidata.org/wiki/Q114607967) Battle of Hubat (bataille)
- [Q130317008](https://www.wikidata.org/wiki/Q130317008) Battle of Vashlovani (bataille)
- [Q119860554](https://www.wikidata.org/wiki/Q119860554) Battle of Bab al-Asfar (bataille)
- [Q126454822](https://www.wikidata.org/wiki/Q126454822) Battle of Nazira (bataille)
- [Q117032108](https://www.wikidata.org/wiki/Q117032108) Battle of Rhodes (bataille)
- [Q111913721](https://www.wikidata.org/wiki/Q111913721) Battle of Beshtamak (bataille)
- [Q137462156](https://www.wikidata.org/wiki/Q137462156) Battle of Jayhun River (bataille)
- [Q113249598](https://www.wikidata.org/wiki/Q113249598) Battle of Sarahs (bataille)
- [Q2984762](https://www.wikidata.org/wiki/Q2984762) combat de Doroté (bataille)
- [Q131574082](https://www.wikidata.org/wiki/Q131574082) bataille de Cherchar (bataille)
- [Q4677399](https://www.wikidata.org/wiki/Q4677399) Action of March 1665 (bataille)
- [Q25533853](https://www.wikidata.org/wiki/Q25533853) bataille de Zirabulak (bataille)
- [Q133696273](https://www.wikidata.org/wiki/Q133696273) Skirmish at Tegalreja (bataille)
- [Q109567513](https://www.wikidata.org/wiki/Q109567513) Battle of Nimla (bataille)
- [Q131626187](https://www.wikidata.org/wiki/Q131626187) Battle of Madana (bataille)
- [Q2888969](https://www.wikidata.org/wiki/Q2888969) bataille de Kufit (bataille)
- [Q2889929](https://www.wikidata.org/wiki/Q2889929) bataille de Sar Weha (bataille)
- [Q2984893](https://www.wikidata.org/wiki/Q2984893) combat de Serobeti (bataille)
- [Q86679300](https://www.wikidata.org/wiki/Q86679300) combat de Deglebat-Leglia (bataille)
- [Q135069779](https://www.wikidata.org/wiki/Q135069779) Battle of marker 233 (bataille)
- [Q52162431](https://www.wikidata.org/wiki/Q52162431) Naval battle near Majdal (bataille)
- [Q4870215](https://www.wikidata.org/wiki/Q4870215) bataille d'Ad-Dawrah (bataille)
- [Q12440974](https://www.wikidata.org/wiki/Q12440974) bataille de Basantar (bataille)
- [Q86673683](https://www.wikidata.org/wiki/Q86673683) bataille de Ramth-al-Lbane (bataille)
- [Q16531707](https://www.wikidata.org/wiki/Q16531707) bataille de Lebouirate (bataille)
- [Q56306231](https://www.wikidata.org/wiki/Q56306231) bataille de Ras-el-Khanfra (bataille)
- [Q56306338](https://www.wikidata.org/wiki/Q56306338) bataille de Ras-el-Khanfra (bataille)
- [Q104855453](https://www.wikidata.org/wiki/Q104855453) Battle of Lokalaks (bataille)
- [Q108540747](https://www.wikidata.org/wiki/Q108540747) Battle in the small bend of the Don (bataille)
- [Q119716660](https://www.wikidata.org/wiki/Q119716660) Battle of Grigoripolis (bataille)
- [Q125565315](https://www.wikidata.org/wiki/Q125565315) Second Battle of Bolimów (bataille)
- [Q12821063](https://www.wikidata.org/wiki/Q12821063) Q12821063 (bataille)
- [Q23042891](https://www.wikidata.org/wiki/Q23042891) Liberation of East Finnmark (bataille)
- [Q2265601](https://www.wikidata.org/wiki/Q2265601) Naval battle off Rügen (bataille)
- [Q4090285](https://www.wikidata.org/wiki/Q4090285) Battle at the Mouth of the Neva (bataille)
- [Q31890020](https://www.wikidata.org/wiki/Q31890020) Battle of Bockholmssund (bataille)
- [Q31890029](https://www.wikidata.org/wiki/Q31890029) Battle of Kimito Strait (bataille)
- [Q49103665](https://www.wikidata.org/wiki/Q49103665) Second Battle of Fredrikshamn (bataille)
- [Q55138333](https://www.wikidata.org/wiki/Q55138333) Action of 9 January 1921 (bataille)
- [Q46003](https://www.wikidata.org/wiki/Q46003) bataille de Smolensk (bataille)
- [Q126723090](https://www.wikidata.org/wiki/Q126723090) Battle of Irtysh river (bataille)
- [Q134488496](https://www.wikidata.org/wiki/Q134488496) Defence of Zasmyki (bataille)
- [Q134522822](https://www.wikidata.org/wiki/Q134522822) Capture of Pianoereno (bataille)
- [Q2935372](https://www.wikidata.org/wiki/Q2935372) campagne de Lorraine (bataille)
- [Q3636599](https://www.wikidata.org/wiki/Q3636599) bataille de Rhodes (bataille)
- [Q122782538](https://www.wikidata.org/wiki/Q122782538) Battle of Kazan (bataille)
- [Q142401643](https://www.wikidata.org/wiki/Q142401643) Q142401643 (bataille)
- [Q97279369](https://www.wikidata.org/wiki/Q97279369) Shrevsky Operation (bataille)
- [Q107231790](https://www.wikidata.org/wiki/Q107231790) Battle of Hrebionka (bataille)
- [Q23899136](https://www.wikidata.org/wiki/Q23899136) Naval battles on Lake Ladoga (bataille)
- [Q136202496](https://www.wikidata.org/wiki/Q136202496) Incursion de drones russes en Pologne (bataille)
- [Q543043](https://www.wikidata.org/wiki/Q543043) attaque d'Aruba (bataille)
- [Q129262109](https://www.wikidata.org/wiki/Q129262109) Battle of Archesh (bataille)
- [Q131384600](https://www.wikidata.org/wiki/Q131384600) Battle of Ophlimus (bataille)
- [Q137462151](https://www.wikidata.org/wiki/Q137462151) Battle of the Paspirion River (bataille)
- [Q48868405](https://www.wikidata.org/wiki/Q48868405) Battle of Sisauranon (bataille)
- [Q60793107](https://www.wikidata.org/wiki/Q60793107) bataille d'Anglon (bataille)
- [Q4087462](https://www.wikidata.org/wiki/Q4087462) Battle of the Salnitsa river (bataille)
- [Q12274027](https://www.wikidata.org/wiki/Q12274027) Battle of Zygos Pass (bataille)
- [Q126903177](https://www.wikidata.org/wiki/Q126903177) Battle of Bjerregård (bataille)
- [Q9172347](https://www.wikidata.org/wiki/Q9172347) Battle of Copenhagen (1427) (bataille)
- [Q15663156](https://www.wikidata.org/wiki/Q15663156) Capture of Zeebrugge, October 1918 (bataille)
- [Q113570373](https://www.wikidata.org/wiki/Q113570373) Siege of Sisauranon (bataille)
- [Q115105](https://www.wikidata.org/wiki/Q115105) bataille de Vogastisburg (bataille)
- [Q137557018](https://www.wikidata.org/wiki/Q137557018) Battle of Medo (bataille)
- [Q2890530](https://www.wikidata.org/wiki/Q2890530) bataille de la Haute Meurthe (bataille)
- [Q16531758](https://www.wikidata.org/wiki/Q16531758) bataille de Revigny (bataille)
- [Q16531818](https://www.wikidata.org/wiki/Q16531818) bataille de la Fosse-à-l'Eau (bataille)
- [Q21008950](https://www.wikidata.org/wiki/Q21008950) Battle of the Nete (bataille)
- [Q21511728](https://www.wikidata.org/wiki/Q21511728) bataille de Rabosée (bataille)
- [Q106574721](https://www.wikidata.org/wiki/Q106574721) Battle of Sam Khubis (bataille)
- [Q4090309](https://www.wikidata.org/wiki/Q4090309) Battle of Michelsberg (bataille)
- [Q6554706](https://www.wikidata.org/wiki/Q6554706) Expédition dans l'Océan Indien de Linois (bataille)
- [Q97007467](https://www.wikidata.org/wiki/Q97007467) Q97007467 (bataille)
- [Q108841631](https://www.wikidata.org/wiki/Q108841631) Battle of Mansurah (bataille)
- [Q21187285](https://www.wikidata.org/wiki/Q21187285) Battle of Püchen (bataille)
- [Q61930968](https://www.wikidata.org/wiki/Q61930968) bataille d'Ortenbach (bataille)
- [Q1298724](https://www.wikidata.org/wiki/Q1298724) Battle of Szina (bataille)
- [Q2226033](https://www.wikidata.org/wiki/Q2226033) Battle of Langensalza (bataille)
- [Q2236788](https://www.wikidata.org/wiki/Q2236788) bataille d'Agridi (bataille)
- [Q2259892](https://www.wikidata.org/wiki/Q2259892) sac de Rome (bataille)
- [Q68720066](https://www.wikidata.org/wiki/Q68720066) Skirmish at Andemose (bataille)
- [Q3368187](https://www.wikidata.org/wiki/Q3368187) bataille de Bornholm (bataille)
- [Q12001371](https://www.wikidata.org/wiki/Q12001371) Battle of Gotska Sandön (bataille)
- [Q19389238](https://www.wikidata.org/wiki/Q19389238) Battle of Rødsand (bataille)
- [Q11156831](https://www.wikidata.org/wiki/Q11156831) bataille de Zasek (bataille)
- [Q125745017](https://www.wikidata.org/wiki/Q125745017) bataille de Djebel Sidi Aïch (bataille)
- [Q108703987](https://www.wikidata.org/wiki/Q108703987) Battle of Stockholm (bataille)
- [Q4677365](https://www.wikidata.org/wiki/Q4677365) Action of 4 August 1800 (bataille)
- [Q24246896](https://www.wikidata.org/wiki/Q24246896) Battle of Greifswald Bodden (bataille)
- [Q25393096](https://www.wikidata.org/wiki/Q25393096) Naval battles in the Greifswalder Bodden (bataille)
- [Q30742731](https://www.wikidata.org/wiki/Q30742731) bataille de Fréteval (bataille)
- [Q140157619](https://www.wikidata.org/wiki/Q140157619) Battle of Oum Souigh (bataille)
- [Q118668780](https://www.wikidata.org/wiki/Q118668780) Q118668780 (bataille)
- [Q2890456](https://www.wikidata.org/wiki/Q2890456) bataille de l'Anse-aux-Papillons (bataille)
- [Q131676300](https://www.wikidata.org/wiki/Q131676300) siège d'Aït-Yacoub (bataille)
- [Q21695844](https://www.wikidata.org/wiki/Q21695844) Siege of Artogerassa (bataille)
- [Q16396511](https://www.wikidata.org/wiki/Q16396511) Battle of Voskha (bataille)
- [Q20507257](https://www.wikidata.org/wiki/Q20507257) Battle of Charmana (bataille)
- [Q119398610](https://www.wikidata.org/wiki/Q119398610) Battle of 839 (bataille)
- [Q61105809](https://www.wikidata.org/wiki/Q61105809) Battle of Arest (bataille)
- [Q3328613](https://www.wikidata.org/wiki/Q3328613) bataille de Fornelos (bataille)
- [Q78492928](https://www.wikidata.org/wiki/Q78492928) Battle of Nersehapat (bataille)
- [Q79270309](https://www.wikidata.org/wiki/Q79270309) Battle of Yerevyal (bataille)
- [Q79313656](https://www.wikidata.org/wiki/Q79313656) Battle of Arest (bataille)
- [Q79322567](https://www.wikidata.org/wiki/Q79322567) Battle of Voskha (bataille)
- [Q85984697](https://www.wikidata.org/wiki/Q85984697) Battle of Khaghamakha (bataille)
- [Q4872825](https://www.wikidata.org/wiki/Q4872825) Battle of the Aguadores (bataille)
- [Q134543516](https://www.wikidata.org/wiki/Q134543516) Battle of Umm al-Shaftir (bataille)
- [Q137462146](https://www.wikidata.org/wiki/Q137462146) Battle of Kedouktos (bataille)
- [Q4871088](https://www.wikidata.org/wiki/Q4871088) bataille de Genalé Dorya (bataille)
- [Q9173558](https://www.wikidata.org/wiki/Q9173558) Battle of Skoczów (bataille)
- [Q97644394](https://www.wikidata.org/wiki/Q97644394) Bitwa o przedmoście warszawskie (bataille)
- [Q100882310](https://www.wikidata.org/wiki/Q100882310) Battle of Malin (bataille)
- [Q107234837](https://www.wikidata.org/wiki/Q107234837) Battle of Ostrowią Mazowiecką (bataille)
- [Q109561777](https://www.wikidata.org/wiki/Q109561777) bataille croato-bulgare de 852 (bataille)
- [Q1785443](https://www.wikidata.org/wiki/Q1785443) Battle of Fornham (bataille)
- [Q2444941](https://www.wikidata.org/wiki/Q2444941) bataille de Noordhorn (bataille)
- [Q4872152](https://www.wikidata.org/wiki/Q4872152) bataille de Raismes (bataille)
- [Q4872341](https://www.wikidata.org/wiki/Q4872341) Battle of Seedaseer (bataille)
- [Q4872374](https://www.wikidata.org/wiki/Q4872374) Battle of Sideling Hill (bataille)
- [Q4872458](https://www.wikidata.org/wiki/Q4872458) Battle of Sultanpet Tope (bataille)
- [Q4872960](https://www.wikidata.org/wiki/Q4872960) Battle of the Nedumkotta (bataille)
- [Q16847890](https://www.wikidata.org/wiki/Q16847890) Intelligence in the Battle of Princeton (bataille)
- [Q18920213](https://www.wikidata.org/wiki/Q18920213) Action of 20 November 1779 (bataille)
- [Q4677241](https://www.wikidata.org/wiki/Q4677241) combat du 12 mai 1796 (bataille)
- [Q4677259](https://www.wikidata.org/wiki/Q4677259) Action of 14 September 1779 (bataille)
- [Q4870321](https://www.wikidata.org/wiki/Q4870321) Battle of Arakere (bataille)
- [Q4871872](https://www.wikidata.org/wiki/Q4871872) bataille de Nassau (bataille)
- [Q2890267](https://www.wikidata.org/wiki/Q2890267) bataille de Tuberneering (bataille)
- [Q16253803](https://www.wikidata.org/wiki/Q16253803) Battle of the Lippe (bataille)
- [Q20584534](https://www.wikidata.org/wiki/Q20584534) Bataille de Rhyd y Groes (bataille)
- [Q3153839](https://www.wikidata.org/wiki/Q3153839) invasion de la Nouvelle-Amsterdam par les Anglais (bataille)
- [Q4870448](https://www.wikidata.org/wiki/Q4870448) Battle of Belahoe (bataille)
- [Q4677345](https://www.wikidata.org/wiki/Q4677345) Action of 30 May 1781 (bataille)
- [Q4677369](https://www.wikidata.org/wiki/Q4677369) Action of 5 May 1794 (bataille)
- [Q5037075](https://www.wikidata.org/wiki/Q5037075) Capture of the Fancy (bataille)
- [Q5317415](https://www.wikidata.org/wiki/Q5317415) Dutch West Indies campaign (bataille)
- [Q15196571](https://www.wikidata.org/wiki/Q15196571) Action of 18 June 1799 (bataille)
- [Q16058058](https://www.wikidata.org/wiki/Q16058058) Action of 8 March 1795 (bataille)
- [Q16058057](https://www.wikidata.org/wiki/Q16058057) Action of 8 June 1794 (bataille)
- [Q16158065](https://www.wikidata.org/wiki/Q16158065) Action of 25 February 1781 (bataille)
- [Q16158090](https://www.wikidata.org/wiki/Q16158090) Action of 4 September 1782 (bataille)
- [Q16158101](https://www.wikidata.org/wiki/Q16158101) Action of 5 September 1782 (bataille)
- [Q16158115](https://www.wikidata.org/wiki/Q16158115) Combat entre la Surveillante et la frégate britannique Quebec, le 6 october 1779 (bataille)
- [Q16158127](https://www.wikidata.org/wiki/Q16158127) Action of 7 June 1780 (bataille)
- [Q17509657](https://www.wikidata.org/wiki/Q17509657) Action of 12 December 1779 (bataille)
- [Q17509667](https://www.wikidata.org/wiki/Q17509667) Action of 31 January 1748 (bataille)
- [Q18148113](https://www.wikidata.org/wiki/Q18148113) Action of 13 August 1780 (bataille)
- [Q19870582](https://www.wikidata.org/wiki/Q19870582) Action of 31 May 1796 (bataille)
- [Q19870870](https://www.wikidata.org/wiki/Q19870870) Atlantic raid of June 1796 (bataille)
- [Q2984953](https://www.wikidata.org/wiki/Q2984953) combat du 17 juin 1778 (bataille)
- [Q2984973](https://www.wikidata.org/wiki/Q2984973) combat du Généreux et du HMS Leander (bataille)
- [Q4090279](https://www.wikidata.org/wiki/Q4090279) Action of 1 May 1781 (bataille)
- [Q4340192](https://www.wikidata.org/wiki/Q4340192) Cornwallis's Retreat (bataille)
- [Q4677232](https://www.wikidata.org/wiki/Q4677232) Action of 11 March 1727 (bataille)
- [Q4677297](https://www.wikidata.org/wiki/Q4677297) Action of 21 October 1794 (bataille)
- [Q4677313](https://www.wikidata.org/wiki/Q4677313) Action of 24 June 1801 (bataille)
- [Q2388607](https://www.wikidata.org/wiki/Q2388607) combat du 19 mai 1744 (bataille)
- [Q98305163](https://www.wikidata.org/wiki/Q98305163) Battle of Hiddensee (bataille)
- [Q98690604](https://www.wikidata.org/wiki/Q98690604) Battle of Putziger Wiek (bataille)
- [Q29075161](https://www.wikidata.org/wiki/Q29075161) Action of 11 September 1779 (bataille)
- [Q4781941](https://www.wikidata.org/wiki/Q4781941) opération Tanit (bataille)
- [Q106154099](https://www.wikidata.org/wiki/Q106154099) Combat de la Junon contre le Fox (bataille)
- [Q1252684](https://www.wikidata.org/wiki/Q1252684) bataille de Toski (bataille)
- [Q1276340](https://www.wikidata.org/wiki/Q1276340) bataille d'Atbara (bataille)
- [Q3149886](https://www.wikidata.org/wiki/Q3149886) incident de Parral (bataille)
- [Q4087414](https://www.wikidata.org/wiki/Q4087414) Battle of Beicang (bataille)
- [Q4087483](https://www.wikidata.org/wiki/Q4087483) Battle of Yangcun (bataille)
- [Q593085](https://www.wikidata.org/wiki/Q593085) Bataille du Suriname (bataille)
- [Q44810764](https://www.wikidata.org/wiki/Q44810764) Battle of Naauwpoort (bataille)
- [Q2888116](https://www.wikidata.org/wiki/Q2888116) bataille de Bear Valley (bataille)
- [Q2888830](https://www.wikidata.org/wiki/Q2888830) bataille de Hwanggan (bataille)
- [Q16524928](https://www.wikidata.org/wiki/Q16524928) bataille de Picardie (bataille)
- [Q27627688](https://www.wikidata.org/wiki/Q27627688) deuxième bataille d'Accra (bataille)
- [Q2026430](https://www.wikidata.org/wiki/Q2026430) opération Tailwind (bataille)
- [Q42886553](https://www.wikidata.org/wiki/Q42886553) Operation Manhattan (bataille)
- [Q4872942](https://www.wikidata.org/wiki/Q4872942) Battle of the Leotung (bataille)
- [Q16834859](https://www.wikidata.org/wiki/Q16834859) Battle of El Sauce (bataille)
- [Q17182139](https://www.wikidata.org/wiki/Q17182139) Attack on Bari Alai (bataille)
- [Q18639119](https://www.wikidata.org/wiki/Q18639119) Battle of BIAP (bataille)
- [Q20312985](https://www.wikidata.org/wiki/Q20312985) Battle of Sapotillal (bataille)
- [Q4871851](https://www.wikidata.org/wiki/Q4871851) Battle of Nam Quan (bataille)
- [Q142344109](https://www.wikidata.org/wiki/Q142344109) Battle of Hill 570 (bataille)
- [Q4438410](https://www.wikidata.org/wiki/Q4438410) bataille de Chinhat (bataille)
- [Q4870512](https://www.wikidata.org/wiki/Q4870512) Battle of Bolshie Ozerki (bataille)
- [Q4872521](https://www.wikidata.org/wiki/Q4872521) bataille de Tayacoba (bataille)
- [Q4872570](https://www.wikidata.org/wiki/Q4872570) Battle of Toppenish Creek (bataille)
- [Q4872146](https://www.wikidata.org/wiki/Q4872146) bataille de Quingua (bataille)
- [Q4872201](https://www.wikidata.org/wiki/Q4872201) Battle of Romanovka (bataille)
- [Q4872371](https://www.wikidata.org/wiki/Q4872371) bataille de Shok Valley (bataille)
- [Q4872385](https://www.wikidata.org/wiki/Q4872385) Battle of Siranaya (bataille)
- [Q4872470](https://www.wikidata.org/wiki/Q4872470) bataille de Suwon Airfield (bataille)
- [Q977495](https://www.wikidata.org/wiki/Q977495) Battle of Manimani (bataille)
- [Q4871215](https://www.wikidata.org/wiki/Q4871215) bataille de Hiep Hoa (bataille)
- [Q4871537](https://www.wikidata.org/wiki/Q4871537) bataille de Las Cruces (bataille)
- [Q4871571](https://www.wikidata.org/wiki/Q4871571) Battle of Little Dry Creek (bataille)
- [Q4871935](https://www.wikidata.org/wiki/Q4871935) Battle of Ojo Caliente Canyon (bataille)
- [Q4872041](https://www.wikidata.org/wiki/Q4872041) Battle of Pima Butte (bataille)
- [Q4870584](https://www.wikidata.org/wiki/Q4870584) Battle of Bud Bagsak (bataille)
- [Q4870741](https://www.wikidata.org/wiki/Q4870741) Battle of Chuam-ni (bataille)
- [Q4870759](https://www.wikidata.org/wiki/Q4870759) Battle of Claremore Mound (bataille)
- [Q4870854](https://www.wikidata.org/wiki/Q4870854) Battle of Debecka Pass (bataille)
- [Q4870866](https://www.wikidata.org/wiki/Q4870866) Battle of Devil's Creek (bataille)
- [Q4870888](https://www.wikidata.org/wiki/Q4870888) Battle of Dolores River (bataille)
- [Q4870932](https://www.wikidata.org/wiki/Q4870932) Battle of Duc Lap (bataille)
- [Q4870953](https://www.wikidata.org/wiki/Q4870953) bataille d'El Brazito (bataille)
- [Q4871039](https://www.wikidata.org/wiki/Q4871039) Battle of Fort Dipitie (bataille)
- [Q715416](https://www.wikidata.org/wiki/Q715416) bataille d'An Lộc (bataille)
- [Q843849](https://www.wikidata.org/wiki/Q843849) Operation Attleboro (bataille)
- [Q2237506](https://www.wikidata.org/wiki/Q2237506) bataille de Firket (bataille)
- [Q2887988](https://www.wikidata.org/wiki/Q2887988) bataille d'Insamankou (bataille)
- [Q2888919](https://www.wikidata.org/wiki/Q2888919) bataille de Kirbekan (bataille)
- [Q2890200](https://www.wikidata.org/wiki/Q2890200) bataille de Tofrek (bataille)
- [Q4870408](https://www.wikidata.org/wiki/Q4870408) Battle of Bandera Pass (bataille)
- [Q130259846](https://www.wikidata.org/wiki/Q130259846) siège de Carthagène (bataille)
- [Q2984928](https://www.wikidata.org/wiki/Q2984928) combat de l'USS Constellation et de l'Insurgente (bataille)
- [Q2984929](https://www.wikidata.org/wiki/Q2984929) combat de l'USS Constellation et de la Vengeance (bataille)
- [Q16058054](https://www.wikidata.org/wiki/Q16058054) Action of 15 July 1805 (bataille)
- [Q20870284](https://www.wikidata.org/wiki/Q20870284) Action of 27 February 1809 (bataille)
- [Q1129167](https://www.wikidata.org/wiki/Q1129167) convoi GP55 (bataille)
- [Q4871593](https://www.wikidata.org/wiki/Q4871593) Battle of Long Jawai (bataille)
- [Q4871724](https://www.wikidata.org/wiki/Q4871724) bataille de Metaxas Line (bataille)
- [Q4087337](https://www.wikidata.org/wiki/Q4087337) Battle of Nezhatina Niva (bataille)
- [Q131923939](https://www.wikidata.org/wiki/Q131923939) combat de Houat (bataille)
- [Q245746](https://www.wikidata.org/wiki/Q245746) bataille de Hambourg (bataille)
- [Q697625](https://www.wikidata.org/wiki/Q697625) campagne des 18 jours (bataille)
- [Q835881](https://www.wikidata.org/wiki/Q835881) opération Bodenplatte (bataille)
- [Q2280517](https://www.wikidata.org/wiki/Q2280517) bataille de San Marino (bataille)
- [Q2822875](https://www.wikidata.org/wiki/Q2822875) accrochage israélo-britannique du 7 janvier 1949 (bataille)
- [Q4873065](https://www.wikidata.org/wiki/Q4873065) Battle off Endau (bataille)
- [Q946056](https://www.wikidata.org/wiki/Q946056) bataille de la forêt de Cosmin (bataille)
- [Q12001357](https://www.wikidata.org/wiki/Q12001357) Battle of Bornholm (bataille)
- [Q4871972](https://www.wikidata.org/wiki/Q4871972) Battle of Pagastin (bataille)
- [Q9173108](https://www.wikidata.org/wiki/Q9173108) Battle of Konin (bataille)
- [Q25478439](https://www.wikidata.org/wiki/Q25478439) Marine landing in Balchik in 1916 (bataille)
- [Q16373415](https://www.wikidata.org/wiki/Q16373415) Battle of Niali (bataille)
- [Q123125347](https://www.wikidata.org/wiki/Q123125347) Battle of Agaarweyne (bataille)
- [Q123418519](https://www.wikidata.org/wiki/Q123418519) Battle of Erego (bataille)
- [Q2890703](https://www.wikidata.org/wiki/Q2890703) bataille des gorges de la Mome (bataille)
- [Q4087496](https://www.wikidata.org/wiki/Q4087496) Battle of Rostovets (bataille)
- [Q136660206](https://www.wikidata.org/wiki/Q136660206) Battle of Yerevyal (bataille)
- [Q130520296](https://www.wikidata.org/wiki/Q130520296) Siege of Campar (bataille)
- [Q1752752](https://www.wikidata.org/wiki/Q1752752) bataille d'Ambuila (bataille)
- [Q141404814](https://www.wikidata.org/wiki/Q141404814) Battle of Arakan (bataille)
- [Q141426469](https://www.wikidata.org/wiki/Q141426469) Battle of Arakan (bataille)
- [Q13517183](https://www.wikidata.org/wiki/Q13517183) Combat de Magul (bataille)
- [Q18500027](https://www.wikidata.org/wiki/Q18500027) Battle of Casa Forte (bataille)
- [Q16497139](https://www.wikidata.org/wiki/Q16497139) Battle of the Tiger's Mouth (bataille)
- [Q63433571](https://www.wikidata.org/wiki/Q63433571) Battle of Tsum (bataille)
- [Q2712138](https://www.wikidata.org/wiki/Q2712138) bataille de Degsastan (bataille)
- [Q780423](https://www.wikidata.org/wiki/Q780423) combat de Cañete (bataille)
- [Q19600366](https://www.wikidata.org/wiki/Q19600366) Battle of Ghartiskari (bataille)
- [Q85859798](https://www.wikidata.org/wiki/Q85859798) Battle of Cremona (bataille)
- [Q2265550](https://www.wikidata.org/wiki/Q2265550) Battle of Pola (bataille)
- [Q21821464](https://www.wikidata.org/wiki/Q21821464) Battle of Alghero (bataille)
- [Q12868346](https://www.wikidata.org/wiki/Q12868346) Battle of Rekh (bataille)
- [Q97369673](https://www.wikidata.org/wiki/Q97369673) bataille de Rapallo (bataille)
- [Q12863623](https://www.wikidata.org/wiki/Q12863623) Battle of Danghis (bataille)
- [Q12865036](https://www.wikidata.org/wiki/Q12865036) Battle of Teleti (bataille)
- [Q12868686](https://www.wikidata.org/wiki/Q12868686) Battle of Samadlo (bataille)
- [Q12869886](https://www.wikidata.org/wiki/Q12869886) Battle of Partskhisi (bataille)
- [Q12870874](https://www.wikidata.org/wiki/Q12870874) Battle of Tsikhedidi (bataille)
- [Q16364426](https://www.wikidata.org/wiki/Q16364426) Battle of Agri-Chai (bataille)
- [Q98841319](https://www.wikidata.org/wiki/Q98841319) siège de Monaco (bataille)
- [Q4870334](https://www.wikidata.org/wiki/Q4870334) Battle of Argoed Llwyfain (bataille)
- [Q94277038](https://www.wikidata.org/wiki/Q94277038) bataille de Toldos Viejos (bataille)
- [Q120918501](https://www.wikidata.org/wiki/Q120918501) siège de Bahreïn (bataille)
- [Q131626380](https://www.wikidata.org/wiki/Q131626380) Battle of Fancá (bataille)
- [Q131632283](https://www.wikidata.org/wiki/Q131632283) Battle of Mansomine (bataille)
- [Q131632307](https://www.wikidata.org/wiki/Q131632307) Battle of Buaró (bataille)
- [Q5748672](https://www.wikidata.org/wiki/Q5748672) Capture of Confederate ships (bataille)
- [Q138573404](https://www.wikidata.org/wiki/Q138573404) Battle of Pachacamac (bataille)
- [Q138660064](https://www.wikidata.org/wiki/Q138660064) Battle of Olleros (bataille)
- [Q3636661](https://www.wikidata.org/wiki/Q3636661) Battle of Vilcaconga (bataille)
- [Q6086088](https://www.wikidata.org/wiki/Q6086088) première bataille d'Alihuatá (bataille)
- [Q5488396](https://www.wikidata.org/wiki/Q5488396) Second Battle of Iquique (bataille)
- [Q5748680](https://www.wikidata.org/wiki/Q5748680) capture de la canonnière Pilcomayo (bataille)
- [Q5748699](https://www.wikidata.org/wiki/Q5748699) capture du navire à vapeur Rímac (bataille)
- [Q39081010](https://www.wikidata.org/wiki/Q39081010) Battle of El Manzano (bataille)
- [Q11688200](https://www.wikidata.org/wiki/Q11688200) Battle of Matalcingo (bataille)
- [Q135643280](https://www.wikidata.org/wiki/Q135643280) Battle of Reynogüelén (bataille)
- [Q11688118](https://www.wikidata.org/wiki/Q11688118) Battle of Mieszko I with Wichmann and Wolinians (bataille)
- [Q2733426](https://www.wikidata.org/wiki/Q2733426) bataille de Mayence (bataille)
- [Q81588826](https://www.wikidata.org/wiki/Q81588826) Battle of Germania Prima (bataille)
- [Q52159188](https://www.wikidata.org/wiki/Q52159188) Battle of Achadh Leith-dheirg (bataille)
- [Q142564650](https://www.wikidata.org/wiki/Q142564650) Battle of Waj (bataille)
- [Q3636377](https://www.wikidata.org/wiki/Q3636377) Bataille de Castra Vetera (bataille)
- [Q107016001](https://www.wikidata.org/wiki/Q107016001) Battle of Endagabatan (bataille)
- [Q112427699](https://www.wikidata.org/wiki/Q112427699) Battle of Wad Kaltabu (bataille)
- [Q9377248](https://www.wikidata.org/wiki/Q9377248) Bataille d'Oroscopa (bataille)
- [Q12880437](https://www.wikidata.org/wiki/Q12880437) Battle of Apolloniatis (bataille)
- [Q4871661](https://www.wikidata.org/wiki/Q4871661) Battle of Manlian Pass (bataille)
- [Q18649467](https://www.wikidata.org/wiki/Q18649467) Battle of Orongis (bataille)
- [Q18667552](https://www.wikidata.org/wiki/Q18667552) Battle of Campi Veteres (bataille)
- [Q50423959](https://www.wikidata.org/wiki/Q50423959) bataille contre les Aquitaniens (bataille)
- [Q130288877](https://www.wikidata.org/wiki/Q130288877) Battle of Upper Macedon (bataille)
- [Q130329781](https://www.wikidata.org/wiki/Q130329781) Siege of Pallantia (bataille)
- [Q2890613](https://www.wikidata.org/wiki/Q2890613) bataille de la pointe d'Italie (bataille)
- [Q97183280](https://www.wikidata.org/wiki/Q97183280) Battle in the Zuphones' lands (bataille)
- [Q11794860](https://www.wikidata.org/wiki/Q11794860) Conquest of Dur-Abi-hara (bataille)
- [Q16532570](https://www.wikidata.org/wiki/Q16532570) Battle of Hiritum (bataille)
- [Q5644734](https://www.wikidata.org/wiki/Q5644734) Hamilcar's victory with Naravas (bataille)
- [Q16489592](https://www.wikidata.org/wiki/Q16489592) bataille du Tage (bataille)
- [Q88682640](https://www.wikidata.org/wiki/Q88682640) siège de Narni (bataille)
- [Q21272490](https://www.wikidata.org/wiki/Q21272490) Battle of Tuscia (bataille)
- [Q60524387](https://www.wikidata.org/wiki/Q60524387) Battle of Campi Cannini (bataille)
- [Q2888668](https://www.wikidata.org/wiki/Q2888668) bataille de Gqokli Hill (bataille)
- [Q97654681](https://www.wikidata.org/wiki/Q97654681) 1994 killing of Belgian Blue Helmets (bataille)
- [Q124250126](https://www.wikidata.org/wiki/Q124250126) Battle of Danki (bataille)
- [Q109415060](https://www.wikidata.org/wiki/Q109415060) Battle of Shenchuan (bataille)
- [Q25476412](https://www.wikidata.org/wiki/Q25476412) Battle of Ming Sha (bataille)
- [Q28414730](https://www.wikidata.org/wiki/Q28414730) Battle of Mangshan (bataille)
- [Q726485](https://www.wikidata.org/wiki/Q726485) bataille des Monts Altai (bataille)
- [Q3271565](https://www.wikidata.org/wiki/Q3271565) bataille de Baideng (bataille)
- [Q2564664](https://www.wikidata.org/wiki/Q2564664) guerre du Bhoutan (bataille)
- [Q17061807](https://www.wikidata.org/wiki/Q17061807) bataille de Tōzan (bataille)
- [Q139547106](https://www.wikidata.org/wiki/Q139547106) Battle of Salut (bataille)
- [Q3434134](https://www.wikidata.org/wiki/Q3434134) Battle of Hyrba (bataille)
- [Q111758784](https://www.wikidata.org/wiki/Q111758784) Battle of Nong Sarai (bataille)
- [Q9385673](https://www.wikidata.org/wiki/Q9385673) Battle of Barari Ghat (bataille)
- [Q12186268](https://www.wikidata.org/wiki/Q12186268) Battle of Migdol (bataille)
- [Q624525](https://www.wikidata.org/wiki/Q624525) bataille de Busan (bataille)
- [Q626280](https://www.wikidata.org/wiki/Q626280) bataille de Jeokjinpo (bataille)
- [Q4871190](https://www.wikidata.org/wiki/Q4871190) bataille de Happo (bataille)
- [Q11265054](https://www.wikidata.org/wiki/Q11265054) bataille de Yulpo (bataille)
- [Q12598161](https://www.wikidata.org/wiki/Q12598161) Battle of Hekihazu (bataille)
- [Q12606514](https://www.wikidata.org/wiki/Q12606514) Battle of Eoranpo (bataille)
- [Q16262252](https://www.wikidata.org/wiki/Q16262252) Battle of Chobayashiura (bataille)
- [Q16262364](https://www.wikidata.org/wiki/Q16262364) Battle of Hwajungumi (bataille)
- [Q118255738](https://www.wikidata.org/wiki/Q118255738) Battle of Michni (bataille)
- [Q2890241](https://www.wikidata.org/wiki/Q2890241) bataille de Tourane (bataille)
- [Q4872549](https://www.wikidata.org/wiki/Q4872549) Battle of Thuận An (bataille)
- [Q96102654](https://www.wikidata.org/wiki/Q96102654) bataille d'Angolpo (bataille)
- [Q12948140](https://www.wikidata.org/wiki/Q12948140) Battle of Hiritum (bataille)
- [Q142564234](https://www.wikidata.org/wiki/Q142564234) Timnaʿ (bataille)
- [Q141302792](https://www.wikidata.org/wiki/Q141302792) Siege of Halzawum (bataille)
- [Q1374114](https://www.wikidata.org/wiki/Q1374114) bataille d'Artah (bataille)
- [Q6399256](https://www.wikidata.org/wiki/Q6399256) bataille des sables de Qalaqaldjit (bataille)
- [Q61984210](https://www.wikidata.org/wiki/Q61984210) bataille du mont Negrón (bataille)
- [Q61984258](https://www.wikidata.org/wiki/Q61984258) Combat de Samsa (bataille)
- [Q107349282](https://www.wikidata.org/wiki/Q107349282) bataille d'Agueddin (bataille)
- [Q68169717](https://www.wikidata.org/wiki/Q68169717) Hashimiyya (lieu)
- [Q7856199](https://www.wikidata.org/wiki/Q7856199) Fîrouz-Kôh (lieu)
- [Q477152](https://www.wikidata.org/wiki/Q477152) Saraï (lieu)
- [Q1061338](https://www.wikidata.org/wiki/Q1061338) Sarai Berke (lieu)
- [Q3342340](https://www.wikidata.org/wiki/Q3342340) Njimi (lieu)
- [Q98972377](https://www.wikidata.org/wiki/Q98972377) Al-Ahsa (lieu)
- [Q110800198](https://www.wikidata.org/wiki/Q110800198) Chanderkot (lieu)
- [Q26201348](https://www.wikidata.org/wiki/Q26201348) Bahla (lieu)
- [Q4494881](https://www.wikidata.org/wiki/Q4494881) Khakan-Kimak (lieu)
- [Q4200095](https://www.wikidata.org/wiki/Q4200095) Imakia (lieu)
- [Q21711493](https://www.wikidata.org/wiki/Q21711493) Christiania (lieu)
- [Q651082](https://www.wikidata.org/wiki/Q651082) Balanjar (lieu)
- [Q1131299](https://www.wikidata.org/wiki/Q1131299) Veligrad (lieu)
- [Q4070999](https://www.wikidata.org/wiki/Q4070999) Arshakavan (lieu)
- [Q16373727](https://www.wikidata.org/wiki/Q16373727) Q16373727 (lieu)
- [Q97232627](https://www.wikidata.org/wiki/Q97232627) Partav (lieu)
- [Q6647173](https://www.wikidata.org/wiki/Q6647173) Visoko during the Middle Ages (lieu)
- [Q7094482](https://www.wikidata.org/wiki/Q7094482) Onondaga (lieu)
- [Q9672118](https://www.wikidata.org/wiki/Q9672118) Caculo Cabaça (lieu)
- [Q24841127](https://www.wikidata.org/wiki/Q24841127) Nanjing Fu (lieu)
- [Q28409755](https://www.wikidata.org/wiki/Q28409755) Chanyu Ting (lieu)
- [Q10547291](https://www.wikidata.org/wiki/Q10547291) Liaoyang Fu (lieu)
- [Q10934176](https://www.wikidata.org/wiki/Q10934176) Datong Fu (lieu)
- [Q7511898](https://www.wikidata.org/wiki/Q7511898) Sigal (lieu)
- [Q1194737](https://www.wikidata.org/wiki/Q1194737) Ekallâtum (lieu)
- [Q15900973](https://www.wikidata.org/wiki/Q15900973) Panyu County (lieu)
- [Q12593333](https://www.wikidata.org/wiki/Q12593333) Dongmosan (lieu)
- [Q10567415](https://www.wikidata.org/wiki/Q10567415) Donggyeong Yongwonbu (lieu)
- [Q9433543](https://www.wikidata.org/wiki/Q9433543) Yecheng (lieu)
- [Q3563897](https://www.wikidata.org/wiki/Q3563897) Vyadhapura (lieu)
- [Q10883404](https://www.wikidata.org/wiki/Q10883404) Bo (lieu)
- [Q10924349](https://www.wikidata.org/wiki/Q10924349) Ao (lieu)
- [Q10825974](https://www.wikidata.org/wiki/Q10825974) Thăng Long (lieu)
- [Q5865090](https://www.wikidata.org/wiki/Q5865090) Kapisi (lieu)
- [Q3177676](https://www.wikidata.org/wiki/Q3177676) royaume de Pajajaran (lieu)
- [Q12489930](https://www.wikidata.org/wiki/Q12489930) Kawali (lieu)
- [Q704133](https://www.wikidata.org/wiki/Q704133) Asadal (lieu)
- [Q7967865](https://www.wikidata.org/wiki/Q7967865) Wanggeom-seong (lieu)
- [Q97368681](https://www.wikidata.org/wiki/Q97368681) Mamratipura (lieu)
- [Q1021662](https://www.wikidata.org/wiki/Q1021662) Gibéa (lieu)
- [Q12184223](https://www.wikidata.org/wiki/Q12184223) El Baten (lieu)
- [Q3446210](https://www.wikidata.org/wiki/Q3446210) royaume de Pampelune (lieu)
- [Q3960268](https://www.wikidata.org/wiki/Q3960268) Siffin (lieu)
- [Q31306343](https://www.wikidata.org/wiki/Q31306343) Ajnadayn (lieu)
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
- [Q130317010](https://www.wikidata.org/wiki/Q130317010) Vashlovani (lieu)
- [Q31283610](https://www.wikidata.org/wiki/Q31283610) Philomélion (lieu)
- [Q2640598](https://www.wikidata.org/wiki/Q2640598) Kabardie (lieu)
- [Q18923505](https://www.wikidata.org/wiki/Q18923505) Plaine de la Medjana (lieu)
- [Q6745731](https://www.wikidata.org/wiki/Q6745731) Mamluk rule in Iraq (lieu)
- [Q20536520](https://www.wikidata.org/wiki/Q20536520) Zirabulak mountains (lieu)
- [Q6125942](https://www.wikidata.org/wiki/Q6125942) Jalalabad–Kabul Road (lieu)
- [Q97293021](https://www.wikidata.org/wiki/Q97293021) Huraymila (lieu)
- [Q28221116](https://www.wikidata.org/wiki/Q28221116) Ras el-Khanfra (lieu)
- [Q5330386](https://www.wikidata.org/wiki/Q5330386) Eastern Province, Afghanistan (lieu)
- [Q1726431](https://www.wikidata.org/wiki/Q1726431) ligne fortifiée du Nord-Caucase (lieu)
- [Q125696445](https://www.wikidata.org/wiki/Q125696445) Jemulpo (lieu)
- [Q134699218](https://www.wikidata.org/wiki/Q134699218) Pianoereno (lieu)
- [Q4207835](https://www.wikidata.org/wiki/Q4207835) ouïezd de Kazan (lieu)
- [Q11822329](https://www.wikidata.org/wiki/Q11822329) Eastern Poland (lieu)
- [Q1227090](https://www.wikidata.org/wiki/Q1227090) Diospontus (lieu)
- [Q3881792](https://www.wikidata.org/wiki/Q3881792) Olivento (lieu)
- [Q48868408](https://www.wikidata.org/wiki/Q48868408) Sisauranon (lieu)
- [Q115657389](https://www.wikidata.org/wiki/Q115657389) Anglon (lieu)
- [Q15640498](https://www.wikidata.org/wiki/Q15640498) Salnitsa (lieu)
- [Q81923050](https://www.wikidata.org/wiki/Q81923050) Sergiopolis (lieu)
- [Q20973098](https://www.wikidata.org/wiki/Q20973098) Vogastisburg (lieu)
- [Q2335316](https://www.wikidata.org/wiki/Q2335316) saillant d'Ypres (lieu)
- [Q46558295](https://www.wikidata.org/wiki/Q46558295) bassin de la Marne (lieu)
- [Q109397125](https://www.wikidata.org/wiki/Q109397125) Adibo (lieu)
- [Q602858](https://www.wikidata.org/wiki/Q602858) Roliça (lieu)
- [Q9700095](https://www.wikidata.org/wiki/Q9700095) Q9700095 (lieu)
- [Q12243994](https://www.wikidata.org/wiki/Q12243994) délégation de Majel Bel Abbès (lieu)
- [Q11923206](https://www.wikidata.org/wiki/Q11923206) Fréteval (lieu)
- [Q16371589](https://www.wikidata.org/wiki/Q16371589) Artogerassa (lieu)
- [Q79315682](https://www.wikidata.org/wiki/Q79315682) Voskha (lieu)
- [Q105908852](https://www.wikidata.org/wiki/Q105908852) unparished part of Castle Point (lieu)
- [Q106681054](https://www.wikidata.org/wiki/Q106681054) Arest (lieu)
- [Q13052814](https://www.wikidata.org/wiki/Q13052814) Yerevyal (lieu)
- [Q21957440](https://www.wikidata.org/wiki/Q21957440) Kedouktos (lieu)
- [Q11828327](https://www.wikidata.org/wiki/Q11828327) Warsaw Przedmoście (lieu)
- [Q3466592](https://www.wikidata.org/wiki/Q3466592) Arakere (lieu)
- [Q23838087](https://www.wikidata.org/wiki/Q23838087) site de la bataille de Great Bridge (lieu)
- [Q38610](https://www.wikidata.org/wiki/Q38610) dominion de Terre-Neuve (lieu)
- [Q20963720](https://www.wikidata.org/wiki/Q20963720) Alentejo (lieu)
- [Q6146251](https://www.wikidata.org/wiki/Q6146251) ligne Jamestown (lieu)
- [Q7451494](https://www.wikidata.org/wiki/Q7451494) Seobuksan (lieu)
- [Q7075429](https://www.wikidata.org/wiki/Q7075429) Observation Post Bari Alai (lieu)
- [Q4465103](https://www.wikidata.org/wiki/Q4465103) Tulgas (lieu)
- [Q16205112](https://www.wikidata.org/wiki/Q16205112) Shah-i-Kot Valley (lieu)
- [Q12586497](https://www.wikidata.org/wiki/Q12586497) Kumsong County (lieu)
- [Q6672777](https://www.wikidata.org/wiki/Q6672777) Province de Long Khánh (lieu)
- [Q19840068](https://www.wikidata.org/wiki/Q19840068) Duc Lap Camp (lieu)
- [Q6094009](https://www.wikidata.org/wiki/Q6094009) Qartayannat al-Halfa (lieu)
- [Q30966037](https://www.wikidata.org/wiki/Q30966037) Nizhatyna nyva (lieu)
- [Q4420036](https://www.wikidata.org/wiki/Q4420036) Singapour dans les Établissements des détroits (lieu)
- [Q85764834](https://www.wikidata.org/wiki/Q85764834) Gumburka Cagaare (lieu)
- [Q104830752](https://www.wikidata.org/wiki/Q104830752) Magacley (lieu)
- [Q10334820](https://www.wikidata.org/wiki/Q10334820) Môngua (lieu)
- [Q6799844](https://www.wikidata.org/wiki/Q6799844) Dembos (lieu)
- [Q40632742](https://www.wikidata.org/wiki/Q40632742) Arakan (lieu)
- [Q10323094](https://www.wikidata.org/wiki/Q10323094) Magul (lieu)
- [Q9698023](https://www.wikidata.org/wiki/Q9698023) Q9698023 (lieu)
- [Q136498596](https://www.wikidata.org/wiki/Q136498596) Ellendun (lieu)
- [Q31194085](https://www.wikidata.org/wiki/Q31194085) Q31194085 (lieu)
- [Q65289116](https://www.wikidata.org/wiki/Q65289116) Digomi Plain (lieu)
- [Q12865033](https://www.wikidata.org/wiki/Q12865033) Q12865033 (lieu)
- [Q124799769](https://www.wikidata.org/wiki/Q124799769) Samadlo (lieu)
- [Q12869888](https://www.wikidata.org/wiki/Q12869888) Partskhisi (lieu)
- [Q12870872](https://www.wikidata.org/wiki/Q12870872) Q12870872 (lieu)
- [Q4164042](https://www.wikidata.org/wiki/Q4164042) comté de Xiangshan (lieu)
- [Q3079884](https://www.wikidata.org/wiki/Q3079884) Fouladou (lieu)
- [Q96898380](https://www.wikidata.org/wiki/Q96898380) Q96898380 (lieu)
- [Q7685484](https://www.wikidata.org/wiki/Q7685484) Tarapacá (lieu)
- [Q5719242](https://www.wikidata.org/wiki/Q5719242) Barahona (lieu)
- [Q252165](https://www.wikidata.org/wiki/Q252165) Reynogüelén (lieu)
- [Q1514139](https://www.wikidata.org/wiki/Q1514139) Germanie première (lieu)
- [Q4673417](https://www.wikidata.org/wiki/Q4673417) Achaidh Leithdeircc (lieu)
- [Q10752474](https://www.wikidata.org/wiki/Q10752474) Idistaviso (lieu)
- [Q6160090](https://www.wikidata.org/wiki/Q6160090) Vellica (lieu)
- [Q113426958](https://www.wikidata.org/wiki/Q113426958) Endagabatan (lieu)
- [Q114153044](https://www.wikidata.org/wiki/Q114153044) Adal (lieu)
- [Q3032736](https://www.wikidata.org/wiki/Q3032736) Djahy (lieu)
- [Q180179](https://www.wikidata.org/wiki/Q180179) Gaugamèle (lieu)
- [Q49127307](https://www.wikidata.org/wiki/Q49127307) Élassa (lieu)
- [Q6604394](https://www.wikidata.org/wiki/Q6604394) Lébone (lieu)
- [Q669814](https://www.wikidata.org/wiki/Q669814) Sittacène (lieu)
- [Q11939048](https://www.wikidata.org/wiki/Q11939048) Numistro (lieu)
- [Q135643324](https://www.wikidata.org/wiki/Q135643324) Kesse (lieu)
- [Q11913408](https://www.wikidata.org/wiki/Q11913408) Celtiberia (lieu)
- [Q5694697](https://www.wikidata.org/wiki/Q5694697) Western Andalusia (lieu)
- [Q11911076](https://www.wikidata.org/wiki/Q11911076) Campi Veteres (lieu)
- [Q98136975](https://www.wikidata.org/wiki/Q98136975) forteresse de Muluccha (lieu)
- [Q1779996](https://www.wikidata.org/wiki/Q1779996) Haute Macédoine (lieu)
- [Q29652015](https://www.wikidata.org/wiki/Q29652015) Pallantia (lieu)
- [Q16541559](https://www.wikidata.org/wiki/Q16541559) Dur-Athara (lieu)
- [Q933397](https://www.wikidata.org/wiki/Q933397) Crinisus (lieu)
- [Q11682515](https://www.wikidata.org/wiki/Q11682515) Hiritum (lieu)
- [Q105392316](https://www.wikidata.org/wiki/Q105392316) Narnia (lieu)
- [Q695728](https://www.wikidata.org/wiki/Q695728) Tuscie (lieu)
- [Q11660730](https://www.wikidata.org/wiki/Q11660730) Lingzhou (lieu)
- [Q15923520](https://www.wikidata.org/wiki/Q15923520) Q15923520 (lieu)
- [Q12590340](https://www.wikidata.org/wiki/Q12590340) Q12590340 (lieu)
- [Q7809086](https://www.wikidata.org/wiki/Q7809086) Tirah (lieu)
- [Q3508141](https://www.wikidata.org/wiki/Q3508141) Hyrba (lieu)
- [Q1373687](https://www.wikidata.org/wiki/Q1373687) Eucratidia (lieu)
- [Q136032782](https://www.wikidata.org/wiki/Q136032782) Busanpo (lieu)
- [Q16182617](https://www.wikidata.org/wiki/Q16182617) Jangnim-dong (lieu)
- [Q16262251](https://www.wikidata.org/wiki/Q16262251) Chilcheonnyang Strait (lieu)
- [Q16180832](https://www.wikidata.org/wiki/Q16180832) Gyeonnaeryang (lieu)
- [Q3205627](https://www.wikidata.org/wiki/Q3205627) Eruandhuni (lieu)
- [Q1429935](https://www.wikidata.org/wiki/Q1429935) Arabie du Sud (lieu)
- [Q2864770](https://www.wikidata.org/wiki/Q2864770) Artah (lieu)

## Images introuvables sur Commons

- [Q856361](https://www.wikidata.org/wiki/Q856361) : « Shaybani ger.jpg »
- [Q620765](https://www.wikidata.org/wiki/Q620765) : « لوديا.jpg »
- [Q16014682](https://www.wikidata.org/wiki/Q16014682) : « Быллым.jpg »
