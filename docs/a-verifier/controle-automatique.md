# Contrôle automatique des données

Rapport produit par `pnpm etl:check` à partir de `data/build/`. Ne pas modifier à la main :
le relancer après le pipeline. Les cas relus à la main sont dans les fichiers `etape-N.md`.

## Bilan

- Manques bloquants (dynasties témoins) : aucun
- Dynasties : 286, souverains : 1676, batailles et sièges : 2068, lieux : 1621
- Dates disputées : 102
- Dynasties aux formes prolongées après leur date de fin : 91
- Sans résumé Wikipédia : 436 entités (FR 1858, EN 662, AR 1723)
- Sans nom français : 146 souverains, 1016 batailles, 202 lieux
- Sans nom arabe : 90 souverains, 1128 batailles, 368 lieux
- Sans position : 150 batailles et lieux
- Images introuvables sur Commons : 2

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
| empire-du-mali | oui | 8 | 1 | oui | oui | oui |  |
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
| khanat-de-kokand |  | 12 | 1 | oui | oui | oui |  |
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

## Formes prolongées après la date de fin

Formes de Cliopatria qui dépassent la date de fin retenue (AV-3-009) : gardées pour ne pas laisser de trou, mais atténuées sur la carte avec une mention au survol (sauf phases tardives de `data/curated/late-phases.csv`). Un écart de plus de 25 ans figure aussi dans les dates disputées.

| Dynastie | Fin retenue | Fin des formes | Formes signalées |
| --- | --- | --- | --- |
| abbassides | 1258 | 1259 | 1 |
| aghlabides | 909 | 910 | 1 |
| alides-du-tabaristan | 928 | 935 | 1 |
| almoravides | 1147 | 1151 | 1 |
| aq-qoyunlu | 1508 | 1511 | 1 |
| aydinides | 1426 | 1428 | 1 |
| bahrein-et-dependances | 1971 | 1972 | 2 |
| berghouata | 1058 | 1065 | 1 |
| califat-de-cordoue | 1031 | 1033 | 1 |
| califat-de-sokoto | 1903 | 1904 | 1 |
| danichmendides | 1178 | 1187 | 1 |
| djalayirides | 1432 | 1439 | 1 |
| emirat-de-cordoue | 929 | 935 | 1 |
| emirat-de-diriyah | 1818 | 1819 | 1 |
| emirat-de-nekor | 1019 | 1027 | 1 |
| emirat-de-sicile | 1091 | 1093 | 1 |
| emirat-du-nejd | 1891 | 1904 | 2 |
| emirat-islamique-d-afghanistan | 2001 | 2005 | 1 |
| empire-du-ouaddai | 1909 | 1910 | 1 |
| empire-durrani | 1826 | 1845 | 3 |
| etats-de-la-treve | 1971 | 1972 | 1 |
| federation-arabe | 1958 | 1959 | 1 |
| germiyanides | 1429 | 1439 | 1 |
| ghaznevides | 1187 | 1209 | 2 |
| hamdanides | 1004 | 1009 | 1 |
| horde-nogai | 1634 | 1737 | 9 |
| idrissides | 974 | 979 | 1 |
| ilkhanat | 1335 | 1343 | 1 |
| imamat-du-yemen | 1849 | 1869 | 1 |
| indjouides | 1357 | 1362 | 1 |
| isfendiyarides | 1461 | 1462 | 1 |
| jamahiriya-arabe-libyenne | 2011 | 2013 | 1 |
| jarwanides | 1417 | 1421 | 1 |
| kartides | 1381 | 1384 | 1 |
| khaljis | 1320 | 1325 | 1 |
| khanat-de-boukhara | 1785 | 1787 | 1 |
| khwarazmchahs | 1231 | 1235 | 1 |
| lodis | 1526 | 1528 | 1 |
| mamelouks | 1517 | 1518 | 1 |
| mamelouks-de-delhi | 1290 | 1293 | 1 |
| merinides | 1465 | 1467 | 1 |
| moghols | 1857 | 1858 | 1 |
| muzaffarides | 1393 | 1394 | 1 |
| najahides | 1158 | 1168 | 1 |
| nawabs-du-bengale | 1757 | 1761 | 1 |
| omeyyades | 750 | 756 | 2 |
| ottomans | 1922 | 1923 | 1 |
| pahang | 1881 | 1889 | 1 |
| rashidun | 661 | 665 | 1 |
| rassoulides | 1454 | 1458 | 1 |
| regence-d-alger | 1830 | 1845 | 4 |
| republique-arabe-unie | 1971 | 1972 | 1 |
| republique-du-turkestan-oriental | 1946 | 1949 | 1 |
| rostemides | 909 | 910 | 1 |
| royaume-mutawakkilite-du-yemen | 1970 | 1972 | 1 |
| saadiens | 1659 | 1669 | 1 |
| safavides | 1736 | 1737 | 1 |
| sajides | 929 | 935 | 1 |
| sammas | 1520 | 1525 | 1 |
| sarbedariens | 1381 | 1394 | 2 |
| saroukhanides | 1412 | 1414 | 1 |
| sayyides-de-delhi | 1451 | 1452 | 1 |
| seldjoukides | 1194 | 1201 | 1 |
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
| taifa-de-cordoue | 1070 | 1071 | 1 |
| taifa-de-grenade | 1090 | 1093 | 1 |
| taifa-de-seville | 1091 | 1093 | 1 |
| taifa-de-tolede | 1085 | 1093 | 1 |
| taifa-de-valence | 1094 | 1098 | 1 |
| talpurs | 1843 | 1894 | 10 |
| tchoupanides | 1357 | 1362 | 1 |
| tekkeogullari | 1423 | 1428 | 1 |
| timourides | 1507 | 1511 | 1 |
| toulounides | 905 | 910 | 1 |
| troisieme-etat-saoudien | 1932 | 1935 | 1 |
| tughluqides | 1413 | 1414 | 1 |
| wattassides | 1554 | 1555 | 1 |
| yarubides | 1742 | 1743 | 1 |
| zengides | 1250 | 1259 | 1 |
| zirides | 1148 | 1151 | 1 |
| ziyadides | 1018 | 1138 | 5 |

## Batailles et lieux sans position

- [Q20386327](https://www.wikidata.org/wiki/Q20386327) bataille de Bajarwan (bataille)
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
- [Q131360015](https://www.wikidata.org/wiki/Q131360015) Battle of Burmi (bataille)
- [Q116345741](https://www.wikidata.org/wiki/Q116345741) bataille de Tednest (bataille)
- [Q135741959](https://www.wikidata.org/wiki/Q135741959) Battle of Sembulan (bataille)
- [Q108030121](https://www.wikidata.org/wiki/Q108030121) Siege of Hubat (bataille)
- [Q112871976](https://www.wikidata.org/wiki/Q112871976) Siege of Mukha (bataille)
- [Q114607967](https://www.wikidata.org/wiki/Q114607967) Battle of Hubat (bataille)
- [Q130317008](https://www.wikidata.org/wiki/Q130317008) Battle of Vashlovani (bataille)
- [Q119860554](https://www.wikidata.org/wiki/Q119860554) Battle of Bab al-Asfar (bataille)
- [Q126454822](https://www.wikidata.org/wiki/Q126454822) Battle of Nazira (bataille)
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
- [Q1374114](https://www.wikidata.org/wiki/Q1374114) bataille d'Artah (bataille)
- [Q61984210](https://www.wikidata.org/wiki/Q61984210) bataille du mont Negrón (bataille)
- [Q61984258](https://www.wikidata.org/wiki/Q61984258) Combat de Samsa (bataille)
- [Q107349282](https://www.wikidata.org/wiki/Q107349282) bataille d'Agueddin (bataille)
- [Q17182139](https://www.wikidata.org/wiki/Q17182139) Attack on Bari Alai (bataille)
- [Q68169717](https://www.wikidata.org/wiki/Q68169717) Hashimiyya (lieu)
- [Q7856199](https://www.wikidata.org/wiki/Q7856199) Fîrouz-Kôh (lieu)
- [Q477152](https://www.wikidata.org/wiki/Q477152) Saraï (lieu)
- [Q1061338](https://www.wikidata.org/wiki/Q1061338) Sarai Berke (lieu)
- [Q3342340](https://www.wikidata.org/wiki/Q3342340) Njimi (lieu)
- [Q98972377](https://www.wikidata.org/wiki/Q98972377) Al-Ahsa (lieu)
- [Q110800198](https://www.wikidata.org/wiki/Q110800198) Chanderkot (lieu)
- [Q26201348](https://www.wikidata.org/wiki/Q26201348) Bahla (lieu)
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
- [Q2864770](https://www.wikidata.org/wiki/Q2864770) Artah (lieu)
- [Q7075429](https://www.wikidata.org/wiki/Q7075429) Observation Post Bari Alai (lieu)

## Images introuvables sur Commons

- [Q856361](https://www.wikidata.org/wiki/Q856361) : « Shaybani ger.jpg »
- [Q16014682](https://www.wikidata.org/wiki/Q16014682) : « Быллым.jpg »
