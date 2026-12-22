# Données à vérifier — atlas du monde chrétien, étape 1 (ouverture)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-22-atlas-complet.md` (dépôt docs).

### AV-C-1-001 — États chrétiens : religion d'État d'après Wikidata, corrigée à la main

- **Entité :** `data/curated/religions.csv` (familles des religions), `data/curated/polity-religions.csv` (corrections), `scripts/etl/religions.ts`.
- **Règle :**
  - un État est dans l'atlas quand sa religion officielle (P3075), ou à défaut sa religion (P140), est chrétienne dans Wikidata ;
  - Wikidata y cite souvent les minorités, par exemple les chrétiens et les juifs des Hafsides. L'État n'est donc retenu que si toutes ses religions citées sont chrétiennes. L'État séculier et l'athéisme d'État ne comptent pas.
- **Familles :** 46 religions et Églises rangées comme chrétiennes. Leurs libellés viennent de Wikidata : catholicisme, orthodoxies, protestantismes, Églises des deux conciles (copte, syriaque, arménienne), nestorianisme, arianisme.
- **Corrections** (35 lignes, chacune avec une note) :
  - **ajouts datés**, où l'État n'entre dans l'atlas qu'à sa conversion : Empire romain (380), Arménie (301), Aksoum (330), Francs (496), Rus' de Kiev (988), Danemark (965), Suède (1008) ;
  - **ajouts sur toute la durée de l'État** : Écosse, Francies, Éthiopie, royaumes nubiens ;
  - **retraits** : peuples païens que Wikidata dit chrétiens (Magyars avant 1000, Frisons, Samogitiens, Lives, Caréliens), nations amérindiennes, Kaffa.
- **Résultat :** 201 États.
- **Limites :**
  - Wikidata ne date presque jamais la religion. Un État converti en cours d'existence et absent des corrections est compté chrétien dès sa fondation : principautés russes avant 988, Lituanie avant 1387 ;
  - les États séculiers d'aujourd'hui (France depuis 1905, États-Unis) ne sont pas dans l'atlas, qui suit la religion d'État et non la religion majoritaire ;
  - les premières communautés chrétiennes (Ier-IIIe siècles) n'apparaissent pas, faute d'État : la frise commence en 301.
- **Ce qui trancherait :** une relecture de la liste des 201 États, surtout des conversions à dater.
- **Statut :** à vérifier

### AV-C-1-002 — Ères de la frise chrétienne

- **Entité :** `src/atlases/eras.ts` (`chretien`), messages `eras.chretien` et `erasShort.chretien`.
- **Découpage :** césures usuelles de l'histoire du christianisme (Chadwick ; MacCulloch, _A History of Christianity_) :
  - Grégoire le Grand (590) ;
  - schisme de 1054 ;
  - Grand Schisme d'Occident (1378) ;
  - Réforme (1517) ;
  - traités de Westphalie (1648) ;
  - Révolution (1789) ;
  - Première Guerre mondiale (1914).
- Les césures sont surtout occidentales. Les Églises d'Orient, d'Éthiopie et de Nubie suivent d'autres rythmes.
- **Statut :** à vérifier

### AV-C-1-003 — Lieux de culte et autres calques

- **Monuments :** un monument dont la religion (P140 dans Wikidata) est chrétienne entre dans l'atlas (`placeReligions`). L'atlas en compte 65 : ceux de ces lieux de culte et ceux des États chrétiens.
- **Batailles** (3 028) et **routes** (toutes, cadre mondial) : celles des États de l'atlas, comme dans les autres atlas.
- **Constantinople :** le point de la ville tombe juste hors du tracé côtier de Cliopatria, dans tous les atlas. La Thrace et l'Anatolie byzantines sont couvertes, mais l'infobulle ne s'affiche pas sur la ville même.
- **Statut :** à vérifier
