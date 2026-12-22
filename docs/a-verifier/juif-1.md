# Données à vérifier — atlas du monde juif, étape 1 (ouverture)

Format et statuts : voir [README.md](README.md). Méthode commune aux atlas religieux : [chretien-1.md](chretien-1.md) (AV-C-1-001).

### AV-J-1-001 — Royaumes et État juifs

- **Entité :** `data/curated/polity-religions.csv`, lignes `jewish`.
- **États** (6) :
  - monarchie unifiée et royaume d'Israël : Wikidata ;
  - royaume de Juda et Judée (royaumes hasmonéen puis hérodien, formes de 144 av. J.-C. à 5) : ajoutés à la main ;
  - **Himyar, de 380 à 525 seulement** : ralliement des rois au judaïsme, ou à un monothéisme proche, jusqu'à la conquête aksoumite. Ce rattachement est débattu (Christian Robin) ;
  - **Israël, depuis 1948** : pas de religion officielle, mais une population à majorité juive (Pew Research Center, 2010). C'est la règle des États contemporains de la décision 0005, déjà appliquée à l'atlas du monde musulman. Les zones contestées gardent leur rendu (territoire palestinien occupé, Golan), comme dans les autres atlas.
- **Écartés :**
  - les Khazars : la conversion de leurs élites (VIIIe-IXe siècles) est discutée et mal datée ;
  - l'Adiabène : seule sa maison royale s'est convertie, au Ier siècle (Flavius Josèphe).
- **Limite :** l'histoire juive est surtout celle de communautés sans État. Elles n'apparaissent ici que par leurs synagogues (AV-J-1-002). Une couche des communautés datées, sourcées, reste à construire.
- **Statut :** à vérifier

### AV-J-1-002 — Synagogues et lieux saints

- **Entité :** `data/curated/monuments.csv`, sphère `jewish`.
- **Lieux ajoutés** (13), identifiants vérifiés par la recherche Wikidata, années saisies à la main :
  - Mur des Lamentations (vers 19 av. J.-C., agrandissement du Temple par Hérode) ;
  - Massada (vers 35 av. J.-C.) ;
  - synagogues de Doura Europos (244, inscription de fondation) et de Capharnaüm (vers 400) ;
  - synagogues de Worms (1034), Santa María la Blanca (vers 1200), Cordoue (1315), du Tránsito (1357) ;
  - synagogues Paradesi de Cochin (1568), portugaise d'Amsterdam (1675), Touro de Newport (1763), Grande synagogue de Budapest (1859) ;
  - synagogue Ben Ezra du Caire (date de Wikidata).
- **Sphère juive ajoutée** aux synagogues d'Erfurt et Vieille-Nouvelle de Prague, déjà présentes.
- **La Ghriba de Djerba est écartée :** Wikidata ne date pas le bâtiment, et je n'ai pas de source pour une date à saisir.
- **Statut :** à vérifier

### AV-J-1-003 — Ères de la frise juive

- **Entité :** `src/atlases/eras.ts` (`juif`).
- **Découpage :** périodisation usuelle (Barnavi, _Histoire universelle des Juifs_) :
  - exil de Babylone (586 av. J.-C.) ;
  - destruction du Second Temple (70) ;
  - conquête arabe (638) ;
  - fin des gueonim (1038) ;
  - expulsion d'Espagne (1492) ;
  - édit de tolérance de Joseph II (1782) ;
  - État d'Israël (1948).
- **Statut :** à vérifier
