# Données à vérifier — atlas européen, étape 5 (noms arabes)

Format et statuts : voir [README.md](README.md).

### AV-E-5-001 — Noms arabes saisis à la main

- **Entité :** 107 États dans `data/curated/overrides.yaml`, et 145 villes, monuments et personnages dans `data/curated/entity-names.csv` (trois atlas).
- **Constat :** Wikidata n'a pas de libellé arabe ; la version arabe affichait le nom anglais.
- **Méthode :** traduction du titre (إمارة, دوقية, كونتية…) et translittération du nom propre.
- **Autre changement :** « Testament de Boleslas III Bouche-Torse » devient « Pologne morcelée (testament de Boleslas III) ». L'élément Wikidata désigne le document, la carte montre le pays.
- **Ce qui trancherait :** une relecture par un arabophone, atlas par atlas.
- **Statut :** à vérifier

### AV-E-5-002 — Batailles nommées en arabe par règle

- **Entité :** `scripts/etl/map/names.ts`.
- **Méthode :** « Siege of Raqqa » donne « حصار الرقة » quand le lieu a un nom arabe sur Wikidata. Un nom anglais porté par deux lieux est écarté.
- **Reste :** les batailles dont le lieu n'a pas de nom arabe gardent leur nom anglais.
- **À confirmer :** « capture » et « conquest » sont tous deux rendus par « الاستيلاء على », plus neutre que « فتح ».
- **Statut :** à vérifier
