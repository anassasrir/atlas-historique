# Données à vérifier — atlas européen, étape 2 (monuments et routes, avec les Amériques)

Format et statuts : voir [README.md](README.md). Plans : `docs/plans/2026-12-18-atlas-europeen.md` et `docs/plans/2026-12-18-atlas-ameriques.md` (dépôt docs).

### AV-E-2-001 — Monuments d'Europe et des Amériques

- **Entité :** `data/curated/monuments.csv`, lignes `european` et `americas`.
- **Choix :** une sélection subjective de monuments connus, avec au moins un par grande région. Ce n'est pas un classement.
- **Méthode :** nom, position et image viennent de Wikidata. L'année est saisie à la main quand Wikidata n'en a pas, ou donne un siècle ou une date trompeuse.
- **Quelle année :** le début de la construction visible aujourd'hui, ou la consécration quand le début n'est pas connu. Pour un site occupé longtemps, l'année approximative de son apogée ou de son monument principal.
- **Dates approximatives :** notées « ~600 », affichées « vers 600 ». Les plus incertaines :
  - Skellig Michael, Rila, Boyana, Turku ;
  - Uxmal, Kuélap, Mitla, Huaca del Sol, lignes de Nazca, Serpent Mound (le débat va de 300 av. J.-C. à 1070) ;
  - Coricancha et Sacsayhuamán, attribués au règne de Pachacutec.
- **Partagés :** 12 monuments de l'atlas musulman sont aussi dans l'atlas européen (Alhambra, Sainte-Sophie, mosquée de Cordoue…).
- **Ce qui trancherait :** la notice de l'UNESCO ou une monographie, monument par monument.
- **Statut :** à vérifier

### AV-E-2-002 — Routes commerciales d'Europe et des Amériques

- **Entité :** `data/curated/trade-routes.yaml`, routes avec le champ `spheres`.
- **Méthode :** la même que pour l'atlas musulman (AV-3-021) : étapes principales placées à la main, dates arrondies, une source au moins par route. Les points de passage en mer sont calculés pour éviter les terres ; ils ne suivent pas un journal de bord.
- **À confirmer :**
  - route de la turquoise : l'échange est attesté, son itinéraire ne l'est pas ;
  - route maya : le cabotage autour du Yucatán est attesté, les escales sont choisies ;
  - dates de début et de fin, surtout pour les pèlerinages.
- **Traite atlantique :** deux tracés seulement, sur des dizaines de routes. Le mot « esclaves » dans les échanges désigne des personnes déportées.
- **Galion de Manille :** coupé au bord de la carte des Amériques.
- **Sources :** ouvrages saisis à la main ; les pages précises n'ont pas été relues.
- **Statut :** à vérifier
