# Données à vérifier — atlas européen, étape 3 (peuples et zones contestées)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-18-atlas-europeen.md` (dépôt docs).

### AV-E-3-001 — 61 peuples et royaumes d'Europe en territoires nommés

- **Entité :** `data/curated/polities.csv` et `polity-points.csv`, lignes « AV-E-3-001 ».
- **Règle :** jamais un vide entre deux pouvoirs ; un voisin a toujours un nom.
- **Méthode :** une zone ronde autour du centre du territoire décrit par les sources (décision 0006). Ce centre est placé à la main ; ce n'est pas une ville. La zone s'arrête aux formes connues et à celles des voisins.
- **Familles :**
  - Slaves de l'Est, de l'Ouest et du Sud (Antes, Sclavènes, Serbes) ;
  - Baltes, Finnois de la Baltique et de la Volga, Samis, Komis, Nénètses ;
  - steppe et Caucase : Koutrigoures, Petchénègues, Alains, Circassiens, Tchétchènes, Bachkirs ;
  - Germains hors des royaumes connus : Saxons, Varnes, Hérules ;
  - Pictes, Vascons et six royaumes irlandais.
- **Dates de fin retenues :**
  - Drevlianes 945 et Radimitches 984 : soumission à Kiev ;
  - Vélètes 1168 : chute d'Arkona ;
  - Prussiens et Yotvingiens 1283, Sémigaliens 1290 : conquête par l'ordre Teutonique et l'ordre de Livonie ;
  - Estes et Lives 1227 : fin de la croisade de Livonie ;
  - Saxons 804 : fin des guerres de Charlemagne ;
  - Alains 1239 : prise de Maghas par les Mongols ;
  - Tchétchènes 1859 et Circassiens 1864 : fin de la guerre du Caucase.
- **Ce que la fin ne veut pas dire :** la fin du peuple. Beaucoup de ces peuples existent toujours.
- **À confirmer :**
  - centres, rayons et dates de début, souvent une date ronde (600, 700) ;
  - les Slaves de l'Est viennent surtout de la _Chronique des temps passés_, écrite au XIIe siècle ;
  - Samis : cinq zones, dont les limites au sud sont discutées ;
  - rois d'Irlande : six royaumes, sans les dizaines de petits royaumes ni Osraige ;
  - noms arabes, translittérés à la main pour la plupart.
- **Manquent encore :** les Valaques avant 1300, et les peuples de la forêt russe avant 600, connus surtout par l'archéologie.
- **Sources :** manuels de référence saisis à la main ; les pages précises n'ont pas été relues.
- **Statut :** à vérifier

### AV-E-3-002 — Sept zones contestées d'Europe

- **Entité :** `data/curated/contested-zones.csv` : Abkhazie, Ossétie du Sud, Transnistrie, Kosovo, Crimée, parties des régions de Donetsk et de Louhansk.
- **Choix :** les noms suivent les textes de l'ONU (décision 0005). La couleur dessous reste celle du contrôle de fait.
- **Limite importante :** les formes viennent de Natural Earth et datent d'avant février 2022. Les territoires ukrainiens occupés depuis (régions de Kherson et de Zaporijjia, reste du Donbass) ne sont pas dessinés ; la note de la zone le dit.
- **Dates :**
  - 1992 en Transnistrie et en Ossétie du Sud, 1993 en Abkhazie : cessez-le-feu ;
  - 1999 au Kosovo : résolution 1244 ;
  - 2014 en Crimée et dans le Donbass.
- **À confirmer :** la ligne tenue en Ossétie du Sud entre 1992 et 2008 était plus petite que le tracé actuel, appliqué dès 1992.
- **Ce qui trancherait :** une forme datée et sous licence ouverte des territoires occupés depuis 2022.
- **Statut :** à vérifier

### AV-E-3-003 — Treize personnages rattachés à ces peuples

- **Entité :** `data/curated/regional-figures.csv` : Widukind, Brian Boru, Diarmait Mac Murchada, Ruaidrí Ua Conchobair, Niall Glúndub, Óengus Ier, Bridei Ier, Lembitu, Caupo, Herkus Monte, Viestards, Skomantas, Cheikh Mansour.
- **À confirmer :**
  - le lieu principal, un seul par personne ; Herkus Monte est placé à Kaliningrad, ville fondée par ses adversaires ;
  - les dates, qui viennent de Wikidata : plusieurs naissances sont des estimations, et la mort de Widukind n'est pas connue ;
  - les noms arabes, translittérés à la main.
- **Statut :** à vérifier
