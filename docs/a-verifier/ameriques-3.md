# Données à vérifier — atlas des Amériques, étape 3 (nations autochtones)

Format et statuts : voir [README.md](README.md). Plan : `docs/plans/2026-12-18-atlas-ameriques.md` (dépôt docs).

### AV-A-3-001 — 75 nations autochtones en territoires nommés

- **Entité :** `data/curated/polities.csv` et `polity-points.csv`, lignes « nation autochtone, zone reconstituée ».
- **Règle :** jamais un vide ni une terre coloniale par défaut (choix de l'utilisateur, 2026-12-18).
- **Méthode :** une zone ronde autour du centre du territoire décrit par les sources, comme pour les autres zones reconstituées (décision 0006). Ce centre est placé à la main ; ce n'est pas une ville.
- **Au-dessus des revendications (`over_claims`) :** en 1835, Cliopatria attribue le Llano Estacado au Mexique, alors que les Comanches en étaient les maîtres.
  - Les zones marquées « oui » restent donc visibles par-dessus l'État qui revendique le pays.
  - Elles s'arrêtent à la perte de l'autonomie : reddition, déportation ou mise en réserve.
  - Les autres zones s'arrêtent aux formes connues. Un peuple encore présent peut donc sortir de la carte quand une colonie couvre son pays (Micmacs, Powhatans, Charrúas).
- **Dates de fin retenues :**
  - Comanches 1875 : reddition à Fort Sill ;
  - Lakotas 1877 : perte des Black Hills ;
  - Apaches 1886 : reddition de Geronimo ;
  - Navajos 1868 : traité de Bosque Redondo ;
  - Cherokees 1838 : Piste des larmes ;
  - Choctaws 1830 et Chickasaws 1837 : traités de déportation ;
  - Hurons-Wendats 1649 : destruction de la Huronie ;
  - Tehuelches 1884 : conquête du Désert.
- **Ce que la fin ne veut pas dire :** la fin du peuple. Ces nations existent toujours, sauf exception ; leur fiche ne porte pas de date de fin.
- **À confirmer :**
  - centres, rayons et dates de début, souvent une date ronde qui marque le début des sources écrites ;
  - Lakotas, Cheyennes, Arapahos et Kiowas : leur arrivée dans les Plaines est progressive ;
  - Yanomamis, Kayapós et Xavantes : dates très approximatives ;
  - noms arabes, translittérés à la main pour la plupart.
- **Sources :** manuels de référence saisis à la main ; les pages précises n'ont pas été relues.
- **Ce qui trancherait :** les cartes des volumes du _Handbook of North American Indians_, nation par nation.
- **Statut :** à vérifier

### AV-A-3-002 — Chefs et personnages rattachés à leur nation

- **Entité :** `data/curated/regional-figures.csv`.
- **Correction :** 15 personnages déjà présents (Sitting Bull, Geronimo, Tecumseh, Pocahontas…) n'avaient pas de rattachement, ou étaient rattachés aux États-Unis (Sacagawea, née shoshone). Ils sont maintenant sur la fiche de leur nation.
- **Ajout :** 28 personnages, dont Quanah Parker, Mangas Coloradas, Manuelito, Popé, Crowfoot et Calfucurá.
- **À confirmer :** le lieu principal, un seul par personne, et les noms arabes.
- **Non rattachés :** Pontiac (Odawa) et Black Hawk (Sauk), dont les nations ne sont pas encore sur la carte.
- **Statut :** à vérifier
