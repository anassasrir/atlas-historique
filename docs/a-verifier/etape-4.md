# Données à vérifier — étape 4 (pages complètes)

Format et statuts : voir [README.md](README.md). Les pages de l'étape 4 sont générées à partir des fichiers de la carte (décision 0007 du dépôt `projects-docs`) : leurs défauts viennent surtout des données de la carte ou des règles de calcul ci-dessous.

### AV-4-001 — Dynasties contemporaines d'une page de dynastie

- **Entité :** plusieurs (colonne « Dynasties contemporaines »)
- **Constat :** les 8 dynasties retenues sont celles qui ont la plus longue période commune. Les grands États durables (califat abbasside, Ottomans) reviennent donc partout, même loin de la dynastie : Chirvan ou Qarmates pour les Almoravides, plutôt que les taïfas, les Zirides ou les royaumes chrétiens voisins.
- **Ce qui trancherait :** décision éditoriale. Une alternative serait de mêler durée commune et proximité (formes voisines sur la carte).
- **Action :** règle simple pour l'instant ; à revoir avec l'utilisateur.
- **Statut :** à vérifier

### AV-4-002 — Succession des pouvoirs d'une ville avant sa fondation

- **Entité :** plusieurs (section « Succession des pouvoirs » des pages de ville)
- **Constat :** la succession vient des formes datées qui contiennent le point de la ville. Elle commence donc parfois avant la fondation de la ville (Marrakech, fondée vers 1070, « tenue » par le califat omeyyade dès 692). Elle saute aussi les États sans frontière connue (Maghraouas et Banou Ifren, Berghouata), qui n'ont qu'un repère ou une zone reconstituée.
- **Ce qui trancherait :** date de fondation de chaque ville (Wikidata P571), et ajout des zones reconstituées (décision 0006) au calcul.
- **Action :** une note sous la liste le signale ; filtrer par date de fondation à l'étape 4d.
- **Statut :** à vérifier

### AV-4-003 — Personnages contemporains d'une page de personnage

- **Entité :** plusieurs (colonne « Personnages contemporains »)
- **Constat :** les 8 personnages retenus ont au moins 10 ans de vie commune avec le personnage de la page, les plus connus d'abord (nombre d'éditions de Wikipédia). Ils peuvent venir de régions éloignées : Zheng He ou Ulugh Beg pour Ibn Khaldoun.
- **Ce qui trancherait :** décision éditoriale (même dynastie, même domaine ou même région d'abord ?).
- **Action :** règle simple pour l'instant.
- **Statut :** à vérifier

### AV-4-004 — Territoire d'une bataille

- **Entité :** plusieurs (ligne « Territoire » des pages de bataille)
- **Constat :** l'État indiqué est celui dont la forme contient le lieu de la bataille cette année-là (la plus petite forme s'il y en a plusieurs). Une bataille de frontière peut tomber chez l'adversaire ou hors de tout État si la forme est grossière, et une bataille navale tombe en mer (« hors des États de l'atlas »).
- **Ce qui trancherait :** les belligérants de Wikidata (P710), déjà affichés.
- **Action :** donnée indicative, présentée comme « Territoire » et non comme vainqueur ou belligérant.
- **Statut :** à vérifier

### AV-4-005 — Références académiques des pages (étape 4d)

- **Entité :** plusieurs (section « Sources et références »)
- **Constat :** les pages ne citent encore que Wikipédia, Cliopatria et la page des sources. La spécification prévoit un second bloc « Ouvrages et chroniques d'historiens » (Ibn Khaldoun, Tabari, Ibn al-Athir, Bosworth, Kennedy…) avec l'emplacement précis, et l'encadré « Débats historiographiques » tiré de `disputes`.
- **Ce qui trancherait :** saisie à la main, ouvrage en main (aucun texte généré), par l'utilisateur ou un contributeur.
- **Action :** non commencé. Les références ne seront jamais générées automatiquement.
- **Statut :** à vérifier
