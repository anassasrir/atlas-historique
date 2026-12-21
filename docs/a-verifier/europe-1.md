# Données à vérifier — atlas européen, étape 1 (registre et territoires)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-18-atlas-europeen.md` (dépôt docs).

### AV-E-1-001 — Registre européen tiré de Cliopatria (520 États)

- **Entité :** `data/curated/polities.csv`, lignes « ajout atlas européen ».
- **Méthode :**
  - sont retenues les formes Cliopatria de type POLITY, de 476 à aujourd'hui, qui couvrent au moins une case d'un degré de terres européennes (centre de la case) ;
  - le cadre va de l'Atlantique à l'Oural, Anatolie et Caucase compris ;
  - en sont exclus le Maghreb, la Syrie et l'Iran, et, à l'est de la Caspienne, tout ce qui est au-delà du fleuve Oural ;
  - une forme de moins de 12 000 km² compte aussi si le centre de son emprise est dans le cadre (micro-États, villes libres).
- **Identifiants et noms :** identifiant Wikidata donné par Cliopatria ; noms FR/EN/AR tirés de Wikidata ; slug tiré du nom français.
- **Type** (`subtype`) : déduit du nom anglais (royaume, duché, comté…). Il n'est pas affiché.
- **Exclus, et restés en voisins gris :**
  - mouvements armés et insurrections : nationalistes italiens, hongrois et espagnols, Polonais de 1830, partisans yougoslaves, forces armées polonaises de 1918, insurrection de Nalyvaïko, huguenots, Zélotes de Thessalonique, Confédération irlandaise, Catalogne de 1640 ;
  - partis d'une guerre de succession : Pologne pro-suédoise, Espagne pro-Habsbourg ;
  - occupations et zones contestées, traitées à part selon la décision 0005 : territoires occupés par la Russie, Chypre du Nord, république tchétchène, « condominium » de Chypre, moudjahidines syriens.
- **Ce qui trancherait :**
  - une relecture de la liste, surtout des petits États (villes libres, comtés catalans, royaumes gallois) et des peuples (« Viking settlements », Avars, Magyars, Bretons insulaires) ;
  - le découpage de la Suède : Cliopatria la divise en périodes, chacune avec un élément Wikidata différent.
- **Statut :** à vérifier

### AV-E-1-002 — Noms corrigés à la main (24 entrées)

- **Entité :** `data/curated/overrides.yaml`, section `names`, entrées « Atlas européen ».
- **Constat :**
  - Cliopatria renvoie pour 10 États à un élément Wikidata d'histoire ou de période : « histoire de la Suède (1523-1611) », « ère de la Liberté », « histoire de l'Autriche », etc. ;
  - 14 autres éléments n'ont pas de libellé français.
- **Action :** nom donné en français, en anglais et en arabe, d'après le nom Cliopatria (exemple : Royaume de Suède (ère de la Liberté)).
- **Ce qui trancherait :** une relecture des noms arabes, translittérés à la main (Terebovlia, Koknese, Bytom…).
- **Statut :** à vérifier

### AV-E-1-003 — Ères de la frise européenne

- **Entité :** `src/atlases/eras.ts` (`europeen`), messages `eras.europeen` et `erasShort.europeen`.
- **Découpage :** périodisation usuelle (Le Goff, Braudel) :
  - 476 : fin de l'Empire romain d'Occident ;
  - 751 : sacre de Pépin le Bref ;
  - 987 : avènement d'Hugues Capet ;
  - 1300 ;
  - 1492 ;
  - 1648 : traités de Westphalie ;
  - 1789 ;
  - 1914 ;
  - 1991 : fin de l'URSS.
- **Ce qui trancherait :** le choix des césures, centré sur l'Europe occidentale. 987 et 1300 sont des repères français et italiens. L'Europe orientale suivrait plutôt 1054, 1240 et 1453.
- **Statut :** à vérifier

### AV-E-1-004 — Dynasties musulmanes aussi dans l'atlas européen

- **Entité :** sphère `european` ajoutée à 29 dynasties du registre, celles qui tiennent au moins trois cases de terres européennes, d'Anatolie ou du Caucase :
  - califats : rashidun, omeyyades, abbassides ;
  - dynasties d'Iran et de Mésopotamie : bouyides, hamdanides, sajides, uqaylides, zengides, ayyoubides ;
  - Turcs et Mongols : seldjoukides, khwarazmchahs, ilkhanat, timourides, tchoupanides, djalayirides, Qara Qoyunlu, Aq Qoyunlu ;
  - beyliks d'Anatolie : sultanat de Roum, danichmendides, hamidides, isfendiyarides, germiyanides, karamanides, saroukhanides, Tekke ;
  - Caucase et Iran moderne : chirvanchahs, safavides, afcharides, qadjars.
- **Écartés, bien qu'ils touchent le cadre :**
  - Kazakhstan et khanat kazakh (rive droite de l'Oural) ;
  - khanat de Sibir ;
  - Iran contemporain, Pahlavi et Zand (Azerbaïdjan iranien) ;
  - Mamelouks (Cilicie).
- **Ce qui trancherait :** le seuil de trois cases.
- **Statut :** à vérifier

### AV-E-1-005 — Personnalités modernes d'Europe

- **Entité :** 437 lignes de `data/curated/regional-figures.csv` (de 1850 à aujourd'hui)
- **Méthode et règle du domaine « Crime et justice » :** les mêmes que pour les Amériques (AV-A-1-010).
- **Rattachement :** à l'État de l'époque plutôt qu'au pays actuel. Marc Chagall et Lessia Oukraïnka sont dans l'Empire russe, Ivo Andrić en Yougoslavie, Nikola Tesla en Autriche-Hongrie, Andreï Tarkovski en Union soviétique.
- **À confirmer :**
  - personnes à cheval sur deux États (Kundera, Mère Teresa, Garry Kasparov) : un seul rattachement est possible aujourd'hui ;
  - artistes rattachés au pays de leur carrière plutôt que de leur naissance (Mark Rothko et Emmanuel Levinas sont laissés à leur pays de naissance).
- **Sources :** ouvrage de référence général, Wikipédia pour les moins connus ; l'article précis n'a pas été relu.
- **Ce qui trancherait :** une relecture par pays, et la possibilité de plusieurs rattachements par personne.
- **Statut :** à vérifier
