# Données à vérifier — atlas asiatique, étape 1 (registre et territoires)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-22-atlas-complet.md` (dépôt docs).

### AV-S-1-001 — Registre asiatique tiré de Cliopatria (440 États ajoutés, 84 partagés)

- **Entité :** `data/curated/polities.csv`, lignes « ajout atlas asiatique », et sphère `asian` ajoutée à 84 entrées existantes (183 l'avaient déjà).
- **Méthode :**
  - sont retenues les formes Cliopatria de type POLITY, de 2000 av. J.-C. à aujourd'hui, qui couvrent au moins une case d'un degré de terres asiatiques (centre de la case) ;
  - le cadre va du Levant, de l'Anatolie et du Caucase au Japon, de la Sibérie méridionale (56° N) à l'Insulinde ;
  - en sont exclus l'Afrique (Égypte, Sinaï, rive africaine de la mer Rouge, Corne), l'Europe à l'ouest du Bosphore, les steppes pontiques, la Russie à l'ouest de l'Oural, l'Australie et la Nouvelle-Guinée orientale ;
  - une forme de moins de 12 000 km² compte aussi si le centre de son emprise est dans le cadre.
- **Écartés à la main :**
  - nouveaux États hors d'Asie : Australie, Nouvelle-Calédonie, Papouasie-Nouvelle-Guinée, Palaos, hégémonie thébaine, colonies grecques ;
  - États déjà au registre qui n'ont touché l'Asie qu'à la marge (une île, une côte, quelques années) : Portugal et ses républiques, Italie, Grèce, France, Belgique, Union ibérique, Zanzibar, Djibouti, Érythrée, Ouganda, Zambie, Sennar, Hobyo, Majeerteen, Ifat, Alodie, Nobatie, Zagoué, Égypte contemporaine, khanat de Crimée, colonie du Cap.
- **Identifiants et noms :** identifiant Wikidata donné par Cliopatria ; noms FR/EN/AR tirés de Wikidata ; slug tiré du nom français, ou corrigé à la main quand le libellé français manquait (37 slugs, par exemple `dynastie-haryanka`, `soeurs-trung`, `royaumes-de-ceylan`).
- **Identifiants douteux, gardés en l'état :**
  - « Liu Song Dynasty » porte un élément dont le libellé français est « dynastie Song du Sud » (slug `liu-song`) ;
  - « Tibet » (1363-1793) porte l'élément « histoire du Tibet » (slug `tibet-1363`) ;
  - « Anti-Kuomintang Coalition » porte l'élément de la guerre des plaines centrales ;
  - « Malaya » (1294) porte l'élément de Langkasuka.
- **Noms corrigés à la main** (`overrides.yaml`, 46 entrées) :
  - 41 États sans libellé français dans Wikidata (dynasties indiennes, royaumes chinois éphémères, sultanats malais) : nom français usuel, nom arabe translittéré ;
  - éléments qui désignent une notion : « Tibet » (et non « histoire du Tibet »), « Dynastie Yuan » (et non « dynastie Yuan en Chine »), « Dynastie Liu Song », « Moudjahidines afghans », « Coalition anti-Kuomintang ».
  - Environ 150 nouveaux États n'ont pas de libellé arabe dans Wikidata : la version arabe affiche alors le nom anglais.
- **Ce qui trancherait :** une relecture de la liste, surtout des noms sans libellé français et des identifiants ci-dessus.
- **Statut :** à vérifier

### AV-S-1-002 — Ères de la frise asiatique

- **Entité :** `src/atlases/eras.ts` (`asiatique`), messages `eras.asiatique` et `erasShort.asiatique`.
- **Découpage :** césures usuelles, plutôt chinoises et indiennes, faute d'une chronologie commune à toute l'Asie :
  - 1046 av. J.-C. : conquête de Zhou ;
  - 321 av. J.-C. : Chandragupta Maurya ;
  - 220 : fin des Han ;
  - 618 : fondation des Tang ;
  - 960 : fondation des Song ;
  - 1206 : Gengis Khan proclamé ;
  - 1526 : bataille de Panipat, fondation de l'empire moghol ;
  - 1839 : première guerre de l'opium ;
  - 1945 : fin de la guerre du Pacifique.
- **Ce qui trancherait :** l'avis d'un historien de l'Asie sur des repères moins centrés sur la Chine et l'Inde (Asie occidentale, steppes, Asie du Sud-Est).
- **Statut :** à vérifier

### AV-S-1-003 — Contour de l'atlas asiatique

- **Entité :** `scripts/etl/lib/atlases.ts`, réglages `asiatique` (`clip`, `outside`).
- **Choix :** l'Anatolie, Chypre, le Caucase, le Levant et l'Arabie sont dans l'atlas, comme le dit la description du portail ; ils restent aussi dans les atlas européen (Anatolie, Caucase) et du monde musulman.
- **Limites des rectangles :** la mer Rouge est suivie en escalier (comme pour l'atlas africain, AV-F-2-004) ; les îles grecques proches de la côte turque (Lesbos, Chios, Samos, Rhodes) restent dans le cadre, la presqu'île de Çeşme en est exclue.
- **Ce qui trancherait :** rien d'historique ; vérifier à l'œil la mer Égée et le Bosphore.
- **Statut :** à vérifier
