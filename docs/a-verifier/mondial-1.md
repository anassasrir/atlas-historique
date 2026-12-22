# Données à vérifier — atlas mondial, étape 1 (ouverture)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-22-atlas-complet.md` (dépôt docs).

### AV-M-1-001 — Ères de la frise mondiale

- **Entité :** `src/atlases/eras.ts` (`mondial`), messages `eras.mondial` et `erasShort.mondial`.
- **Découpage :** périodisation usuelle de l'histoire mondiale (Bentley et Ziegler, _Traditions & Encounters_ ; McNeill, _The Rise of the West_), à la place des césures propres à une région :
  - vers 1200 av. J.-C. : effondrement de l'âge du bronze ;
  - vers 500 av. J.-C. : âge axial, début de l'Antiquité classique ;
  - vers 500 : fin des empires classiques (Rome d'Occident, Han, Gupta) ;
  - vers 1450 : grandes découvertes et empires de la poudre ;
  - 1800 : révolution industrielle ;
  - 1914 et 1946 : guerres mondiales, puis monde contemporain.
- **Ce qui trancherait :** une relecture par un historien du monde ; les noms courts (« Moyen Âge » pour l'époque postclassique) sont européocentrés, à revoir.
- **Statut :** à vérifier

### AV-M-1-002 — Contenu de l'atlas mondial : la somme des atlas régionaux

- **Entité :** `scripts/etl/lib/atlases.ts` (`mondial`), `public/atlas/mondial/`.
- **Choix :**
  - toutes les sphères, sans découpe : chaque État garde sa forme entière ;
  - les zones reconstituées sont celles des atlas régionaux, calculées contre les formes de ces atlas. L'atlas mondial ne les recalcule pas. Une zone peut donc empiéter légèrement sur la forme d'un État d'une autre sphère, que l'atlas régional ne montrait pas ;
  - voisins en gris : 53 États de Cliopatria absents du registre, dont l'Australie, la Nouvelle-Zélande, Hawaï et les Fidji. Certains libellés de Cliopatria désignent un mouvement plutôt qu'un État (« Fidel Castro », « Pro-Swedish Poland », « nationalistes espagnols ») : gardés en l'état, à renommer ou écarter ;
  - coordonnées des territoires au centième de degré (environ 1 km), contre le millième ailleurs : la tranche de 1900 passe de 13,9 à 11,9 Mo (2,2 Mo compressés).
- **Vides :** 270 relevés (`vides-carte-mondial.md`). Ce sont les vides des atlas régionaux réunis : Sahara, Amazonie, Sibérie, Grandes Plaines, Arabie intérieure, Tibet. Ils sont déjà relevés dans les rapports régionaux (`vides-carte-*.md`) et en partie justifiés (AV-3-039 pour le Sahara et le Najd, AV-S-2-001 pour l'Asie).
- **Limites :**
  - le fichier complet des territoires (`territories.json`, lu au build pour les fiches) pèse 54 Mo ;
  - les siècles coloniaux étaient lourds (ticket #110) : depuis la v1.11.0, les tranches sont en TopoJSON, la plus lourde (1800) pèse 0,29 Mo compressé.
- **Statut :** à vérifier
