# Journal des modifications

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions en [semver](https://semver.org/lang/fr/). Procédure de publication : [docs/releasing.md](docs/releasing.md).

## [Non publié]

## [1.20.0] — 2026-12-23 — Couleurs, ordre et atlas mondial au portail

### En bref

Chaque atlas a maintenant sa propre teinte, la même sur l'accueil, sur la carte du portail et dans ses pages : avant, quatre atlas partageaient un brun presque noir (Afrique, Asie, bouddhiste, hindou) et deux un bleu nuit (Europe, chrétien). Les atlas sont classés du plus ancien au plus récent. L'atlas mondial a un bandeau en tête de page, sur téléphone comme sur ordinateur, avant le choix « Par région / Par religion ».

### Comment tester

- `/fr` sur ordinateur : bandeau « Atlas mondial » et bouton « Ouvrir la carte du monde », puis « Ou un atlas en particulier » et le choix sur une seule ligne ; la carte aux nouvelles couleurs (Afrique ocre, Asie cramoisie, Europe bleu roi, Amériques jade).
- `/fr` sur téléphone : le bandeau, puis Afrique, Asie, Amériques, Europe, Océanie ; « Par religion » : hindou, juif, bouddhiste, chrétien, musulman.
- Ouvrir un atlas (`/fr/hindou`, `/fr/chretien`) : ses pages et sa carte prennent sa nouvelle teinte.
- `/fr/design` : contrastes AA de chaque thème.

### Détails

#### Interface

- Thèmes `african`, `asian`, `americas`, `european`, `hindu`, `jewish`, `buddhist`, `christian` : nouvelles palettes, contraste AA vérifié (`themes.test.ts`). Portail, mondial et musulman inchangés.
- `portal.colors` : teintes de la carte du portail accordées aux thèmes.
- `REGION_ENTRIES`, `RELIGION_ENTRIES` : classés par première année de la frise.
- `WorldBanner` remplace la carte « Explorer » du téléphone et le bouton « Atlas mondial » de l'ordinateur ; messages `portal.openWorld`, `portal.worldMeta`, `portal.orPick` (fr, en, ar).
- Choix « Par région / Par religion » sans retour à la ligne.
- Survol d'une aire du portail : sa teinte en vif (`portal.colors.highlight`), et non plus la couleur de son bouton (le chrétien devenait or comme le bouddhiste, l'hindou orange).

## [1.19.0] — 2026-12-23 — Noms des peuples sans frontière connue

### En bref

Les peuples et États sans frontière connue étaient dessinés par une zone en pointillés et un rond par siège : sur téléphone, une mosaïque de taches presque sans noms (« Samis » quatre fois, les autres rien). Désormais, chaque zone porte son nom une seule fois, en italique, et le rond disparaît quand le siège est dans sa zone. Les zones des voisins hors de l'atlas ne gardent qu'un contour fin ; sur téléphone, ce contour n'apparaît qu'en zoomant.

### Comment tester

- Sur téléphone (ou en 390 × 844), `/fr/musulman?annee=800`, en zoomant sur l'Europe du Nord : Samis, Caréliens, Estes, Polanes, Drevlianes… écrits une fois, sans ronds ni nid d'abeilles.
- `/fr/europeen?annee=750` : les zones colorées des peuples slaves portent leur nom.
- `/fr/musulman?annee=1042&z=7&c=-5.003,34.043` : la zone des Maghraouas est nommée même zoomée sur Fès ; l'infobulle donne ses sièges et sa source.
- `/fr/asiatique?annee=1100` : le siège de Gugé, hors de sa zone, garde son rond.

### Détails

#### Interface

- Rond caché seulement si le siège est dans une zone de sa dynastie et dans aucune autre (`hiddenSeats`) ; sinon il reste, avec son nom et son lieu.
- Nom de zone au centre de sa plus grande zone de l'année (`zoneAnchors`), sinon sur un siège visible ; sous les noms de mers.
- Zones grises : remplissage presque transparent (toujours touchables), contour fin ; sur téléphone, contour masqué en dessous du zoom 4 (`zoneLineOpacity`).
- Infobulle d'une zone : sièges et source repris de ses repères (`withSeats`).
- Ronds plus grands et touchés avec une marge, pour le doigt.

## [1.18.2] — 2026-12-23 — Texte des pages sur téléphone

### En bref

Sur téléphone, les pages de dynastie, de personnage, de bataille et de lieu gardaient la taille de texte et les marges de l'ordinateur : le texte paraissait gros et serré. Le texte courant passe à 15 px, le titre à 24 px, les titres de section diminuent d'un cran et le cadre gagne environ 30 px de largeur utile. Rien ne change sur ordinateur.

### Comment tester

- Sur un téléphone (ou en 390 × 844), `/fr/musulman/dynasties/abbassides` : le résumé tient sur trois lignes, le sommaire sur deux.
- `/ar/musulman/dynasties/abbassides` : même réglage de droite à gauche, sans défilement latéral.

### Détails

#### Interface

- `PageLayout` : texte à 15 px et marges verticales réduites sous 768 px ; `PageTitle` et `SectionTitle` un cran plus petits ; cadre des pages d'entité à `p-4` ; puces du `SectionNav` resserrées.
- Test e2e `mobile.spec` : tailles calculées et absence de défilement latéral, en fr et en ar.

## [1.18.1] — 2026-12-23 — Libellés fiche et page

### En bref

Le même libellé désignait deux actions : « Voir la fiche complète » ouvrait la fiche de la carte, qui proposait à son tour « Fiche complète de la dynastie » vers la page entière. Désormais, la **fiche** est le panneau (ou la feuille sur téléphone) ouvert sur la carte, la **page** est la page entière de l'entité.

### Comment tester

- `/fr/musulman?annee=1099`, sur ordinateur : au survol des Almoravides, l'infobulle indique « Cliquer pour ouvrir la fiche » ; au clic, elle propose « Ouvrir la fiche » et la fiche se termine par « Page de la dynastie → ».
- Sur téléphone : un appui épingle l'infobulle, « Ouvrir la fiche » ouvre la feuille, « Page de la dynastie → » mène à la page.
- Calque des personnages : l'infobulle épinglée propose « Ouvrir la fiche » ; la fiche du personnage mène à « Page du personnage → ».
- En anglais : « Open the profile », « Dynasty page → » ; en arabe : « فتح البطاقة », « صفحة السلالة ».

### Détails

#### Interface

- Messages `map.seeFull`, `map.seeFullHint` (nouveau, indication au survol), `map.panel.fullPage`, `figures.see`, `figures.fullPage` en fr, en et ar ; flèche ajoutée au lien de la page du personnage.

## [1.18.0] — 2026-12-23 — En-tête sur téléphone

### En bref

Sur téléphone, l'en-tête suit la maquette : une flèche ramène à la page parente (le portail depuis la carte, la carte depuis une fiche), le titre de l'atlas, un menu ⋯ qui regroupe les langues et les sources, et la loupe. Le bouton « Accueil » et le sélecteur « FR » restent sur ordinateur.

### Comment tester

- Sur un téléphone (ou en 390 × 844), `/fr/musulman?annee=1099` : la flèche ramène au portail ; ⋯ ouvre Français, العربية, English, puis « Sources et licences ».
- `/fr/musulman/dynasties/almoravides` : la flèche ramène à la carte de l'atlas.
- `/fr` : pas de flèche sur le portail.

### Détails

#### Interface

- Flèche retour (`HomeButton`, cible donnée par `SiteHeader` : `back="map" | "portal"`).
- Menu de l'en-tête sur téléphone (`LanguageSwitcher`) : langues, sources ; loupe sans cadre.

## [1.17.0] — 2026-12-23 — Page de dynastie sur téléphone

### En bref

Sur téléphone, la page d'une dynastie s'ouvre sur son titre, sa période et le bouton qui la situe sur la carte. Un sommaire en puces, à la ligne et sans défilement de côté, mène à chaque section. La colonne d'identité (emblème, capitales, petite carte) vient après le texte. Cette version clôt la refonte mobile de la maquette.

### Comment tester

- Sur un téléphone (ou en 390 × 844), `/fr/musulman/dynasties/almoravides` : titre et bouton « Situer sur la carte interactive » en tête ; puce « Souverains » : la page défile jusqu'à la liste.

### Détails

#### Interface

- Sommaire des pages longues (`SectionNav`), masqué sur grand écran.

### Limites connues

- Les pages des personnages, des batailles et des villes, plus courtes, n'ont pas encore de sommaire.

## [1.16.0] — 2026-12-23 — Fiche à sections sur téléphone

### En bref

Sur téléphone, la fiche d'une dynastie ouverte depuis la carte a, sous son titre, des puces qui mènent à ses sections (Résumé, Portraits, Règnes, Batailles, Personnages). L'image est moins haute, pour laisser voir le texte dès l'ouverture.

### Comment tester

- Sur un téléphone (ou en 390 × 844), `/fr/musulman?annee=1099` : toucher le Maroc, « Voir la fiche complète », puis la puce « Batailles » : la fiche défile jusqu'aux batailles.

### Détails

#### Interface

- Puces des sections dans la feuille (`PanelShell`, propriété `sections`).
- Image de la fiche en 16:7 dans la feuille (16:10 sur ordinateur).

## [1.15.0] — 2026-12-23 — Carte sur téléphone

### En bref

Sur téléphone, la carte prend tout l'écran : plus de pied de page, crédits repliés derrière le bouton (i). Les commandes passent dans une barre d'outils en bas, à portée de pouce : Frise, Calques, Légende, Recherche. La frise affiche l'année sur une ligne et l'ère en cours entre deux flèches ; repliée, elle laisse une pastille de l'année en haut de la carte.

### Comment tester

- Sur un téléphone (ou en 390 × 844), `/fr/musulman?annee=1099` : barre d'outils en bas ; la frise affiche « 1099 · 492-493 H » et « ‹ Sultanats › » ; les flèches mènent à l'ère précédente ou suivante.
- « Frise » : la frise se replie, la pastille « 1099 · 492-493 H » apparaît en haut ; un appui la rouvre.
- « Recherche » ouvre le champ de recherche ; « Calques » et « Légende » comme avant.

### Détails

#### Interface

- Barre d'outils de la carte (`MapToolbar`), pastille de l'année, frise compacte (année courte, ère en cours entre deux flèches, sans défilement de côté).
- Page de carte à la hauteur de l'écran visible, sans pied de page, crédits repliés.
- La recherche s'ouvre aussi depuis une autre commande (`atlas:open-search`).

## [1.14.0] — 2026-12-23 — Accueil sur téléphone

### En bref

Sur téléphone, l'accueil tient sur un écran au lieu de sept : l'atlas mondial en bandeau compact, puis le choix « Par région / Par religion », comme sur la carte, et une ligne par atlas (emblème, nom, période). La vue choisie est gardée d'une visite à l'autre, et partagée avec la carte de l'ordinateur.

### Comment tester

- Sur un téléphone (ou en 390 × 844), `/fr` : atlas mondial, puis cinq lignes (Afrique, Europe, Asie, Amériques, Océanie « Bientôt disponible »).
- « Par religion » : les cinq atlas religieux. Recharger la page : la vue reste « Par religion ».
- `/ar` : même page de droite à gauche.

### Détails

#### Interface

- Ligne d'atlas (`AtlasRow`), ajoutée au catalogue `/design`.
- Choix de la vue (`PortalViewToggle`) et vue gardée (`src/lib/portal-view.ts`) communs à la carte et à la liste.

## [1.13.1] — 2026-12-23 — Frise sur téléphone

### En bref

Sur téléphone, la fiche ouverte en pleine hauteur recouvre la frise au lieu de s'arrêter au-dessus, et le menu des calques ne passe plus sous la frise.

### Comment tester

- Sur un téléphone (ou en 390 × 844), `/fr/musulman?annee=1099` : toucher un territoire, « Voir la fiche complète », puis la poignée : la fiche occupe toute la carte, frise comprise. À mi-hauteur, elle reste au-dessus de la frise.
- « Calques » : la dernière entrée (« Personnages célèbres ») est visible au-dessus de la frise.

### Détails

#### Corrections

- Feuille de fiche pleine hauteur par-dessus la frise (environ 100 px de plus pour la fiche).
- Menu des calques au-dessus de la frise, limité à la place disponible et défilant au besoin.

## [1.13.0] — 2026-12-22 — L'Asie jusqu'à la Sibérie

### En bref

L'atlas asiatique couvre désormais la Sibérie jusqu'à l'océan Arctique. Elle apparaît au fil de la conquête russe : le tsarat de Moscou à partir du XVIIe siècle, puis l'Empire russe. Sur le portail, l'aire de l'Asie couvre tout le nord du continent.

### Comment tester

- `/fr/asiatique?annee=1900&z=3&c=120,62` : la Sibérie sous l'Empire russe, du Iénisseï au Pacifique.
- `/fr/asiatique?annee=1500&z=3&c=120,62` : avant la conquête, la Sibérie reste sans État (peuples sans État attesté).
- `/fr`, vue « Par région » : l'aire de l'Asie va jusqu'à l'Arctique.

### Détails

#### Données

- Emprise de l'atlas asiatique portée de 62° N à 78° N, à l'est de l'Oural (au nord de 62° N, à l'est de 75° E).
- Vides restants : la Sibérie avant la conquête russe, le Taïmyr, le Kamtchatka et la Tchoukotka jusqu'à leur rattachement (`docs/a-verifier/asie-3.md`, AV-S-3-001).

### Limites connues

- La pointe de la Tchoukotka à l'est de 180° n'est pas dessinée.

## [1.12.1] — 2026-12-22 — Corrections de la carte

### En bref

Une carte plus lisible à l'ouverture : les calques (villes, monuments, routes, batailles, personnages) sont désactivés par défaut, et les États sans forme connue ne sont plus de gros disques jaunes mais de petits repères dans leur couleur. La poignée de la frise reste posée sur la frise.

### Comment tester

- `/fr/mondial?annee=1000` : territoires seuls ; « Tout afficher » ajoute les calques. Les repères (Samis, Vepses, Tiwanaku…) sont petits et colorés.
- Sur un grand écran, la poignée de déplacement de la frise est sur son coin haut gauche, et la frise se déplace dans les deux sens.

### Détails

#### Corrections

- Calques désactivés par défaut ; `?calques=` liste ceux qui sont affichés.
- Repères nommés dans la couleur de leur État, plus petits au loin.
- Poignée et bouton de remise en place de la frise attachés à la frise, quelle que soit la largeur de l'écran.
- Frise déplaçable aussi de gauche à droite (elle ne se déplaçait que verticalement : l'élément déplacé occupait toute la largeur de la carte).

## [1.12.0] — 2026-12-22 — Portail et en-tête

### En bref

Retours de test sur le portail et l'en-tête. La vue « Par religion » montre l'aire de chaque religion, et non plus seulement celle du monde musulman. Le portail rouvre la dernière vue choisie. L'en-tête est le même sur toutes les pages, dans toutes les langues, avec un seul menu de langue. Un bouton masque ou réaffiche tous les calques d'un coup. Les deux vues du portail ont le même dessin : l'aire de chaque atlas, tirée de ses données, sur mer sombre, avec des étiquettes encadrées. L'Océanie est annoncée.

### Comment tester

- `/fr`, puis « Par religion » : cinq aires (musulmane, chrétienne, bouddhiste, hindoue, juive), chacune dans ses couleurs. Ouvrir un atlas, puis revenir par « Accueil » : la vue « Par religion » est restée.
- `/fr`, `/ar`, `/fr/musulman`, `/ar/musulman/dynasties` : même en-tête, même hauteur ; le globe ouvre le menu des langues.
- `/fr/musulman?annee=1099` : « Tout masquer », puis « Tout afficher », en tête de la barre des calques.
- `/fr`, vue « Par région » : survol de l'Australie, encart « Bientôt disponible ».

### Limites connues

- Les aires religieuses suivent la religion officielle des États : un pays sans religion d'État (France d'aujourd'hui, Inde depuis 1947) n'y compte que par son passé.
- Le grand nord sibérien (au nord de 62° N, à l'est de 75° E) n'appartient à aucun atlas régional : l'atlas asiatique s'arrête à 62° N.
- L'aire du monde juif est petite (Israël et Juda, Judée, État d'Israël) : Himyar (380-525) reste sous le seuil de deux siècles.

### Détails

#### Nouveautés

- Aire de chaque atlas religieux sur la carte du portail (`src/atlases/portal-area.json`, `pnpm maps:generate`).
- Dernière vue du portail gardée dans le navigateur.
- Menu de langue unique (`LanguageSwitcher`) et en-tête commun de hauteur fixe ; `PortalHeader` supprimé.
- Bouton « Tout masquer / Tout afficher » des calques.

#### Style

- Portail : dans la vue « Par région », chaque atlas a son aire tirée de ses données, comme dans la vue « Par religion » (plus de rectangles), découpée à sa région : Europe jusqu'à l'Oural, Asie jusqu'à 62° N. Océanie annoncée en gris. Mêmes étiquettes encadrées dans les deux vues. Au survol, l'aire survolée prend sa couleur vive sans bouger, les autres s'atténuent, les étiquettes s'effacent, et l'encart s'ouvre à côté de l'aire sans la cacher (place calculée avec l'aire, même règle pour les deux vues). Le monde musulman passe en vert sur le portail, pour se distinguer de l'aire bouddhiste.
- En-tête et pied de page sur toute la largeur, comme la carte.

#### Corrections

- Carte : un survol avant la création des calques levait une erreur (« layer 'points' does not exist »).

## [1.11.0] — 2026-12-22 — Cartes plus légères

### En bref

Les formes de territoires chargées par la carte passent en TopoJSON : une frontière commune à deux États n'est plus écrite qu'une fois. La tranche la plus lourde (atlas mondial, 1800) pèse 0,29 Mo compressé, et le XXe siècle de l'atlas asiatique passe de 1,5 Mo à 0,24 Mo compressé (#110).

### Comment tester

- `/fr/asiatique?annee=1900` et `/fr/mondial?annee=1800` : la carte s'affiche plus vite, sans liseré entre États voisins.
- Survol et clic sur un État : nom, dates et fiche comme avant.

### Limites connues

- Le fichier complet des territoires (`territories.json`, lu au build pour les fiches) reste en GeoJSON : il n'est pas servi au navigateur.

### Détails

#### Performances

- Tranches de territoires écrites en TopoJSON quantifié (`*.topo.json`) par `etl:export-map`, décodées dans le navigateur (`src/lib/topology.ts`). Closes #110.
- Données de territoires servies : 40 Mo bruts, 9 Mo compressés pour les dix atlas.

## [1.10.0] — 2026-12-22 — Atlas du monde juif

### En bref

Dernier atlas religieux du portail : les royaumes d'Israël et de Juda, la Judée hasmonéenne et hérodienne, Himyar (380-525) et l'État d'Israël, avec quinze synagogues et lieux saints de la diaspora, de Doura Europos à Newport. Les dix atlas du portail sont ouverts.

### Comment tester

- `/fr` : vue « Par religion », les cinq atlas religieux ouverts, plus de « Bientôt disponible ».
- `/fr/juif?annee=-800` : royaumes d'Israël et de Juda.
- `/fr/juif?annee=450` puis `?annee=550` : Himyar n'y est qu'entre 380 et 525.
- `/fr/juif?annee=1700` : calque des monuments, synagogues d'Amsterdam, de Cochin, de Prague.

### Limites connues

- **Communautés sans État** : l'histoire juive est surtout celle de communautés ; elles n'apparaissent que par leurs synagogues (AV-J-1-001).
- **Khazars et Adiabène écartés** : conversion débattue ou limitée à la maison royale.

### Détails

#### Nouveautés

- Atlas du monde juif (1050 av. J.-C. – aujourd'hui) : thème, emblème (menorah), ères (AV-J-1-003), fiches et recherche.
- Dernière année d'un État dans l'atlas de sa religion (`to` dans `polity-religions.csv`).
- 13 synagogues et lieux saints ajoutés, sphère juive pour deux synagogues existantes (AV-J-1-002) ; ils apparaissent aussi dans les atlas régionaux.

#### Corrections

- Portail : la ligne « Bientôt disponible » est masquée quand tous les atlas sont ouverts.

## [1.9.0] — 2026-12-22 — Atlas des mondes bouddhiste et hindou

### En bref

Deux nouveaux atlas religieux, sur la règle de l'atlas chrétien (religion d'État d'après Wikidata, corrigée à la main) : le monde bouddhiste, de Ceylan (vers 247 av. J.-C.) au Tibet, à la Corée, au Japon et à l'Asie du Sud-Est ; le monde hindou, de l'Inde védique à Angkor et Majapahit.

### Comment tester

- `/fr` : vue « Par religion », quatre atlas religieux ouverts sur cinq.
- `/fr/bouddhiste?annee=1100` : Pagan, Goryeo, royaumes cinghalais ; `?annee=800` puis `?annee=700` : l'Empire du Tibet n'y est qu'après 779.
- `/fr/hindou?annee=1050` : Chola ; `?annee=1500` : Vijayanagara ; `?annee=1150` : Empire khmer.

### Limites connues

- **Religion d'État exclusive** : la Chine des Tang et des Song, le Japon de Heian et des Tokugawa, la Corée des Joseon (religions multiples ou confucianisme) ne sont pas dans l'atlas bouddhiste (AV-B-1-001).
- **Peu de monuments** : 4 et 2, faute de religion renseignée dans Wikidata.

### Détails

#### Nouveautés

- Atlas des mondes bouddhiste (250 av. J.-C. – aujourd'hui) et hindou (1200 av. J.-C. – aujourd'hui) : thèmes, emblèmes (roue du dharma, lotus), ères (AV-B-1-002), fiches et recherche.
- 11 corrections religieuses, dont 5 datées (`polity-religions.csv`).

## [1.8.0] — 2026-12-22 — Atlas du monde chrétien

### En bref

Premier atlas religieux : les États dont le christianisme est la religion officielle, de l'Arménie de 301 aux Églises nationales, avec leurs lieux de culte. Chaque État vient de Wikidata (religion d'État ou officielle), corrigé à la main : un État converti n'entre dans l'atlas qu'à sa conversion (Empire romain en 380, Rus' de Kiev en 988).

### Comment tester

- `/fr` : vue « Par religion », le monde chrétien est ouvert.
- `/fr/chretien?annee=310` : l'Arménie, premier royaume chrétien.
- `/fr/chretien?annee=390` puis `?annee=350` : l'Empire romain n'y est qu'après 380.
- `/fr/chretien?annee=1100` : Byzance, royaumes d'Occident, croisades.

### Limites connues

- **Religion d'État, pas religion majoritaire** : les États séculiers (France depuis 1905, États-Unis) ne sont pas dans l'atlas.
- **Conversions non datées** : Wikidata date rarement la religion d'un État ; seules les conversions corrigées à la main le sont (AV-C-1-001).
- **Constantinople** : le point de la ville tombe hors du tracé côtier de Cliopatria (AV-C-1-003).

### Détails

#### Nouveautés

- Sphères religieuses des États (`religions.csv`, `polity-religions.csv`), pour les atlas chrétien, juif, hindou et bouddhiste.
- Lieux de culte rattachés à l'atlas de leur religion (P140).
- Atlas du monde chrétien : thème, emblème, huit ères (AV-C-1-002), fiches et recherche.

## [1.7.0] — 2026-12-22 — Atlas mondial

### En bref

L'atlas mondial ouvre : toutes les civilisations sur une même carte, de 3000 av. J.-C. à aujourd'hui, avec huit ères de l'histoire mondiale. Il réunit les États, zones reconstituées, monuments et routes des cinq atlas régionaux, et s'ouvre depuis un bouton du portail.

### Comment tester

- `/fr` : bouton « Atlas mondial » à côté du choix « Par région / Par religion » ; sur téléphone, première carte de la liste.
- `/fr/mondial?annee=1100` : Song, Fatimides, Capétiens et empire du Ghana sur la même carte.
- `/fr/mondial?annee=-2500` : Ancien Empire égyptien et civilisation de l'Indus.

### Limites connues

- **Poids** : un siècle colonial pèse plus de 2 Mo compressés (ticket #110) ; coordonnées au centième de degré pour l'alléger.
- **Zones reconstituées** : reprises des atlas régionaux, non recalculées (AV-M-1-002).
- **Vides** : 270, ceux des atlas régionaux réunis (`docs/a-verifier/vides-carte-mondial.md`).

### Détails

#### Nouveautés

- Atlas mondial actif, ères mondiales (AV-M-1-001), fiches et recherche.
- Entrée du portail vers l'atlas mondial.

#### Corrections

- Le menu « Même année dans… » nomme chaque atlas par son titre.

## [1.6.0] — 2026-12-22 — Même année d'un atlas à l'autre

### En bref

Chaque atlas garde sa période, mais l'année suit l'utilisateur : un menu « Même année dans… » de l'en-tête ouvre un autre atlas à l'année affichée, et un bandeau signale quand l'année demandée sort de la période de l'atlas (ticket #89, décision 0011 du dépôt de documentation).

### Comment tester

- `/fr/asiatique?annee=1000` : menu « Même année dans… », lien vers l'atlas du monde musulman en 1000.
- `/fr/musulman?annee=400` : bandeau « ne couvre pas l'année 400 : carte de 610 », fermable.

### Limites connues

- **Écrans étroits** : le menu est masqué sur téléphone ; on passe par le portail.

### Détails

#### Nouveautés

- Sélecteur d'atlas dans l'en-tête, qui conserve le paramètre `annee`.
- Bandeau de période quand l'année de l'adresse est hors de la période de l'atlas.

## [1.5.0] — 2026-12-22 — Steppes, Tibet, Tarim et monuments d'Asie

### En bref

L'atlas asiatique comble ses plus grands vides : 16 États absents des données de frontières (Kéraïts, Naïmans, Tatars et Merkits avant Gengis Khan, Zhang Zhung et Gugé au Tibet, Loulan, Koutcha et Gaochang dans le Tarim, Jürchens de Mandchourie, Licchavi du Népal…) y figurent en zones reconstituées, avec 25 monuments (d'Angkor au Potala) et 3 routes commerciales.

### Comment tester

- `/fr/asiatique?annee=1100` : Kéraïts, Naïmans, Merkits, royaume de Gugé.
- `/fr/asiatique?annee=0` : Zhang Zhung, Loulan et la route de la soie des Han.
- `/fr/asiatique?annee=1200` : calque des monuments (Angkor Vat, Borobudur, Tōdai-ji).

### Limites connues

- **Zones reconstituées** : étendues approximatives autour d'un siège attesté, à vérifier (`docs/a-verifier/asie-2.md`).
- **Vides restants** : Arabie intérieure, Sibérie, Tibet du Qaidam, intérieur de Bornéo, en partie sans État (`docs/a-verifier/vides-carte-asiatique.md`).
- **Poids des siècles récents** : ticket #110.

### Détails

#### Nouveautés

- 16 États d'Asie intérieure, du Tibet, de Mandchourie et d'Inde orientale en zones reconstituées, cinq ouvrages de référence (AV-S-2-001).
- 25 monuments asiatiques ; 53 monuments du monde musulman et de l'Europe situés en Asie aussi dans l'atlas asiatique (AV-S-2-002).
- Routes de la soie des Han, du thé et des chevaux, des ambassades japonaises ; « thé » parmi les échanges (AV-S-2-003).

#### Technique

- Calcul des zones : terres découpées autour de chaque zone, unions sur une grille de 10 m (GEOS ne finissait pas certaines unions selon l'ordre des formes), pas d'union pour une forme seule. L'étape complète passe en moins d'une minute.

## [1.4.0] — 2026-12-22 — Atlas asiatique

### En bref

L'atlas asiatique ouvre, de 2000 av. J.-C. à aujourd'hui, du Levant et de l'Arabie au Japon : Shang et Zhou, Maurya et Gupta, Han et Tang, Silla et Goryeo, empire khmer, empire mongol, Ming et Qing, Moghols, Tokugawa, colonies et États contemporains.

### Comment tester

- `/fr/asiatique?annee=700` : les Tang, l'empire du Tibet, les Türgesh, le Chenla.
- `/fr/asiatique?annee=1300` : la dynastie Yuan, l'Ilkhanat, la Horde d'or.
- `/fr/asiatique?annee=1700` : les Qing, l'empire moghol, les Séfévides, le shogunat Tokugawa.
- `/fr/asiatique/dynasties` : la liste commence au XXe siècle av. J.-C.

### Limites connues

- **Vides** : l'Asie avant notre ère et l'Asie du Sud-Est ancienne sont peu couvertes par les données de frontières (`docs/a-verifier/vides-carte-asiatique.md`). Prochaine étape.
- **Poids** : les siècles les plus chargés (XIXe, XXe) pèsent jusqu'à 1,5 Mo compressés ; une simplification plus forte est prévue à l'étape suivante.
- **Noms arabes** : environ 150 États sans nom arabe dans Wikidata s'affichent avec leur nom anglais en version arabe.
- **Données à vérifier** : `docs/a-verifier/asie-1.md`.

### Détails

#### Nouveautés

- Registre asiatique : 440 États ajoutés, 84 de plus partagés avec les autres atlas (AV-S-1-001).
- Ères de la frise asiatique (AV-S-1-002) ; mers de Chine, du Japon, de Java, golfe du Bengale, Pacifique.
- Contour de l'atlas : ni l'Afrique ni l'Europe, l'Anatolie et le Caucase compris (AV-S-1-003).
- Portail : les quatre atlas régionaux sont ouverts.

## [1.3.0] — 2026-12-22 — Royaumes d'Afrique subsaharienne

### En bref

L'atlas africain comble ses grands vides : 26 royaumes absents des données de frontières (Kerma, Aksoum, Nok, Garamantes, Mapungubwe, Grand Zimbabwe, Mutapa, Bénin, Dahomey, royaumes haoussa et mossi, Buganda, Rwanda, Kilwa…) y figurent en zones reconstituées, avec 21 monuments et 4 routes commerciales de plus.

### Comment tester

- `/fr/africain?annee=500` : le royaume d'Aksoum, les Garamantes, la culture Nok.
- `/fr/africain?annee=1300` : Kilwa, le Zimbabwe et la route de l'or vers la côte swahilie.
- `/fr/africain?annee=1600` : le Bénin, le Ndongo, le Monomotapa et la route de la kola.

### Limites connues

- **Zones reconstituées** : étendues approximatives autour d'un siège attesté, à vérifier (`docs/a-verifier/afrique-2.md`).
- **Vides restants** : Sahara et forêts d'Afrique centrale avant 1800, en partie sans État (`docs/a-verifier/vides-carte-africain.md`).

### Détails

#### Nouveautés

- 26 royaumes africains en zones reconstituées, Kongo prolongé jusqu'en 1857, six ouvrages de référence (AV-F-2-001).
- 21 monuments, de Gizeh aux tombeaux de Kasubi ; 23 monuments musulmans d'Afrique aussi dans l'atlas africain (AV-F-2-002).
- Routes du Nil koushite, d'Adoulis, de l'or du Zimbabwe et de la kola ; la traite atlantique montrée dans l'atlas africain (AV-F-2-003).

#### Corrections

- L'Érythrée, le Tigré et la côte soudanaise ne sont plus retirés de la carte avec l'Arabie (AV-F-2-004).
- Légende : une dynastie à la fois forme connue et zone reconstituée n'apparaît qu'une fois.

#### Technique

- Calcul des zones reconstituées : les formes voisines sont découpées à l'emprise de la zone avant leur union ; l'étape passe de plus de trois heures à deux minutes et demie.

## [1.2.0] — 2026-12-22 — Atlas du monde africain

### En bref

L'atlas africain ouvre, de 3000 av. J.-C. à aujourd'hui : pharaons, Koush, Carthage, Numidie, Rome, Makurie, empires du Ghana, du Mali et songhaï, royaumes du Kongo, d'Oyo, ashanti et zoulou, colonies, puis États indépendants. La frise sait maintenant afficher les années avant notre ère.

### Comment tester

- `/fr/africain?annee=-1500` : le Nouvel Empire égyptien, « Année 1500 av. J.-C. ».
- `/fr/africain?annee=1324` : l'empire du Mali au temps de Mansa Moussa.
- `/fr/africain?annee=720` : le califat omeyyade s'arrête au Sinaï.
- `/fr/africain/dynasties` : la liste commence au XXVIIIe siècle av. J.-C.

### Limites connues

- **Afrique subsaharienne avant 1800** : peu couverte par les données de frontières (Aksoum, cités swahilies, Zimbabwe, Bénin manquent). Prochaine étape.
- **Données à vérifier** : `docs/a-verifier/afrique-1.md`.

### Détails

#### Nouveautés

- Registre africain : 112 États ajoutés, 31 partagés avec les autres atlas (AV-F-1-001).
- Ères de la frise africaine (AV-F-1-002), mers et océans de l'Afrique.
- Contour de l'atlas : ni le Levant, ni l'Arabie, ni l'Europe du Sud (AV-F-1-003).

#### Corrections

- Années avant notre ère : frise, légende, listes et dates de vie (« 1500 av. J.-C. »), saut de l'an 0.
- Infobulle d'un voisin : nomme l'atlas affiché, et plus toujours celui du monde musulman.
- Noms des États avec leur majuscule (« Royaume de Koush »).
- Plus de requête vers un siècle hors de la période de l'atlas.

## [1.1.0] — 2026-12-22 — Mises en ligne plus rapides

### En bref

Les fiches des batailles et des lieux ne sont plus fabriquées d'avance : chacune est créée à sa première visite, puis gardée. Une mise en ligne prend donc beaucoup moins de temps, ce qui prépare l'arrivée des atlas africain et asiatique.

### Comment tester

- `/fr/musulman/battles` : ouvrir une bataille. La fiche s'affiche comme avant.
- `/fr/europeen/places` : ouvrir une ville.
- `/fr/musulman/battles/Q0` : un identifiant inconnu donne la page « introuvable ».

### Limites connues

- **Première visite** : une fiche jamais ouverte met un peu plus de temps à s'afficher la première fois.

### Détails

#### Améliorations

- Fiches des batailles et des lieux rendues à la demande et gardées en cache (environ 22 000 pages de moins au build).

## [1.0.0] — 2026-12-21 — Trois atlas : monde musulman, Europe, Amériques

### En bref

L'atlas européen est complet selon son plan : territoires, peuples, vassaux, zones contestées, fiches, monuments et routes. Il rejoint l'atlas du monde musulman et celui des Amériques. La version arabe est aussi bien plus complète : les États ont tous un nom arabe, et beaucoup de batailles aussi.

### Comment tester

- `/fr` : l'accueil et ses trois atlas ouverts.
- `/ar/europeen?annee=1400` : les comtés et duchés ont leur nom arabe.
- `/ar/ameriques?annee=1500&calques=monuments` : les monuments aussi.

### Limites connues

- **Atlas mondial, africain et asiatique** : à venir.
- **Batailles** : celles dont le lieu n'a pas de nom arabe gardent leur nom anglais (AV-E-5-002).
- **Zones rondes** : l'étendue des peuples sans carte connue est approximative.
- **Données à vérifier** : voir `docs/a-verifier/`.

### Détails

#### Nouveautés

- Nom arabe pour 107 États et 145 villes, monuments et personnages (AV-E-5-001).
- Nom arabe de 1 611 batailles, déduit du lieu : « Siege of Raqqa » donne « حصار الرقة ».

#### Corrections

- Au bout de la frise (2025 et après), la carte n'est plus vide : elle garde les territoires de 2024, dernière année des données, et la légende le dit.

#### Modifications

- « Testament de Boleslas III » devient « Pologne morcelée (testament de Boleslas III) ».

#### Technique

- Tests d'accessibilité sur les atlas européen et des Amériques.
- Colonne `name_ar` dans `entity-names.csv`.

## [0.16.0] — 2026-12-21 — Vassaux, unions et Saint-Empire

### En bref

L'atlas européen dit maintenant qui dépendait de qui : la Valachie « vassal des Ottomans », Moscou « tributaire de la Horde d'or », la Bavière « membre du Saint-Empire », la Flandre « fief du royaume de France », le duché de Varsovie « État satellite de la France ».

### Comment tester

- `/fr/europeen?annee=1650&z=5&c=25,46` : Valachie, Moldavie et Transylvanie.
- `/fr/europeen?annee=1400&z=5&c=10,49` : Saint-Empire et fiefs français.
- `/fr/europeen?annee=1350&z=5&c=38,56` : les principautés russes sous la Horde d'or.
- `/fr/europeen?annee=1811&z=5&c=14,49` : l'Europe de Napoléon.

### Limites connues

- **Liens simplifiés** : une seule période par lien, même quand il a été rompu puis rétabli (AV-E-4-001).
- **Bourgogne, Flandre, Autriche, Prusse** : la mention couvre toute la forme, même les terres hors de France ou de l'Empire (AV-E-4-002, AV-E-4-003).

### Détails

#### Nouveautés

- **106 liens de dépendance** en Europe et au Caucase.
- **Trois nouveaux types de lien** : membre du Saint-Empire, union personnelle, État satellite.

#### Corrections

- Les hachures ne s'arrêtent plus au bord d'une tuile de la carte.

## [0.15.0] — 2026-12-21 — Peuples d'Europe et zones contestées

### En bref

L'Europe d'avant l'an 1000 se remplit : 61 peuples et royaumes ont maintenant une zone nommée, des Drevlianes aux Samis, des Pictes aux Circassiens. L'atlas montre aussi sept territoires contestés d'aujourd'hui, avec les termes de l'ONU : Crimée, Donbass, Kosovo, Transnistrie, Abkhazie, Ossétie du Sud.

### Comment tester

- `/fr/europeen?annee=850` : Slaves, Baltes et Finnois avant les États.
- `/fr/europeen?annee=700&z=6&c=-7.5,53.5` : les royaumes d'Irlande et les Pictes.
- `/fr/europeen?annee=1700&z=6&c=42,44` : Circassiens et Tchétchènes.
- `/fr/europeen?annee=2020&z=6&c=34.2,46` : Crimée et Donbass, hachurés, avec leur note.
- `/fr/europeen/dynasties/munster` : Brian Boru sur la fiche du royaume.

### Limites connues

- **Zones rondes et dates approximatives** (AV-E-3-001).
- **Ukraine depuis 2022** : les territoires occupés après février 2022 ne sont pas dessinés, faute de forme datée et libre (AV-E-3-002).

### Détails

#### Nouveautés

- **61 peuples et royaumes** : Slaves, Baltes, Finnois, Samis, peuples de la steppe et du Caucase, Saxons, Pictes, Vascons, Irlande.
- **7 zones contestées**, avec leur statut selon l'ONU, dans les trois langues.
- **13 personnages** : Widukind, Brian Boru, Herkus Monte, Lembitu, Cheikh Mansour… (AV-E-3-003).

## [0.14.0] — 2026-12-21 — Monuments et routes d'Europe et des Amériques

### En bref

Les boutons « Monuments » et « Routes commerciales » montrent enfin quelque chose dans les atlas européen et des Amériques : 182 monuments, de Tikal à la tour Eiffel, et 24 routes, de la Hanse au Qhapaq Ñan des Incas.

### Comment tester

- `/fr/europeen?annee=1400&calques=monuments,routes` : cathédrales, châteaux, route de la Hanse, Via Francigena, Venise – Levant.
- `/fr/ameriques?annee=1500&calques=monuments,routes` : pyramides, Machu Picchu, Qhapaq Ñan, route des marchands aztèques.
- `/fr/ameriques?annee=1700&calques=routes` : flotte des Indes, route de l'argent de Potosí, route des fourrures, traite atlantique.
- `/fr/europeen/dynasties/royaume-de-france` : la rubrique « Monuments ».

### Limites connues

- **Choix subjectif** des monuments (AV-E-2-001).
- **Tracés indicatifs** des routes : étapes principales, dates arrondies (AV-E-2-002).

### Détails

#### Nouveautés

- **182 monuments** et 11 nouvelles catégories (église, monastère, pyramide, site archéologique…).
- **24 routes commerciales**, 8 nouveaux échanges (cacao, coca, tabac, turquoise…).
- **Dates approximatives** affichées « vers 732 ».
- 12 monuments de l'atlas musulman (Alhambra, Sainte-Sophie…) sont aussi dans l'atlas européen.

#### Technique

- Champ `spheres` des monuments et des routes : atlas qui les montrent.

## [0.13.0] — 2026-12-21 — Nations autochtones

### En bref

L'Ouest américain, le Canada, l'Amazonie et la Patagonie ne sont plus vides : 75 nations autochtones ont leur territoire nommé et leur fiche, des Comanches aux Tehuelches, avec leurs chefs.

### Comment tester

- `/fr/ameriques?annee=1700` : Hurons, Cris, Ojibwés, Apaches, Cherokees, Tehuelches.
- `/fr/ameriques?annee=1835&z=5&c=-101.5,36` : les Comanches restent visibles sur les terres que le Mexique revendique.
- `/fr/ameriques?annee=1870` : Lakotas, Cheyennes, Pieds-Noirs, Apaches.
- `/fr/ameriques/dynasties/lakotas` : Sitting Bull, Crazy Horse et Red Cloud.

### Limites connues

- **Zones, pas frontières** : des ronds autour du centre de chaque territoire, en pointillé (AV-A-3-001).
- **La fin d'une zone** marque la perte de l'autonomie, pas la fin du peuple.
- **Il manque encore des nations** : Odawas, Sauks, Mundurukus…

### Détails

#### Nouveautés

- **75 nations autochtones**, noms en français, en anglais et en arabe.
- **28 personnages** : Quanah Parker, Mangas Coloradas, Manuelito, Popé, Calfucurá… (AV-A-3-002).

#### Corrections

- 15 personnages, dont Sitting Bull, Geronimo et Sacagawea, sont rattachés à leur nation.
- Deux zones reconstituées voisines ne se superposent plus aux hautes latitudes, dans tous les atlas.
- « Situer sur la carte » mène à la zone d'un peuple sans forme connue, et sa fiche n'a plus de case vide.
- La source d'une zone s'affiche même quand le siège n'est pas une ville.

#### Technique

- Colonne `over_claims` de `polity-points.csv` : la zone reste entière sur un territoire seulement revendiqué par un État.
- Chaque atlas ne publie plus que ses propres zones et repères : les nations américaines n'alourdissent pas les autres.

## [0.12.0] — 2026-12-21 — Civilisations précolombiennes

### En bref

43 civilisations et peuples qui manquaient à l'atlas des Amériques sont maintenant sur la carte, avec leur fiche : Tiwanaku, Wari, Moche, Nazca, Muiscas, Taïnos, Mapuches, Cahokia et la culture mississippienne, jusqu'à Thulé dans l'Arctique.

### Comment tester

- `/fr/ameriques?annee=600` : Moche, Nazca, Tiwanaku et Wari dans les Andes ; Hohokams et Mogollon en Amérique du Nord.
- `/fr/ameriques?annee=1200` : Cahokia (culture mississippienne), Sicán, Mixtèques, Totonaques.
- `/fr/ameriques?annee=1450` : Muiscas, Taïnos, Mapuches, Guaranis, Tupinambas autour des Aztèques et des Incas.
- `/fr/ameriques/dynasties/tiwanaku` et `/fr/ameriques/dynasties/hopewell` (« 100 av. J.-C. – 500 »).

### Limites connues

- **Zones, pas frontières** : le contour en pointillé montre la présence d'une culture autour de sites attestés (AV-A-2-001).
- **Dates archéologiques**, arrondies au siècle ou au demi-siècle.
- **Les nations autochtones des XVIIIe et XIXe siècles** (Comanches, Lakotas, Apaches) viendront à l'étape suivante.

### Détails

#### Nouveautés

- **43 civilisations et peuples**, 56 sites, noms en français, en anglais et en arabe.

#### Corrections

- Les années avant notre ère s'écrivent « 100 av. J.-C. », plus « -100 ».
- Les Provinces-Unies de Nouvelle-Grenade commencent en 1811, plus en 181 (AV-A-2-002).
- Le nom d'un site commence toujours par une majuscule.

## [0.11.0] — 2026-12-21 — Culture

### En bref

La page d'un pays montre maintenant autre chose que la politique et les guerres : 493 films, livres et musiques marquants, dans une centaine de pays, avec leurs auteurs, leurs prix et, quand elle est libre, une affiche ou une image.

### Comment tester

- `/fr/europeen/dynasties/italie#culture` : _La Dolce Vita_, _Le Nom de la rose_, _La traviata_.
- `/fr/musulman/dynasties/maroc#culture` et `/fr/musulman/dynasties/egypte#culture`.
- `/fr/ameriques/dynasties/colombie#culture` : _Cent Ans de solitude_, avec un lien vers la fiche de Gabriel García Márquez.
- Sur la carte, la fiche d'un pays actuel a un lien « Films, livres et musiques ».

### Limites connues

- **Choix** : une sélection subjective, pas un classement (AV-C-1-001).
- **Affiches** : seulement celles qui sont libres de droits, donc surtout des films anciens.
- **En arabe** : le titre anglais s'affiche quand Wikidata n'a pas de titre arabe.

### Détails

#### Nouveautés

- **Rubrique « Culture »** : films, livres, musiques et danses, rattachés au pays actuel.
- **Raison du choix** affichée pour chaque œuvre : grand prix, patrimoine de l'UNESCO ou nombre de langues sur Wikipédia.
- **Page `/design`** : nouveau composant `WorkCard`.

#### Corrections

- 27 dirigeants et artistes étaient rattachés au pays où ils sont morts (Ben Ali en Arabie saoudite, Musharraf aux Émirats) : ils sont dans leur propre pays (AV-6-012).

## [0.10.0] — 2026-12-21 — Personnalités modernes d'Europe et du monde musulman

### En bref

Les pays d'Europe et du monde musulman ont à leur tour leurs personnalités modernes : 716 écrivains, artistes, musiciens, cinéastes, sportifs et scientifiques, d'Assia Djebar et Fairuz à Zinedine Zidane, Agatha Christie et Giovanni Falcone.

### Comment tester

- `/fr/musulman/dynasties/maroc` : Fatema Mernissi, Hicham El Guerrouj, Tahar Ben Jelloun…
- `/fr/musulman/dynasties/egypte` et `/fr/musulman/dynasties/liban`.
- `/fr/europeen/dynasties/italie` : Fellini, Pavarotti, Totò Riina et le juge Falcone.
- `/fr/europeen/dynasties/cinquieme-republique-francaise`.

### Limites connues

- **Un seul rattachement par personne**, à l'État de son époque : Marc Chagall est dans l'Empire russe, pas en Biélorussie (AV-E-1-005, AV-6-011).
- **Choix** : la liste est subjective et reste ouverte aux ajouts.

### Détails

#### Nouveautés

- **Europe** : 437 personnalités (`data/curated/regional-figures.csv`).
- **Monde musulman** : 279 personnalités (`data/curated/famous-figures.csv`), choisies selon leur pays et non leur religion.

#### Corrections

- **Métiers** : ceux du domaine de la personne passent en premier. Un compositeur n'est plus présenté d'abord comme pianiste ou professeur.

## [0.9.0] — 2026-12-21 — Personnalités modernes des Amériques

### En bref

Les pays actuels des Amériques ont maintenant leurs personnalités modernes : 364 écrivains, artistes, musiciens, cinéastes, sportifs, scientifiques et grandes affaires criminelles, de Gabriela Sabatini à Pablo Escobar.

### Comment tester

- `/fr/ameriques/dynasties/colombie` : personnalités groupées par domaine, dont Shakira, Fernando Botero et Pablo Escobar.
- `/fr/ameriques/dynasties/mexique` et `/fr/ameriques/dynasties/etats-unis`.
- `/fr/ameriques?annee=2020` : « Personnages célèbres », avec les nouveaux domaines Musique, Cinéma, Sport, Crime et justice.
- `/fr/ameriques/figures/al-capone` : le vrai gangster qui a inspiré « Scarface ».

### Limites connues

- **Europe et monde musulman** : leurs personnalités modernes viendront ensuite.
- **Jamaïque, Porto Rico et Bahamas** : leurs personnalités sont sur la carte, mais ces pays n'ont pas encore de fiche.
- **Choix** : la liste est subjective et reste ouverte aux ajouts (AV-A-1-010).

### Détails

#### Nouveautés

- **Domaines** : musique, cinéma, sport, crime et justice.
- **Fiche d'un pays** : cinq personnalités aux domaines variés, puis « Toutes les personnalités ».
- **Page d'un pays** : personnalités groupées par domaine.

#### Corrections

- Une personne vivante reste affichée jusqu'à aujourd'hui, et ses dates s'écrivent « 1977 – » au lieu de « 1977 – ? ».

## [0.8.0] — 2026-12-21 — Nouvelle page d'accueil

### En bref

La page d'accueil devient une carte du monde où l'on choisit un atlas par région ou par religion. Chaque atlas a maintenant son emblème et son écriture, les personnages ont leur portrait sur la carte, et une page en français ne montre plus de texte arabe.

### Comment tester

- `/fr` : survoler l'Europe, puis choisir « Par religion ».
- `/fr/design` : l'emblème, la police et les couleurs de chaque atlas.
- `/fr/ameriques?annee=1530` : activer « Personnages célèbres », cliquer sur Francisco Pizarro, puis sur « Dynastie : Empire espagnol » pour la galerie de portraits.
- `/fr/ameriques/dynasties/empire-azteque` : huit portraits, d'Itzcoatl à Cuauhtémoc.
- `/fr/europeen` : reculer au maximum, la carte s'arrête à l'Europe.

### Limites connues

- **Portraits** : plus d'un tiers des personnages célèbres du monde musulman n'en ont pas encore.
- **Atlas mondial** : il attend que les périodes des atlas soient harmonisées (ticket 89).
- **Arabe** : quelques noms et textes restent en caractères latins, faute de traduction sur Wikidata et Wikipédia.
- **Pays actuels** : peu de personnalités modernes (ticket 93).

### Détails

#### Nouveautés

- **Portail** : carte du monde avec les frontières actuelles, régions qui grandissent au survol, encart de présentation, classement par région ou par religion. Le Moyen-Orient est en Asie, l'Anatolie et le Caucase en Europe.
- **Identité des atlas** : un emblème et une police de titres par atlas ; l'étoile à huit branches ne sert plus qu'au monde musulman.
- **Bouton « Accueil »** dans l'en-tête ; le titre de l'atlas n'est plus un lien.
- **Portraits** dans l'infobulle, la fiche d'un personnage et celle d'un État, avec leur crédit.
- **Page `/design`** : identité des atlas, boutons, portraits et carte du portail.

#### Changements

- Un atlas régional ne recule plus au-delà de sa zone ; seul l'atlas mondial montrera toute la carte.
- Une seule langue à l'écran : les noms secondaires en arabe disparaissent des pages françaises et anglaises. La recherche les trouve toujours.

## [0.7.2] — 2026-12-21 — Images des Compagnons

### En bref

Sept personnages de l'époque du Prophète et la bataille de Kerbala n'ont plus d'image : l'atlas ne représente ni les prophètes, ni les Compagnons, ni les Ahl al-Bayt, et cette règle leur avait échappé.

### Comment tester

- `/fr/musulman/figures/fatima-zahra`, `/fr/musulman/figures/salman-le-perse` et `/fr/musulman/figures/al-hansa` : le bandeau orné remplace l'image.
- `/fr/musulman/figures/saladin` : le portrait est toujours là.

### Limites connues

- Les imams alides postérieurs à al-Hussein gardent leur image, selon la portée retenue pour « Ahl al-Bayt » (AV-2-035).

### Détails

#### Corrections

- Tous les Compagnons et proches du Prophète présents dans l'atlas sont inscrits à la liste des personnes sans image, y compris ceux qui n'en avaient pas encore (AV-2-040).

## [0.7.1] — 2026-12-21 — Personnages et souverains

### En bref

Les atlas européen et des Amériques ont maintenant leurs personnages et leurs souverains : 372 personnages célèbres, de Moctezuma II et Hernán Cortés à Charlemagne et Marie Curie, et des souverains pour 200 fiches d'États au lieu de 70.

### Comment tester

- `/fr/ameriques/figures/moctezuma-ii` et `/fr/ameriques/figures/hernan-cortes` : portrait, rôle, lieu et biographie.
- `/fr/ameriques/dynasties/empire-azteque` : huit souverains, d'Itzcoatl à Cuauhtémoc.
- `/fr/europeen/dynasties/royaume-de-france` : les rois, de Philippe Auguste à Louis XVI.
- `/fr/europeen/figures/charlemagne`.
- `/fr/musulman/dynasties/empire-du-mali` : Soundiata Keïta, Mansa Moussa et Mansa Souleymane.
- `/fr/ameriques/dynasties/etats-unis` : la capitale Washington « depuis 1800 ».

### Limites connues

- **Souverains** : la plupart des petits États n'en ont pas encore, et certaines listes ont des trous (Espagne avant 1700).
- **Sources** : chaque personnage cite un ouvrage de référence général, sans l'article précis (AV-A-1-007, AV-A-1-008).
- **Noms arabes** : plusieurs manquent sur Wikidata (souverains mayas, Hatuey…) ; le nom latin s'affiche.

### Détails

#### Nouveautés

- **Personnages célèbres** : 182 pour les Amériques et 190 pour l'Europe, choisis à la main (`data/curated/regional-figures.csv`).
- **Souverains** : fonctions de chef d'État des États européens et américains, et règnes saisis à la main quand Wikidata les rattache ailleurs (`data/curated/rulers.csv`).

#### Corrections

- Seules les personnes réelles comptent comme souverains : Wikidata donne aussi des présidents de fiction.
- Les noms multilingues de Wikidata (« George Washington ») sont repris en français et en anglais.
- Une capitale actuelle s'affiche « depuis 1800 », et non « 1800 – 1800 ».
- Le message des souverains manquants n'accuse plus Wikidata.
- Une introduction ne s'arrête plus sur une phrase qui annonce une liste absente.
- Une douzaine de pages de l'atlas musulman retrouvent leur illustration, perdue en v0.7.0.

## [0.7.0] — 2026-12-18 — Atlas des Amériques

### En bref

Troisième atlas ouvert : les Amériques de 250 à aujourd'hui, de l'Alaska à la Terre de Feu, avec 103 États et 23 États européens partagés. Les adresses des pages publiées sont désormais figées, et chaque atlas n'affiche que les batailles de sa période et de son cadre.

### Comment tester

- https://atlas-historique.vercel.app/fr : trois atlas actifs.
- `/fr/ameriques?annee=600&z=6&c=-89.6,17.2` : « Cités-États mayas » au survol ; la frise affiche « Classique ».
- `/fr/ameriques?annee=1500&z=6&c=-72,-13.5` : « Empire inca » au survol.
- `/fr/ameriques?annee=1650&z=8&c=-74,40.7` : « Nouvelle-Néerlande » au survol.
- `/fr/ameriques?annee=1700&z=6&c=-76,43` : « Confédération iroquoise », sans date de l'hégire.
- `/fr/europeen?annee=1700` : les batailles d'Inde et de Corée ne s'affichent plus.

### Limites connues

- **Avant 1500** : une quinzaine d'entités seulement. Tiwanaku, Wari, Moche, les Mississippiens, les Muiscas et les Taïnos arrivent en v0.8.
- **Vides** : 26 vides sont relevés, dont les Grandes Plaines, l'Amazonie et le Gran Chaco (`docs/a-verifier/vides-carte-ameriques.md`). Les nations autochtones arrivent en v0.9.
- **Calques** : l'atlas n'a encore ni personnages ni routes commerciales.
- **Superpositions** : le royaume de France recouvre la Nouvelle-France (AV-A-1-006).

### Détails

### Nouveautés

- **Atlas des Amériques** (`/fr/ameriques`) : de 250 à aujourd'hui, de l'Alaska à la Terre de Feu.
  - 103 États viennent s'ajouter au registre, tirés de Cliopatria : cités mayas, Teotihuacan, Toltèques, Chimor, Aztèques, Incas, Iroquois, colonies, puis nations indépendantes.
  - 23 États européens y figurent aussi : empires coloniaux, Danemark (Groenland)…
  - La frise compte sept ères, de la période classique aux Amériques contemporaines, et la carte nomme six mers et océans de plus.
  - Les fiches et la recherche couvrent les entités américaines.
  - Les points à vérifier sont dans [docs/a-verifier/ameriques-1.md](docs/a-verifier/ameriques-1.md).

### Améliorations

- **Adresses des pages stables** : les adresses déjà publiées des batailles, personnages et villes sont figées (`data/curated/entity-slugs.csv`). Une entité ajoutée plus tard ne prend plus l'adresse d'une page existante : la bataille de Ctésiphon de 1915 garde `bataille-de-ctesiphon` malgré l'arrivée de celle de 363.
- **Calques bornés à la période de l'atlas** : un atlas n'affiche plus les batailles et les personnages antérieurs à sa première année.
- **Calques bornés au cadre de l'atlas** : une bataille liée à une dynastie n'apparaît que si elle a eu lieu dans le cadre de la carte. De même, une route commerciale n'apparaît que si elle passe par ce cadre.

### Corrections

- **Dates de l'hégire** : elles ne s'affichent plus que dans les atlas qui les utilisent (musulman et mondial).
- **Mombasa (1696) et Surate (1704)** : ces deux sièges sont rattachés aux Ya'ariba (AV-A-1-005).

## [0.6.0] — 2026-12-18 — Atlas européen

### En bref

Deuxième atlas ouvert : l'Europe de 476 à aujourd'hui, de l'Atlantique à l'Oural. Il compte 520 États et partage 29 dynasties avec l'atlas musulman. Les deux atlas chargent maintenant leurs territoires siècle par siècle.

### Comment tester

- https://atlas-historique.vercel.app/fr : deux atlas actifs, musulman et européen.
- `/fr/europeen?annee=1000` :
  - Empire byzantin, Saint-Empire, royaume de France ;
  - la frise affiche « Moyen Âge central et croisades ».
- `/fr/europeen?annee=1150&z=6&c=32.5,37.9` : le sultanat de Roum au survol, dynastie partagée avec l'atlas musulman.
- `/fr/europeen?annee=1900` : l'Empire britannique et l'Empire russe s'arrêtent au cadre de la carte.
- `/fr/musulman?annee=1099` : la carte est inchangée. En faisant glisser la frise, un seul fichier est chargé par siècle (onglet Réseau, `territories/1000.json`).
- En local : `pnpm build && pnpm start`, puis http://localhost:3000/fr/europeen. Tests : `pnpm test:coverage` et `pnpm exec playwright test` (rapport dans `playwright-report/`).

### Limites connues

- **Contenu à venir** :
  - les calques européens (batailles, villes, personnages) arrivent en v0.7 ;
  - les vassalités européennes arrivent en v0.9.
- **Ères** : les césures sont centrées sur l'Europe occidentale (AV-E-1-003).
- **Registre** :
  - le type des États est déduit de leur nom ;
  - les noms arabes des petits États sont translittérés à la main (AV-E-1-001, AV-E-1-002).
- **Vides** : 41 vides sont relevés pour l'Europe, dans `docs/a-verifier/vides-carte-europeen.md`.

### Détails

- PR [#75](https://github.com/anassasrir/atlas-historique/pull/75) (Nûl Lamta), [#82](https://github.com/anassasrir/atlas-historique/pull/82) (pipeline multi-atlas), [#83](https://github.com/anassasrir/atlas-historique/pull/83) (atlas européen).
- Plan `plans/2026-12-18-atlas-europeen.md` (dépôt de documentation), journal `docs/a-verifier/europe-1.md`.

### Nouveautés

- **Atlas européen** (`/fr/europeen`) : l'Europe de 476 à aujourd'hui, de l'Atlantique à l'Oural, Anatolie et Caucase compris.
  - 520 États viennent s'ajouter au registre, tirés de Cliopatria et nommés d'après Wikidata.
  - 29 dynasties musulmanes y figurent aussi : califats, Seldjoukides, beyliks d'Anatolie, Safavides…
  - La frise compte neuf ères, de l'Antiquité tardive à l'Europe contemporaine, et la carte nomme cinq mers de plus.
  - Les fiches et la recherche couvrent les entités européennes.
  - Les points à vérifier sont dans [docs/a-verifier/europe-1.md](docs/a-verifier/europe-1.md).

### Améliorations

- **Territoires chargés par siècle** : la carte ne télécharge que le siècle affiché et ses voisins (de 10 à 80 Ko compressés par siècle pour l'atlas musulman) au lieu de tous les territoires d'un coup.
- **Atlas régional découpé à son cadre** : dans l'atlas européen, les empires coloniaux s'arrêtent au cadre de la carte.
- **Pipeline multi-atlas** (préparation de l'atlas européen) : une seule base de données pour tous les atlas ; chaque atlas publie sa part dans `public/atlas/<atlas>/`, avec ses propres voisins et son propre rapport des vides. L'atlas musulman est inchangé.

- **Nûl Lamta (Asrir)** : la cité caravanière de l'oasis d'Asrir, dans l'oued Noun (13 km au sud-est de Guelmim), est sur la carte.
  - Du VIIIe siècle à 1055, son repère et sa zone remplissent l'oued Noun, qui était vide.
  - De 1056 au XIIIe siècle, son repère reste visible dans le territoire almoravide puis almohade.
  - Elle a sa fiche et se trouve dans la recherche (« asrir », « lamta »).
  - Elle est une étape de la route de l'or Aghmat – Nûl Lamta – Awdaghust – Koumbi Saleh (900-1200).

  Source : _Grands sites archéologiques_ du ministère de la Culture (AV-3-044).

## [0.5.0] — 2026-12-13 — Carte modulable et routes commerciales

### En bref

La carte s'arrange à la main : légende, fiche, barre des calques et frise se déplacent et restent à leur place. Les routes commerciales passent de 8 à 25, avec des tracés courbes et leurs principales marchandises au survol. Toutes les pages partagent le même gabarit, présenté sur `/design`, et l'intérieur de l'Arabie n'est plus vide après les Abbassides.

### Comment tester

- https://atlas-historique.vercel.app/fr/musulman : déplacer la légende, la fiche d'une dynastie, la barre des calques et la frise par leur poignée ⋮⋮, puis recharger la page. Chacune est restée à sa place, et ↺ la remet à sa place d'origine.
- `/fr/musulman?annee=900&calques=routes&z=5&c=42,28` : survoler Darb Zubayda. L'infobulle affiche « Principaux échanges : pèlerins · textiles · or… ».
- `/fr/musulman?annee=1500&calques=routes&z=3.5&c=88,12` : les routes du golfe du Bengale et des épices sont courbes et restent en mer.
- `/fr/musulman?annee=1745&z=5&c=45,22` : le Najd est nommé (Banou Lam, Shammar).
- `/fr/design` : le catalogue des composants communs.

### Améliorations

- **Page `/design`, catalogue des composants** : la page du système de design montre maintenant, rendus tels quels, tous les composants communs : gabarit et largeurs, fil d'Ariane, titres, encadrés, étiquette de monument, images (avec et sans illustration), emblème et carte d'atlas. Viennent ensuite les palettes, les contrastes et la typographie. Chaque exemple indique le nom du composant et son fichier.
- **Panneaux déplaçables** (ordinateur) : la légende, la fiche (dynastie, personnage, personnages célèbres), la barre des calques et la frise se déplacent par leur poignée ⋮⋮, en la tirant ou avec les flèches du clavier une fois sélectionnée (Maj pour aller plus vite). Chacun reste à sa place d'une visite à l'autre et ne sort jamais de la carte, et les noms écrits sur la carte l'évitent. Le bouton ↺ le remet à sa place. La frise, de toute la largeur, se déplace verticalement. Sur téléphone, rien ne change : tiroir, menu et feuille.
- **Routes commerciales** : on passe de 8 à 25 routes. Les nouvelles :
  - pèlerinage : Darb Zubayda, routes du hajj égyptienne, syrienne et maghrébine ;
  - Sahara : Tlemcen – Touat – Tombouctou, Tripoli – Ghadamès – Kano, Darb al-Arba'in ;
  - Méditerranée : Alexandrie – Mahdia – Palerme – Almería (Geniza), Istanbul – Alexandrie, Fès – Cordoue ;
  - Asie : Tabriz – Bursa (soie persane), Ghazni – Lahore – Delhi ;
  - océan Indien : mer Rouge ottomane, Ormuz – Cambay, Calicut – Aceh – Malacca, Mascate – Zanzibar, et la route des épices Malacca – Moluques.

  Les tracés sont courbes au lieu d'être faits de segments droits ; ils passent toujours par chaque étape, et les routes maritimes ne coupent plus aucune côte ni île. Au survol, l'infobulle donne les principaux échanges de la route (or, sel, girofle, gomme arabique, pèlerins…). Chaque route a son ouvrage de référence (AV-3-042, AV-3-043).

- **Gabarit commun des pages** : toutes les pages partagent maintenant le même en-tête, le même fil d'Ariane, les mêmes titres, les mêmes marges et deux largeurs seulement : une pour les listes et les sources, une pour les fiches et le portail. Avant, chaque page avait ses propres réglages, et les largeurs et les espacements variaient d'une page à l'autre.

### Corrections

- **Intérieur de l'Arabie de 1258 à 1800** : il n'est plus vide entre la chute des Abbassides et l'émirat de Diriyah. Sont désormais nommés :
  - au Najd, les Banou Lam (Najd central et Qasim), les Al Fadl (émirs des Arabes, au nord) et les Shammar (Jabal Shammar) ;
  - dans le Golfe, la province ottomane de Lahsa (1550-1639) et les Bani Yas (Liwa, Abou Dhabi) ;
  - au sud, les sultanats kathiri (Hadramaout), de Mahra et de Lahej.

  Le Rub al-Khali reste vide, car c'est un désert sans État (AV-3-041).

## [0.4.1] — 2026-12-13 — Correctif de la recherche

### En bref

La recherche ne fait plus planter l'application quand on tape « ra » (en cherchant « Rabat », par exemple). La carte nomme aussi les pouvoirs musulmans du Sahara et du Najd qui manquaient.

### Comment tester

- https://atlas-historique.vercel.app/fr/musulman : taper « rabat » lettre à lettre dans la recherche ; la ville est proposée et rien ne casse.
- `/fr/musulman?annee=1745&z=5&c=45,18` : le Yémen porte « Imams zaydites du Yémen (Rassides) », et non plus « Rassid dynasty ».

### Corrections

- **Recherche** : taper « ra » faisait planter toute l'application. Six dynasties n'avaient pas de nom français, et leur entrée de l'index de recherche était vide. Elles ont maintenant un nom français : émirat de Sicile, sultanat du Cachemire, Kedah, Jambi, Majeerteen et imams zaydites du Yémen (au lieu de « Rassid dynasty »). Une entrée sans nom ne peut plus casser la recherche (AV-3-040).
- **Vides du Sahara et du Najd** : sept pouvoirs musulmans, tribaux ou princiers, sont nommés là où la carte restait vide. Ce sont les Banou Hilal dans l'intérieur de l'Ifriqiya (1057-1160), les Banou Sulaym en Cyrénaïque, les Banou Khattab de Zawila et les Awlad Muhammad de Mourzouk au Fezzan, le sultanat de l'Aïr (Agadez), les Kel Ahaggar du Hoggar et les Ukhaydirides de la Yamama. Chacun a un repère et une zone approximative (AV-3-039).

## [0.4.0] — 2026-12-13 — Fiches

### En bref

Chaque dynastie, personnage, bataille et ville a sa page, illustrée et reliée à la carte, en français, en anglais et en arabe. La recherche de l'en-tête trouve aussitôt n'importe quelle fiche, dans n'importe quelle écriture. La carte nomme mieux qui gouverne : zones contestées hachurées, Maghreb de 740 à 800, Ayyoubides de 1169 à 1176, et 18 États musulmans qui étaient affichés en gris.

### Nouveautés

- **Zones contestées** (étape 6) : le nord de Chypre (gris hachuré, rien n'est attribué à la Turquie), la zone tampon de l'ONU, le Cachemire (zones administrées par l'Inde, le Pakistan et la Chine) et le Haut-Karabagh (2020-2023) sont hachurés, avec au survol leur nom selon l'ONU et une note sur les positions des parties. Points à vérifier : AV-6-010.
- **Illustrations des pages** : les pages des personnages, des batailles et des villes ne sont plus seulement du texte. Elles montrent le portrait d'un personnage (ou sa calligraphie), une miniature ou une gravure de la bataille, une photo de la ville, et une vignette pour chaque monument. 1 447 images de Wikimedia Commons, chacune avec son auteur et sa licence. Le Prophète et les Compagnons ne sont jamais représentés (décision 0005) : un bandeau orné prend la place de l'image. Point à vérifier : AV-4-006.
- **Recherche** (étape 5) : le champ de l'en-tête trouve aussitôt dynasties, personnages, batailles et villes, quelle que soit l'écriture. « يوسف » et « Youssef » mènent à Youssef ibn Tachfine, avec ou sans accents et voyelles. Au clavier : flèches, Entrée, Échap. Sur téléphone, une loupe ouvre le champ.
- **Référencement** : plan du site (`/sitemap.xml`, avec les versions dans les trois langues), `robots.txt` et métadonnées Open Graph.
- **Pages des batailles et des villes** (étape 4c) : chaque bataille a sa page, `/fr/musulman/battles/bataille-de-sagrajas` par exemple. On y lit l'année en double calendrier, les belligérants, le lieu, l'État qui tenait le lieu cette année-là et les autres batailles des environs. Chaque ville a aussi la sienne, `/fr/musulman/places/marrakech` par exemple : les dynasties dont elle a été la capitale, la succession des pouvoirs qui l'ont tenue, ses monuments, les personnages qui y ont vécu et les batailles des environs. Les pages de dynastie y renvoient. Points à vérifier : AV-4-001 à 005.
- **Pages des personnages** (étape 4b) : chacun des 906 personnages a sa page, `/fr/musulman/figures/ibn-khaldoun` par exemple. Pour les 175 personnages célèbres, elle reprend en pleine page la fiche du modèle Lumni : nom arabe, vie en double calendrier, domaine, contemporain mondial, biographie Wikipédia, œuvres majeures. Les autres ont leur rôle, leur lieu et leur dynastie. Chaque page liste les personnages contemporains et a un bouton « Situer sur la carte ». Une liste par siècle (`/fr/musulman/figures`) les rassemble. La fiche de personnage de la carte et les pages de dynastie mènent à ces pages.
- **Pages des dynasties** (étape 4a) : chaque dynastie a sa page, `/fr/musulman/dynasties/almoravides` par exemple, sur le modèle de la maquette 03. On y trouve l'emblème, le nom arabe, la période en double calendrier, les capitales, la frise des souverains, les batailles principales, les figures liées, les monuments bâtis sous la dynastie, la mini-carte de l'étendue à l'apogée, les dynasties contemporaines et le bouton « Situer sur la carte interactive ». Une liste par siècle (`/fr/musulman/dynasties`) mène aux 251 pages, en français, anglais et arabe. La fiche de la carte a un lien « Fiche complète de la dynastie ».

### Comment tester

- https://atlas-historique.vercel.app/fr/musulman/dynasties/almoravides, puis `/figures/ibn-khaldoun`, `/battles/bataille-de-sagrajas` et `/places/marrakech`.
- La recherche de l'en-tête : taper « يوسف » ou « Youssef ».
- Sur la carte : `/fr/musulman?annee=2000&z=6&c=33.4,35.2` (nord de Chypre hachuré), `?annee=746&z=6&c=10.1,35.4` (Fihrides), `?annee=1175&z=5&c=31,27` (Égypte ayyoubide), `?annee=1290&z=6&c=50,26.55` (Usfurides).
- En local : `pnpm build && pnpm test:e2e` ; le rapport s'ouvre avec `pnpm exec playwright show-report`.

### Limites connues

- La version de repli testée reste la v0.3.0 : en cas de problème, redéployer son déploiement depuis Vercel.
- Les références académiques saisies à la main (étape 4d) et les débats historiographiques ne sont pas encore sur les pages.
- 84 vides restent sur la carte (`docs/a-verifier/vides-carte.md`) : Sahara, intérieur de l'Arabie, steppes, Inde du Nord-Ouest.
- Entrées du journal à relire : AV-3-036 à 038, AV-4-001 à 006, AV-6-010.

### Outils

- **Audit des vides de la carte** (`pnpm etl:audit-gaps`) : relève, tous les 10 ans, les terres proches de l'atlas qu'aucune dynastie, aucun voisin ni aucune zone ne couvre, et les classe dans `docs/a-verifier/vides-carte.md`, avec un lien vers la carte. Il sert de liste de travail pour nommer tous les voisins et combler les trous (Sahara, intérieur de l'Arabie, steppes, Inde du Nord-Ouest…).

### Corrections

- **Saladin et les Ayyoubides (1169-1176)** : l'Égypte reste fatimide jusqu'en 1171, devient ayyoubide en 1172, et dès 1174 les Ayyoubides tiennent aussi Damas et le Yémen. Avant, la carte de 1175 montrait l'Égypte « zengide », aucun Ayyoubide, et les Fatimides encore au Hedjaz (AV-3-036).
- **Maghreb de 740 à 800** : la carte ne passe plus des Omeyyades au vide puis aux Abbassides. Elle montre la révolte berbère (Maroc perdu par le califat dès 742), les Fihrides de Kairouan dès 745, les Berghouata dès 744, les Warfajuma sufrites à Kairouan (757-758), l'imamat ibadite d'Abu al-Khattab (Tripoli et Kairouan, 757-761), le retour abbasside en 761 et les Idrissides dès 789, à côté du royaume sufrite de Tlemcen, de Nekor, de Sijilmassa et des Rostémides déjà présents. Les zones approximatives portent maintenant le nom corrigé de la dynastie (AV-3-037).
- **États musulmans dessinés en gris** : 18 États musulmans étaient affichés « hors de l'atlas », comme s'ils étaient des voisins non musulmans. Ils ont maintenant leur couleur, leur fiche et leur page. Il s'agit des Ziyadides du Yémen ; des Usfurides, Jarwanides et Jabrides d'al-Hasa et de Bahreïn ; des Nabhanides, des Ya'ariba et de l'imamat d'Oman ; des nawabs du Carnatic et des Talpurs du Sind ; du Moghulistan, des khanats de Tourfan et de Yarkand, de la Horde nogaï et des khanats du Caucase ; de Riau-Lingga, Pahang et Bulungan ; et de la République démocratique d'Azerbaïdjan. Six autres formes sont rattachées à une dynastie qui existait déjà : Hussain Shahi, Tripolitaine ottomane, côte swahilie omanaise, Durrani de Hérat, Hordes blanche et bleue (AV-3-038).

## [0.3.0] — 2026-12-13 — Carte et frise

### En bref

L'atlas du monde musulman devient une carte : les territoires de 610 à aujourd'hui défilent sur une frise en double calendrier. Au survol, on voit la dynastie, son emblème et son suzerain ; au clic, sa fiche. Des calques ajoutent villes, monuments, routes commerciales, batailles et personnages, dont 175 personnages célèbres avec leur fiche. Les États vassaux et protectorats sont nommés comme tels. La carte s'utilise aussi sur téléphone, en français, en anglais et en arabe.

### Comment tester

- https://atlas-historique.vercel.app/fr/musulman : lancer la lecture, survoler et cliquer les territoires, ouvrir « Personnages célèbres ».
- Adresses d'exemple : `?annee=1099` (croisades), `?annee=1340` (Ibn Khaldoun, Ibn Battuta), `?annee=1925&c=-4,34&z=6` (Rif et protectorats au Maroc), `?annee=1900&c=64.4,39.8&z=6` (Boukhara, protectorat russe).
- Sur téléphone, ou avec la vue mobile du navigateur : légende en tiroir, fiche en feuille, un appui pour l'infobulle, un second pour la fiche.
- En local : `pnpm build && pnpm test:e2e` (75 tests, ordinateur et téléphone) ; le rapport s'ouvre avec `pnpm exec playwright show-report`.

### Limites connues

- 25 entrées du journal des données de l'étape 3 restent à vérifier ; voir le bilan dans `docs/a-verifier/bilan-etape-3.md`.
- Les étendues reconstituées (repères et zones) sont approximatives, comme les formes reprises d'une autre année pour certains États dépendants (Boukhara, Khiva, Hyderabad).
- La carte n'a pas encore d'alternative textuelle complète pour les lecteurs d'écran : elle viendra avec les pages de l'étape 4.
- Les fiches complètes (dynastie, personnage, bataille, lieu) et la recherche arrivent aux versions 0.4.0 et 0.5.0.

### Nouveautés

- **États dépendants, lot 4** : khanat de Crimée « (vassal des Ottomans) » de 1478 à 1773 ; Aghlabides, Toulounides et Samanides « (suzeraineté nominale des Abbassides) » ; nawabs du Bengale et d’Awadh « (suzeraineté nominale des Moghols) ». Au survol, le suzerain présent dans l’atlas est nommé.
- **États dépendants, lot 3** : émirat de Boukhara et khanat de Khiva « (protectorat russe) », khanat de Kokand « (vassal de la Russie) » ; principauté d’Hyderabad « (suzeraineté britannique) » de 1799 à 1946 ; émirat d’Afghanistan de 1879 à 1918, sultanats de Zanzibar et de Johor « (protectorat britannique) » ; sultanat Majeerteen « (protectorat italien) ».
- **États dépendants, lot 2** : Koweït, Bahreïn, États de la Trêve et Qatar « (protectorat britannique) » jusqu’à leur indépendance ; Qatar « (vassal des Ottomans) » de 1871 à 1915 ; Irak « (mandat britannique) » de 1921 à 1931 et Syrie « (mandat français) » de 1930 à 1945, avec la forme de leur indépendance pour les années où les sources ne les dessinent pas.
- **Maroc** : la fiche du royaume du Maroc donne ses rois (Mohammed V depuis 1957, Hassan II, Mohammed VI) ; la prise d'Agadir (1541, Saadiens), la bataille d'El Herri (1914) et la bataille d'Anoual (1921, république du Rif) sont sur la carte et dans les fiches. Les repères d'Iligh et de Dila portent leur nom corrigé. La république du Rif, cachée sous la zone espagnole du protectorat, est de nouveau visible et cliquable : une forme incluse dans une autre est dessinée au-dessus.
- **Personnages célèbres** : 175 savants, poètes, voyageurs, mystiques, juristes, artistes, souverains et résistants, sur le modèle de la page Lumni « Personnages célèbres » (dont ses 13 personnages : al-Jahiz, Ibn Sina, Ibn Rushd, Ibn Khaldoun…). Leur médaillon est plus grand et leur nom est écrit sur la carte dès le zoom 3. Un bouton « Personnages célèbres » ouvre la liste par domaine, avec un filtre « Vivants en <année> ». Leur fiche donne le nom arabe et le nom latin (« Ibn Sina (Avicenne) »), la vie en double calendrier, le rôle, la dynastie, le contemporain européen (« Contemporain de Pétrarque »), une biographie tirée de Wikipédia et les œuvres majeures. Elle s'ouvre au clic sur le médaillon, depuis l'infobulle (au toucher) ou depuis la fiche de la dynastie.
- **Téléphone** : la carte s'adapte aux écrans de moins de 768 px. La légende passe dans un tiroir (bouton « Légende »), les calques derrière un bouton « Calques », et la fiche de dynastie devient une feuille posée en bas, à mi-hauteur ou en plein écran par sa poignée. Au toucher, un appui épingle l'infobulle en bas de l'écran, un second appui ouvre la fiche. Frise sur une ligne avec des cibles plus grandes, en-tête compact, aucun défilement horizontal. Sur ordinateur, la légende et la fiche se replient sur leur en-tête.
- **Personnages** : un calque « Personnages » montre les savants, voyageurs, chefs et fondatrices de leur naissance à leur mort, à leur lieu principal, avec un livre ouvert pour icône (aucune figuration). 664 personnages, choisis sur Wikidata selon leur notoriété (au moins 30 éditions de Wikipédia), plus des ajouts à la main comme Fatima al-Fihriya et Maïmonide. Au survol : dates en double calendrier, rôles, lieu, dynastie et, au clic, l'article Wikipédia. La fiche de chaque dynastie liste ses personnages les plus connus, les plus proches de l'année choisie d'abord ; un clic situe le personnage et va à sa naissance. Exemples : Ibn Battuta à Fès en 1340, Ibn Rushd à Marrakech en 1190.
- **Le Prophète** : affiché à Médine, « prophète, fondateur de l'islam », sans dynastie (aucun État de l'atlas avant 633) et sans aucune figuration.
- **Noms des personnages** : le nom arabe d'abord, le nom latin entre parenthèses, comme « Ibn Rushd (Averroès) ».
- **Abdelkrim el-Khattabi** : chef de la résistance rifaine, placé à Ajdir et rattaché à la république du Rif. Les souverains les plus connus (Saladin…) sont aussi sur le calque des personnages : 850 personnages au total.
- **Émirat d'Iligh et zaouïa de Dila** : le sud et le centre du Maroc, perdus par les Saadiens après 1609, ne sont plus vides. Repères et zones reconstituées pour l'émirat des Semlalis au Tazeroualt (1614-1670) et les Dilaïtes du Moyen Atlas (1637-1668), jusqu'à Moulay Rachid.
- **Batailles en français** : 948 batailles que Wikidata ne nomme qu'en anglais ont un nom français déduit par règles fixes (« Siege of Raqqa » → « Siège de Raqqa », « Action of 2 July 1518 » → « Combat du 2 juillet 1518 »).
- **États vassaux et protectorats** : un État dépendant garde sa couleur, avec la mention entre parenthèses jusqu'à son indépendance, sur la carte, dans la légende et au survol. Premier lot : Maroc « (protectorat français) » et zone nord « (protectorat espagnol) » de 1912 à 1956, au lieu de la Troisième République ; Tunisie « (protectorat français) » de 1881 à 1956 ; Égypte « (vassal des Ottomans) » jusqu'en 1913, puis « (protectorat britannique) » jusqu'en 1922 ; régences d'Alger et de Tripoli et beylicat de Tunis « (vassal des Ottomans) ». L'Égypte du khédivat (1866-1884), en gris jusqu'ici, rejoint la dynastie de Méhémet Ali.
- **Saadiens à Tombouctou** : la boucle du Niger est saadienne dès la conquête de 1591 (et non de 1595 à 1599 seulement) et jusque vers 1618 ; le Songhaï est réduit au Dendi dès 1591. Le pachalik de Tombouctou suit, « (suzeraineté nominale du Maroc) » jusqu'en 1659, puis un repère à Tombouctou de 1737 à 1833.
- **Zones reconstituées** : les États que les sources ne dessinent pas ont désormais une étendue approximative, au lieu d'une zone vide. Elle est calculée autour de leurs villes attestées et affichée pâle, avec un contour en pointillés. Premier lot au Maghreb : Maghraouas, Banou Ifren, Midrarides de Sijilmassa, royaume sufrite de Tlemcen et royaume de l'Aurès. Le survol dit que l'étendue est reconstituée et donne les sièges et la source.
- **Maghraouas et Banou Ifren** : en 1042, le nord du Maroc et l'ouest de l'Algérie n'apparaissent plus vides. Repères à Fès et Sijilmassa (Maghraouas), Salé et Tadla (Banou Ifren), avec leurs dates et leur source (Encyclopédie berbère) au survol et leur nom sur la carte. La légende explique le fond sombre : pas de frontière connue, pas forcément une terre vide.
- **Calques de la carte** : cinq boutons en haut de la carte (villes, monuments, routes commerciales, batailles navales, batailles), comme la maquette. Chaque point a un médaillon : épées croisées pour une bataille, tour pour un siège, ancre pour une bataille navale, arc pour un monument. Une bataille reste affichée dix ans. Au survol : type, année en double calendrier, belligérants et lieu ; au clic, lien vers l'article Wikipédia. Les villes sont les capitales des dynasties aux années où elles le sont, jamais avant leur fondation ; les 74 monuments apparaissent à leur construction.
- **Routes commerciales** : 8 routes tracées à la main et datées (route de la soie, routes transsahariennes, océan Indien, mer Rouge, côte swahilie, Volga). Leurs ouvrages de référence sont sur la page des sources.
- **Adresse partageable** : l'adresse garde les calques masqués, le zoom et le centre de la carte (`?annee=1099&z=7&c=35.22,31.78`).
- **Carte des territoires** : l'atlas du monde musulman affiche une carte MapLibre (fond Natural Earth, sans frontières modernes) avec les territoires de l'année choisie et leur légende. Changer d'année ne recharge rien : les formes sont filtrées dans le navigateur. Deux dynasties voisines et contemporaines ont des couleurs différentes.
- **Frise interactive** : une seule barre posée en bas de la carte, comme la maquette : bouton Lecture, ligne « Année 1099 ap. J.-C. / 492-493 H (XIe siècle / Ve siècle H.) » et un curseur de 610 à aujourd'hui où chaque grande ère (Rachidoune, Omeyyades, Abbassides, Sultanats…) a la même largeur. La carte suit en direct. Flèches du clavier (±1 an), Page précédente et suivante (±10 ans), et un clic sur la ligne de l'année pour la saisir. L'adresse garde l'année, sans recharger la page.
- **Voisins en gris** : les États hors de l'atlas (Empire byzantin, Francs, Tang, royaumes indiens…) apparaissent en gris, avec leur nom et leurs dates au survol ; la carte n'a plus de grands vides là où existaient des États.
- **Repères nommés** : les royaumes dont on ne connaît pas l'étendue, comme le royaume berbère de l'Aurès (610-703) ou l'émirat midraride de Sijilmassa (757-977), sont marqués d'un rond à leur centre, avec « étendue inconnue » au survol, plutôt que par des frontières inventées.
- **Maroc alaouite après 1956** : le royaume indépendant prolonge les Alaouites sur la carte.
- **États contemporains** (étape 6 avancée) : les 46 États à majorité musulmane, du Sénégal à l'Indonésie, sont en couleur après leur indépendance (Algérie depuis 1962, Mali depuis 1960…), au lieu d'apparaître en gris « hors de l'atlas ». Plus la république du Rif (1921-1926) et le Turkestan oriental (1944-1946).
- **Noms officiels** : après l'époque des dynasties, chaque État a son entrée et son nom officiel (ONU) : royaume du Maroc depuis 1956, République islamique d'Iran, République algérienne démocratique et populaire… Les régimes successifs sont distincts : royaume de Libye, République arabe libyenne, Jamahiriya, État de Libye.
- **Palestine** : la Cisjordanie avec Jérusalem-Est et la bande de Gaza forment le Territoire palestinien occupé depuis 1967, en couleur avec un contour en pointillés et une note (terminologie de l'ONU) ; Gaza sous administration égyptienne de 1948 à 1967.
- **Sinaï et Golan occupés** : le Sinaï (1956-1957, 1967-1982) reste égyptien et le Golan (depuis 1967) syrien, en pointillés avec une note, comme la Palestine.
- **Sahara occidental** : dans la couleur du Maroc depuis 1979 (contrôle de fait), avec au survol une note sur son statut contesté selon l'ONU.
- **125 dynasties de plus** : taïfas d'al-Andalus, émirats de Nekor, de Crète et de Sicile, Saffarides, Zengides, Rassoulides, sultanat de Roum et beyliks anatoliens, Qara Qoyunlu et Aq Qoyunlu, khanats de Crimée, de Kazan et de Boukhara, sultanats du Deccan, d'Asie du Sud-Est et d'Afrique, Qadjars, Durrani…, plus les Midrarides (174 au total).
- **Emblème au survol** : l'infobulle montre les armoiries ou, à défaut, le drapeau de l'État (Wikimedia Commons), sur une pastille claire, avec auteur et licence, et prévient quand l'emblème d'une période ancienne est tardif ou reconstitué.
- **Infobulle de la maquette** : médaillon de l'emblème, dates en double calendrier « (431 – 542 H / 1040 – 1147) », capitales (« Azougui / Aghmat / Marrakech »), souverain de l'année avec son nom arabe, résumé court de Wikipédia, figures notables et « Voir la fiche complète → ». Le clic ouvre la fiche et épingle l'infobulle, dont le lien devient cliquable.
- **Hachures** : les territoires vassaux (hachures serrées) et sous suzeraineté nominale (hachures espacées) se distinguent sur la carte, avec une clé dans la légende.
- **Dynasties prolongées par la source** : quand la carte de Cliopatria prolonge une dynastie après sa fin (califat fatimide jusqu'en 1176 au lieu de 1171), la forme reste mais en couleur atténuée, sort de la légende, et l'infobulle le dit. Les phases tardives reconnues (Songhaï du Dendi, Almoravides des Banu Ghaniya…) restent normales.
- **Sultanat de Delhi** : une forme par dynastie (Mamelouks, Khaljis, Tughluqides, Sayyides, Lodis) au lieu de deux formes superposées.
- **Couleurs des maquettes** : bleu `#17232D` et or `#CCBC9A` pour l'atlas du monde musulman, avec une mer et des terres bleu-gris.
- **Fiche de dynastie illustrée** : en tête de fiche, une œuvre ou un monument d'époque (Wikimedia Commons, avec auteur et licence) : mosaïque omeyyade de Damas, Maqamat d'al-Hariri, qoubba almoravide, Koutoubia, mosquée Süleymaniye… ; sinon un bandeau orné avec l'emblème.
- **Fiche de dynastie au clic** : cliquer sur un territoire ouvre une fiche compacte, de largeur fixe et sans défilement horizontal, à côté de la carte (à gauche en arabe) : illustration, résumé, frise des souverains à curseur, les 3 batailles les plus proches de l'année avec leurs belligérants (« Royaume de León · Royaume de Castille · Almoravides ») et le souverain de l'année entouré de son prédécesseur et de son successeur. Cliquer sur un souverain mène à son avènement ; sur une bataille, à son année, avec la carte centrée sur le lieu. Échap ou la croix ferment la fiche.
- **Relief ombré** : montagnes et vallées (Atlas, Zagros, Hindou Kouch, Alpes…) apparaissent en ombres et lumières sur la carte, par-dessus les couleurs des dynasties.
- **Frontières actuelles en repère** : les frontières d’aujourd’hui sont tracées en traits fins par-dessus les dynasties, pour situer leur étendue (pointillés pour les frontières contestées). Une case de la légende les masque.
- **Images disparues** : si une illustration ou un emblème disparaît de Wikimedia Commons, la fiche montre le bandeau orné et l'infobulle un médaillon vide, au lieu d'une image cassée.
- **Crédits regroupés** : l’infobulle et la fiche n’affichent plus de mentions de source ; la page « Sources et licences » donne pour chaque dynastie l’article Wikipédia du résumé, l’illustration et l’emblème avec leur auteur et leur licence. La carte y renvoie par le lien « Sources et crédits ».
- **En-tête de la maquette** : titre de l'atlas en or avec son nom dans les deux autres langues, choix de langue « FR / AR / EN » et champ de recherche (actif à l'étape 5).
- **Noms sur la carte** : chaque dynastie a son nom écrit sur son territoire, en capitales grasses (Inter, IBM Plex Sans Arabic, comme la maquette), avec son nom arabe en dessous sur les grands empires ; les voisins en gris et les mers (Méditerranée, mer Rouge, golfe Persique…) sont nommés aussi. Les noms suivent le zoom, ne se chevauchent pas, évitent la légende et s'écrivent dans la langue de la page.
- **Survol** : passer sur un territoire affiche le nom de la dynastie, ses dates et, le cas échéant, son suzerain ; ses contours sont mis en évidence. Survoler une ligne de la légende met aussi la dynastie en évidence sur la carte.

### Détails

- Frise au clavier : après un clic sur la carte ou dans la fiche d'une dynastie, et une fois la fiche fermée, les flèches et Page précédente / suivante font toujours avancer l'année. Avant, elles déplaçaient la carte, ne faisaient rien, ou s'arrêtaient aux dates de la dynastie.
- Curseur de la frise bloqué au glissement quand un texte de la page était sélectionné (dans la fiche d'une dynastie, par exemple) : le navigateur faisait glisser le texte au lieu du curseur. Corrigé.

- `pnpm etl:export-map` écrit les données de la carte dans `public/atlas/` (GeoJSON statique plutôt que PMTiles : 180 Ko compressés, voir `docs/specs/2026-12-11-carte.md`).
- `pnpm etl:export-map` écrit aussi `public/atlas/musulman/details.<langue>.json` : résumé court, lien Wikipédia, souverains datés (avec leur nom arabe) et 3 capitales de chaque dynastie, chargés après la carte.
- Le worker de MapLibre est versionné dans `public/vendor/` (copié au build, il manquait au déploiement Vercel : carte vide en production). Après une mise à jour de `maplibre-gl`, lancer `pnpm build` et versionner le nouveau fichier ; un test vérifie la correspondance.
- Voisins du XXe siècle plus précis (simplifiés à 2 km au lieu de 10 km) : Israël ou le Liban ne sont plus en escalier à côté du Territoire palestinien occupé.
- Barre de défilement de la légende aux couleurs du thème (fine, curseur doré) au lieu de celle du navigateur.
- Petits États voisins aux dates exactes après 1900 (au lieu d'une forme par décennie) : la forme d'Israël avec le Sinaï ne déborde plus de 1983 à 1989.
- Les États-Unis ne sont plus dessinés en voisin : Cliopatria y range l'Irak occupé (2003-2011), qui restait affiché jusqu'en 2019. Les zones contestées encore non tracées (Gaza, nord de Chypre…) attendent la décision 0005.
- Les Berghouata portaient l'identifiant Wikidata de Casablanca (erreur reprise de Cliopatria) : corrigé (AV-3-007).

- Accessibilité : test axe-core (WCAG 2 A et AA) sur la carte en français et en arabe, le portail et les sources ; les cartes « Bientôt » du portail ne sont plus grisées en bloc (contraste AA du sous-titre).
- Bilan de l’étape 3.5 (journal des données, performance, accessibilité) : `docs/a-verifier/bilan-etape-3.md`.
- PR de l’étape : #25 à #51 ; données à vérifier : AV-3-001 à AV-3-035.

## [0.2.0] — 2026-12-11 — Pipeline de données

### En bref

La base se remplit : 48 dynasties du monde musulman avec leurs territoires datés, 579 souverains, 1 604 batailles et sièges et 1 137 lieux, des résumés Wikipédia en français, anglais et arabe, et 1 879 images avec leur licence. Tout vient de sources ouvertes (Wikidata, Wikipédia, Commons, Cliopatria), par un pipeline sans LLM, relu par des fichiers éditoriaux versionnés. Rien de nouveau à l'écran : la carte arrive à la v0.3.0 et les fiches à la v0.4.0.

### Nouveautés

- **Dynasties et territoires** : 48 dynasties, de l'État rashidun aux Alaouites, avec 718 formes datées tirées de Cliopatria. Les suzerainetés sont notées (nominale, vassale) avec le suzerain.
- **Souverains, batailles et lieux** : qui règne sur quelle dynastie et quand, qui a combattu où, les capitales et les lieux des batailles, en relations datées. 46 dynasties sur 48 ont leurs souverains.
- **Textes et images** : l'introduction des articles Wikipédia en trois langues, avec la révision lue (attribution CC BY-SA). Une image par usage (portrait, tughra, photo, illustration de bataille, emblème) avec auteur et licence.
- **Politique éditoriale** (décision 0005) : pas de représentation figurative des prophètes, des Compagnons et des Ahl al-Bayt ; leurs images sont masquées, les calligraphies restent.
- **Dates discutées** : quand les sources divergent (Wikidata, Cliopatria, Bosworth), la date retenue a sa source et les autres sont gardées comme variantes. Ayyoubides jusqu'en 1250, Saadiens depuis 1510, Alaouites depuis 1631.
- **Ouvrages de référence** : 24 chroniques, études et jeux de données (al-Tabari, Ibn Khaldoun, Bosworth, Hodgson, Kennedy…), saisis à la main.
- **Contrôle de qualité** : `pnpm etl:check` vérifie les dynasties témoins et tient à jour la liste de ce qui manque ou diverge ; `docs/a-verifier/` recense les cas relus à la main, futures issues communautaires.
- **Production** : le workflow manuel `seed-production` charge la base Neon.

### Comment tester

```sh
pnpm install
pnpm db:migrate
pnpm etl:all        # environ une heure la première fois (cache data/raw/), quelques minutes ensuite
pnpm build && pnpm exec next start -p 3300
```

- http://localhost:3300/api/health : `"entities": 3368, "territories": 718`.
- `docs/a-verifier/controle-automatique.md` : « Manques bloquants (dynasties témoins) : aucun », tableau des 48 dynasties, 18 dates disputées.
- Requêtes d'exemple (souverain d'une dynastie à une année, batailles d'une dynastie, dynasties présentes en 1099) : guide, §6.
- Production, après le workflow `seed-production` : https://atlas-historique.vercel.app/api/health indique les mêmes nombres.

### Limites connues

- Rien de visible à l'écran : carte et frise à la v0.3.0, fiches à la v0.4.0.
- Horde d'or et Kanem-Bornou sans souverain, et plusieurs dynasties incomplètes (Toulounides, Hamdanides, Ghourides, Timourides…) : les données manquent sur Wikidata (`docs/a-verifier/etape-2.md`).
- 315 entités sans résumé Wikipédia, environ 800 batailles sans nom français ; l'affichage se repliera sur l'anglais.
- État de Médine (622-632) sans forme, en attente d'une carte citée.
- Les notices des ouvrages de référence sont à relire (éditions, ISBN), et aucune citation précise n'est encore rattachée aux fiches (étape 4).

### Détails

- Pipeline de données, première partie : liste de départ de 48 dynasties (`data/curated/polities.csv`), fiches depuis Wikidata (noms FR/EN/AR, alias, dates avec leur précision), chargement idempotent en base (`pnpm etl:fetch-wikidata`, `pnpm etl:seed`).
- Territoires datés depuis Cliopatria v0.2.2 (`pnpm etl:build-geo`) : 718 formes pour les 48 dynasties, suzerainetés nominales et vassalités avec leur suzerain (Ayyoubides et sultanat de Delhi sous les Abbassides, Ilkhanat et Horde d’or sous les Yuan), simplification topologique, géométries rendues valides, version et empreinte figées (`data/sources.lock.json`).
- Graphe historique depuis Wikidata (`pnpm etl:fetch-graph`) : souverains avec leurs années de règne, 1 604 batailles et sièges, 1 137 capitales et lieux, reliés par 4 024 relations datées. Fonctions de souverain choisies à la main quand Wikidata ne les rattache pas (`data/curated/ruler-positions.csv`), et familles régnantes (`data/curated/ruler-families.csv`) : 579 souverains pour 46 des 48 dynasties.
- Alaouites ajoutés comme dynastie.
- Résumés Wikipédia en français, anglais et arabe (`pnpm etl:fetch-wikipedia`) pour 3 038 entités, avec l'article et la révision lus pour l'attribution CC BY-SA ; 1 879 images Commons (portraits, tughras, photos de lieux, illustrations de batailles, emblèmes) avec auteur et licence.
- Décision 0005 appliquée : les images figuratives des prophètes, des Compagnons et des Ahl al-Bayt, et des scènes qui les représentent, sont masquées (liste relue dans `data/curated/overrides.yaml`).
- Contrôle de qualité (`pnpm etl:check`) : manques bloquants sur les dynasties témoins, rapport versionné `docs/a-verifier/controle-automatique.md`, 18 dates disputées chargées dans `disputes` avec leurs sources.
- Dates corrigées à la main avec leur source (`overrides.yaml`) : Ayyoubides jusqu'en 1250, Saadiens depuis 1510, Alaouites depuis 1631 ; 24 ouvrages et jeux de données de référence (`sources.yaml`).
- Le Maroc de 1670 à 1911 est rattaché aux Alaouites ; les entités sorties du pipeline sont supprimées au chargement.
- Journal des données à vérifier (`docs/a-verifier/`) : cas douteux ou incomplets repérés à chaque étape, à corriger à la source.
- Normalisation de recherche latin et arabe (accents, voyelles brèves, alef, ya, ta marbuta).
- `/api/health` indique le nombre d’entités et de territoires en base.
- Workflow manuel `seed-production` (GitHub Actions) : migrations puis pipeline complet sur Neon, cache des téléchargements, rapport de contrôle en artefact.

## [0.1.0] — 2026-12-11 — Socle

### En bref

L’application existe : un portail et l’atlas du monde musulman, en français, anglais et arabe (de droite à gauche), avec une frise en double calendrier et une base de données PostGIS prête à recevoir les données. Pas encore de carte (v0.3.0) ni de données historiques (v0.2.0).

### Nouveautés

- **Portail** : six atlas, l’atlas mondial en premier. L’atlas du monde musulman est ouvert ; mondial, africain (nouveau), européen, asiatique et Amériques sont annoncés « Bientôt disponible », chacun dans son thème.
- **Cartes d’illustration** : chaque atlas montre sa zone (terres Natural Earth, teintées à ses couleurs) sur sa carte du portail, sur sa page et dans l’aperçu de la carte ; la carte du monde sert de fond au titre du portail. Régénération : `pnpm maps:generate`.
- **Atlas du monde musulman** : frise « Année 1099 ap. J.-C. / 492-493 H — XIe siècle », boutons ±1 et ±10 ans, saisie d’une année, période bornée de 610 à aujourd’hui, mention « avant l’Hégire » avant 622. L’année est dans l’URL : un lien partagé ouvre la même année.
- **Trois langues** : FR, EN, AR. En arabe, toute l’interface s’inverse, avec des polices arabes, et les nombres restent dans le bon ordre (« 492-493 »). Changer de langue garde la page et l’année.
- **Base de données** : Postgres avec PostGIS (Neon en production, PGlite en local), schéma du graphe historique (entités, relations datées, territoires, sources, citations, débats, images), recherche floue sans accents.
- **Pages annexes** : « Sources et licences », `/design` (palettes et contrastes des sept thèmes), `/api/health` (version de l’application et de PostGIS).

### Comment tester

```sh
pnpm install
pnpm db:migrate     # base locale PGlite dans .pglite/
pnpm dev            # http://localhost:3000
```

- http://localhost:3000/fr : le portail, six atlas illustrés ; http://localhost:3000/fr/africain : l’atlas africain à venir ; http://localhost:3000/ar : le même en arabe, de droite à gauche.
- http://localhost:3000/fr/musulman?annee=1099 : « 492-493 H — XIe siècle » ; cliquer « +10 ans » mène à 1109.
- http://localhost:3000/api/health : `"database": { "status": "ok", "postgis": "3.x" }`.
- Résultats des tests dans le navigateur : `pnpm test:ui` (tests unitaires et couverture), `pnpm build && pnpm test:e2e && pnpm test:e2e:report` (rapport Playwright sur http://localhost:9323).

Toutes les URL et le résultat attendu : guide, §4.

### Limites connues

- Pas encore de carte interactive : la zone montre une illustration statique (carte MapLibre à la v0.3.0).
- La base est vide : le pipeline de données arrive à la v0.2.0.
- La frise n’a pas encore de lecture automatique ni de curseur glissant (avec la carte).
- Les adresses des atlas sont en français dans toutes les langues (`/en/musulman`).

### Détails

- PR #4 (application) et #5 (base de données) ; issues #2 et #3.
- Spec : `docs/specs/2026-12-10-socle.md`. Documentation : `docs/00-guide.md`, `docs/architecture.md`, `docs/quality.md`, `docs/releasing.md`.
- Qualité : 98 tests unitaires (couverture 100 % de la logique), 6 tests d’intégration de la base, 16 tests E2E, CI complète.

## [0.0.1] — 2026-12-10 — Cadrage

### Ajouté

- Spécifications de la V1 (Atlas du monde musulman, 610 – aujourd'hui) : vision, données, interface, pipeline.
- Maquettes de référence (portail, carte, fiche, déclinaisons de thème).
- Essai de couverture de Cliopatria et ses scripts (`scripts/spike/`), avec son rapport (`docs/05-couverture-cliopatria.md`).
- Guide de bout en bout (`docs/00-guide.md`), règles de contribution, procédure de release.

### Décidé

- Routage par chemin (`/[locale]/musulman`), tuiles PMTiles filtrées par année, Drizzle, pipeline en TypeScript sans LLM.
- Sources géographiques et licences (décision 0004), politique éditoriale (décision 0005).

[Non publié]: https://github.com/anassasrir/atlas-historique/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v1.2.0
[1.1.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v1.1.0
[1.0.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v1.0.0
[0.16.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.16.0
[0.15.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.15.0
[0.14.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.14.0
[0.13.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.13.0
[0.12.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.12.0
[0.11.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.11.0
[0.10.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.10.0
[0.9.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.9.0
[0.8.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.8.0
[0.7.2]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.7.2
[0.7.1]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.7.1
[0.7.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.7.0
[0.6.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.6.0
[0.5.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.5.0
[0.4.1]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.4.1
[0.4.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.4.0
[0.3.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.3.0
[0.2.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.2.0
[0.1.0]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.1.0
[0.0.1]: https://github.com/anassasrir/atlas-historique/releases/tag/v0.0.1
