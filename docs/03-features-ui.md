# 03 — Spécifications Fonctionnelles & UI

## 1. Portail (`/[locale]`)

Maquette de référence : `docs/mockups/08-portail-carte.png`.

- **En-tête** : arabe d'un côté, titre au centre, français, anglais et recherche de l'autre.
- **Carte du monde plein écran** (`PortalMap`, SVG statique sans MapLibre), avec les frontières actuelles. Un bouton classe les atlas :
  - **Par région** (par défaut), du plus ancien au plus récent (première année de la frise) : Afrique, Asie, Amériques, Europe, et l'Océanie annoncée (« Bientôt disponible », sans atlas). Comme pour les religions, chaque atlas a son aire tirée de ses données, découpée au contour de sa région (`portal.outline` dans `src/atlases/config.ts`) : Moyen-Orient en Asie, Anatolie et Caucase en Europe, Europe jusqu'à l'Oural (et jusqu'à 75° E au nord de 62° N), Asie jusqu'à l'océan Arctique, Sibérie comprise. Les rectangles d'origine restent disponibles (`DRAWING` dans `PortalMap`, valeur `frame`). Au survol, l'aire garde sa place et prend sa couleur vive, les autres s'atténuent et les étiquettes s'effacent ; l'encart s'ouvre à côté de l'aire, à la place qui la recouvre le moins (`panelSpot` dans `scripts/maps/area.ts`, calculée par `pnpm maps:generate`).
  - **Par religion**, du plus ancien au plus récent : hindou, juif, bouddhiste, chrétien, musulman. Chaque atlas religieux a son aire, tirée des territoires de l'atlas (terres tenues au moins deux siècles, ou encore aujourd'hui), dans ses couleurs ; les aires se chevauchent là où les religions officielles se sont succédé (Espagne, Anatolie, Inde). Le portail rouvre la dernière vue choisie (`localStorage`, clé `portal-view`). Les deux vues colorent les terres sur mer sombre, avec des étiquettes encadrées ; le monde musulman y est vert. Les mondes chrétien (v1.8.0), bouddhiste et hindou (v1.9.0) et juif (v1.10.0) sont ouverts : leurs États sont ceux dont c'est la religion officielle (`scripts/etl/religions.ts`), corrigée à la main.
- **Interactions** : au survol ou au focus, la région grandit et un encart présente l'atlas ; un clic ouvre l'atlas. Au toucher, un appui ouvre l'encart. Échap ferme.
- **Couleurs (v1.20.0)** : une teinte distincte par atlas, la même sur la ligne du portail, sur sa carte et dans ses pages (`src/theme/themes.ts`, `portal.colors`) : latérite et ocre (Afrique), laque cramoisie (Asie), jade (Amériques), bleu roi (Europe), lotus magenta (hindou), bleu tekhelet (juif), safran (bouddhiste), pourpre et or (chrétien) ; portail, mondial et musulman inchangés.
- **Téléphone** : la carte est remplacée par l'atlas mondial en bandeau, « Ou un atlas en particulier », puis le même choix « Par région / Par religion » que sur la carte (`PortalViewToggle`, vue gardée d'une visite à l'autre par `src/lib/portal-view.ts`) et une ligne tactile par atlas de la vue (`AtlasRow` : emblème, nom, période ; « Bientôt disponible » pour l'Océanie). La page tient sur un écran environ.
- **Atlas mondial** : un bandeau en tête de page, sur téléphone comme sur ordinateur (`WorldBanner`) : carte du monde, nom, phrase, nombre d'atlas réunis et bouton « Ouvrir la carte du monde » (`portal-world`). Dessous, « Ou un atlas en particulier » et le choix « Par région / Par religion », sur une ligne. Chaque atlas garde sa période ; dans un atlas, le menu « Même année dans… » de l'en-tête ouvre un autre atlas à la même année, et un bandeau signale une année hors période (ticket 89, décision 0011 du dépôt docs).

## 2. Carte (`/[locale]/musulman?annee=1099&z=4&c=lng,lat`, état partageable dans l'URL)

### A. Barre Supérieure (Header)

- Le même en-tête (`SiteHeader`) sur toutes les pages, portail compris : hauteur fixe (56 px, 64 px sur grand écran) et titre sur une ligne, dans toutes les langues ; seul le sens de lecture s'inverse en arabe.
- Bouton « Accueil » (`HomeButton`), puis emblème et nom de l'atlas dans sa police (`AtlasTitle`), ou le nom du site sur le portail. Le titre n'est pas un lien.
- **V2**, vue `Atlas Mondial` : pilules de filtrage rapide par sphère (`Tous`, `Monde Musulman`, `Europe`, `Asie`, `Amériques`, `Afrique`).
- Barre de recherche globale avec autocomplétion (recherche simultanée dans les dynasties, souverains, batailles et villes).
- Sélecteur de langue : un bouton de largeur fixe (globe et code de la langue) qui déplie Français, العربية et English, chacune écrite dans sa langue ; la page et l'année sont gardées.

### B. Panneau des Calques (Layers) & Outils

- Calques **désactivés par défaut** : la carte s'ouvre sur les territoires seuls. Bouton « Tout afficher » / « Tout masquer » en tête de la barre des calques ; l'adresse garde la liste des calques affichés (`?calques=villes,batailles`), et rien quand aucun ne l'est.
- Repères nommés (États sans forme connue) : petit point dans la couleur de l'État (celle de sa zone reconstituée), cerclé de sombre, qui grandit avec le zoom.
- Zones reconstituées (v1.19.0) : le nom de l'État est écrit une fois, en italique, au centre de sa plus grande zone de l'année, et le point disparaît quand le siège est dans sa zone. Il reste quand le siège est hors de la zone ou sous la zone d'un autre État. Les zones des voisins hors de l'atlas n'ont plus qu'un contour fin en pointillés ; sur téléphone, ce contour n'apparaît qu'en zoomant (leurs noms restent). Toucher une zone ouvre l'infobulle, avec ses sièges et sa source.

- Toggle **Villes & Centres intellectuels** (ex: Kairouan, Cordoue, Bagdad, Fès, Le Caire).
- Toggle **Monuments & Architecture** (apparition à l'année de construction).
- Toggle **Batailles & Conflits**.
- **V2** — Toggle **Routes commerciales & Savoirs** (Route de la Soie, routes transsahariennes, routes du Hajj).
- **V2** — Bouton **Mode Comparateur (Split-Screen)** : divise l'écran en deux cartes synchronisées avec deux curseurs temporels indépendants (ex: `750` vs `1250`).
- **V2** — Bouton **Mode Récit (Storytelling)** : ouvre un tiroir de parcours historiques guidés qui animent automatiquement la carte et la frise étape par étape.

**Zone de la carte** (`extent`) : un atlas régional ne recule ni ne glisse au-delà de sa zone. L'extérieur est masqué, sans survol ni étiquette, et les points hors zone ne sont pas affichés. Seul l'atlas mondial montre toute la carte.

### C. Interactions sur la Carte (MapLibre GL JS)

1. **Survol (Hover) d'un territoire :**
   - Mise en surbrillance de la bordure du polygone. Les territoires vassaux, nominaux ou contestés sont hachurés ou en pointillé ; l'infobulle nomme leur suzerain.
   - Affichage d'une **Infobulle (Popup)** compacte et élégante :
     - Insigne / blason / calligraphie de la dynastie.
     - Nom de l'entité + dates d'existence (Grégorien + Hégirien).
     - Dirigeant actuel à l'année sélectionnée (ex: _Youssef ben Tachfine — Émir_).
     - Résumé historique court (2-3 lignes).
     - Liste cliquable des **Figures notables** actives dans cette région à cette époque.
     - Lien _« Cliquer pour ouvrir la fiche » au survol, « Ouvrir la fiche » une fois épinglée_ (la fiche est le panneau de la carte ; la page entière s'ouvre depuis la fiche).
   - **Zones contestées contemporaines** (décision 0005, étape 6) : nord de Chypre et zone tampon de l'ONU (depuis 1974), Cachemire (zones administrées par l'Inde, le Pakistan et la Chine, depuis 1949, 1962 ou 1984), Haut-Karabagh (2020-2023). Hachures dans l'autre sens que les vassaux et contour en tirets, par-dessus la couleur du contrôle de fait : gris pour un voisin (nord de Chypre, Cachemire administré par l'Inde), couleur du Pakistan ou de l'Azerbaïdjan sinon. Au survol : nom selon l'ONU, « Zone contestée » et une note sur les positions des parties. Formes de Natural Earth `ne_10m_admin_0_disputed_areas` v5.1.2, dates dans `data/curated/contested-zones.csv`.
2. **Marqueurs d'Événements (Batailles / Sièges) :**
   - Icônes distinctives affichées uniquement lorsque la frise est positionnée sur l'année de l'événement (avec option pour afficher les batailles de la décennie).
   - **Au survol du marqueur :** Popup affichant le titre de la bataille, la date exacte, les belligérants, les commandants, l'issue, et un lien _"Consulter les détails →"_.
3. **Clic sur un territoire ou un élément :**
   - Ouvre soit un **tiroir latéral rapide** (Quick Preview), soit la **page encyclopédique complète**.

### D. Barre Temporelle (Timeline Slider)

- Fixée en bas de l'écran, ergonomique et fluide.
- Affichage grand format de l'année sélectionnée en **Grégorien** et **Hégirien** + siècle correspondant (ex: `Année 1099 ap. J.-C. / 492-493 H — XIe Siècle`).
- Contrôles : Bouton Lecture/Pause (avance automatique année par année), `-10 ans`, `-1 an`, `+1 an`, `+10 ans`, et champ de saisie directe d'une année.
- Repères visuels des grandes ères historiques sur la barre de progression.

### E. Personnages célèbres (modèle Lumni)

- Médaillon plus grand, nom écrit sous le médaillon dès le zoom 3 (les plus connus d'abord, sans chevauchement).
- Bouton « Personnages célèbres » dans la barre des calques : liste par domaine, par date de naissance, avec un filtre « Vivants en <année> ». Un clic ouvre la fiche et situe le personnage (à l'année choisie s'il vit alors, sinon au milieu de sa vie).
- Fiche (`FigurePanel`, même place que la fiche de dynastie, feuille du bas sur téléphone) : portrait avec son crédit ; domaine ; vie en double calendrier ; rôle et lieu ; bouton vers la dynastie liée ; « Contemporain de » ; biographie (introduction Wikipédia, lien vers l'article) ; œuvres majeures. Le portrait apparaît aussi dans l'infobulle. Aucune image pour les prophètes, les Compagnons et les Ahl al-Bayt (décision 0005).
- Fiche d'un pays : cinq personnalités proches de l'année choisie, avec des domaines variés, et le lien « Toutes les personnalités » vers la page du pays, où elles sont groupées par domaine (lettres, arts, musique, cinéma, sport…).
- Ouverture : clic sur le médaillon (ordinateur), « Ouvrir la fiche » dans l'infobulle épinglée (toucher), ou depuis la section « Personnages » d'une fiche de dynastie.

### F. Disposition adaptative (téléphone et bureau)

Disposition fixe, non configurable, choisie selon la largeur de l'écran (seuil : 768 px).

- **Bureau** (≥ 768 px) : légende en haut à gauche, calques en haut à droite, fiche de la dynastie à droite sous les calques. La légende et la fiche se replient sur leur en-tête par un bouton chevron ; le repli de la légende est gardé dans le navigateur (`localStorage`, clé `atlas.legendFolded`).
- **Téléphone** (< 768 px) :
  - en-tête compact (maquette) : flèche retour vers la page parente (le portail depuis la carte, la carte depuis une fiche ; aucune sur le portail), titre, menu ⋯ (langues, puis sources et licences), loupe ;
  - carte plein écran : pas de pied de page, page à la hauteur de l'écran visible (`100dvh`) ; crédits repliés derrière le bouton (i) ;
  - barre d'outils en bas, sous la frise (`MapToolbar`) : Frise (replie la frise derrière une pastille de l'année en haut de la carte, qui la rouvre), Calques, Légende, Recherche (ouvre le champ de l'en-tête) ;
  - légende dans un tiroir latéral, ouvert par « Légende » et fermé par × ou Échap ;
  - calques derrière « Calques », qui ouvre un menu vertical (cibles de 44 px) posé au-dessus de la frise, défilant au besoin ; ouvrir l'un ferme l'autre ;
  - pas de survol : un appui épingle l'infobulle, posée en bas au-dessus de la frise (40 % de la hauteur au plus, défilante) ; un second appui sur le même territoire, ou « Ouvrir la fiche », ouvre la fiche ; un appui dans le vide ferme ;
  - fiche de la dynastie en feuille du bas, au-dessus de la frise, à mi-hauteur (la frise reste utilisable). Sa poignée : un appui ou un glissement vers le haut la passe en pleine hauteur, par-dessus la frise ; vers le bas la réduit puis la ferme. Sous son titre, des puces mènent aux sections de la fiche (Résumé, Portraits, Règnes, Batailles, Personnages), et l'image y est moins haute (16:7) ;
  - frise : lecture, année courte (« 1099 · 492-493 H », sans les siècles), curseur de 32 px de haut, ère en cours entre deux flèches ‹ › (ère précédente ou suivante), sans défilement de côté ; marge basse des zones sûres iOS (`env(safe-area-inset-bottom)`) sous la barre d'outils ;
  - aucun défilement horizontal.
- **Arabe** : propriétés logiques partout ; le tiroir s'ouvre depuis la droite.

## 3. Fiches (`/[locale]/musulman/{dynasties,figures,battles,places}/[slug]`)

**Étape 4a, fait : pages des dynasties.** `/[locale]/musulman/dynasties` (liste par siècle de fondation) et `/[locale]/musulman/dynasties/[slug]` (251 dynasties, 753 pages). Pages statiques générées au build à partir des fichiers publiés de la carte (`public/atlas/musulman/`), sans base de données (décision 0007 du dépôt `projects-docs`). Elles contiennent :

- colonne d'identité : emblème, nom dans la langue de la page, période en double calendrier, capitales datées, nombre de souverains, mini-carte de l'étendue à l'apogée (forme la plus vaste, avec en gris les États et voisins de la même année) et bouton « Situer sur la carte interactive » (année de l'apogée, centre et zoom) ;
- corps : titre, résumé Wikipédia, galerie de portraits (12 personnages au plus, les plus connus d'abord), frise des souverains, batailles principales (lien vers la carte à l'année et au lieu), figures liées, monuments bâtis sous la dynastie dans ses frontières, sources ;
- colonne droite : dynasties contemporaines (plus longue période commune) ;
- la fiche de la carte a un lien « Page de la dynastie → ».
- sur téléphone : l'article d'abord (titre, période, bouton « Situer sur la carte interactive »), puis un sommaire en puces à la ligne (`SectionNav` : Portraits, Souverains, Batailles, Personnages, Culture, Monuments, Sources) ; la colonne d'identité et les contemporaines viennent après.
- sur téléphone, toutes les pages (dynastie, personnage, bataille, lieu, index) : texte courant à 15 px, titre à 24 px, titres de section un cran plus petits, cadre à 16 px de marge (`PageLayout`, `PageTitle`) ; inchangé sur ordinateur.

**Étape 4b, fait : pages des personnages.** `/[locale]/musulman/figures` (906 personnages par siècle de naissance, étoile pour les 175 personnages célèbres) et `/[locale]/musulman/figures/[id]` (2 718 pages). Domaine, vie en double calendrier, rôle, lieu principal, lien vers la page de la dynastie, contemporain mondial, biographie Wikipédia (2 ou 3 paragraphes), œuvres majeures, personnages contemporains (au moins 10 ans communs, les plus connus d'abord) et « Situer sur la carte » (milieu de la vie, sur le lieu principal). La page et la fiche de la carte portent le portrait ou la calligraphie quand il y en a un (voir « Illustrations »). Liens depuis la fiche de personnage de la carte (« Page du personnage → ») et depuis les figures liées des pages de dynastie.

**Étape 4c, fait : pages des batailles et des villes.** `/[locale]/musulman/battles` (1 952 batailles par siècle) et `/[locale]/musulman/battles/[id]` : type, année en double calendrier, belligérants, lieu, État qui tenait le lieu cette année-là (calculé sur les formes), autres batailles à moins de 50 km, carte, Wikipédia. `/[locale]/musulman/places` (221 villes) et `/[locale]/musulman/places/[id]` : capitale de quelles dynasties, succession des pouvoirs qui ont tenu la ville (calculée sur les formes), monuments à moins de 30 km, personnages qui y ont vécu, batailles à moins de 50 km. Les pages de dynastie renvoient à ces pages (batailles, capitales). Points ouverts : `docs/a-verifier/etape-4.md`. Depuis la v1.1.0, ces deux fiches ne sont plus générées au build : chacune est rendue à la première visite puis gardée en cache (ISR sans expiration), ce qui ramène le build d'environ 33 000 à environ 11 000 pages.

**Illustrations, fait** (plan `2026-12-13-atlas-illustrations`). Chaque page de personnage, de bataille et de ville montre une image de Wikimedia Commons, avec son crédit (auteur, licence, lien vers la page Commons) :

- personnage : portrait, ou à défaut calligraphie (signature, tughra), en médaillon vertical en tête de la colonne d'identité ;
- bataille : illustration (miniature, gravure, peinture), en bandeau au-dessus des faits ;
- ville : photo, en bandeau sous le titre ; les monuments de la ville et de la dynastie ont une vignette de 120 px.

Les images viennent du même filtre que les emblèmes : licence ouverte, jamais une carte, un blason ou un drapeau, et aucune image d'une personne ou d'une scène listée dans `no_figurative_images` (décision 0005). Sans image, un bandeau orné aux couleurs du thème prend la place : c'est toujours le cas pour le Prophète et les Compagnons. Texte alternatif traduit (« Portrait d'Ibn Khaldoun »), chargement différé. Points ouverts : AV-4-006.

Reste pour l'étape 4d : encadré « Débats historiographiques » (`disputes`), ouvrages d'historiens saisis à la main, identifiant Wikidata.

Maquette de référence :

Chaque page suit une mise en page éditoriale riche (cf. `docs/mockups/03-entity-detail-page.jpeg`) :

- **Colonne latérale gauche (Fiche d'identité) :** Emblème/Portrait, dates clés, capitale, mini-carte de l'étendue maximale avec bouton _"Situer sur la carte interactive à cette époque"_.
- **Colonne centrale (Contenu encyclopédique) :**
  - Chronologie interne (frise des souverains pour une dynastie, étapes de vie pour une personnalité, déroulement pour une bataille).
  - Introduction Wikipédia (attribution CC BY-SA, lien vers la révision) + encadré « Débats historiographiques » tiré de `disputes`.
  - Cartes des **Batailles clés**, **Figures liées** et **Monuments notables** (tous cliquables pour naviguer dans le graphe).
  - Section **Sources & Bibliographie** divisée en deux blocs :
    1. _Encyclopédies & Bases ouvertes_ (liens directs Wikipédia FR, EN, AR + identifiant Wikidata).
    2. _Ouvrages & Chroniques d'historiens_ (auteur, titre, emplacement précis, statut « vérifiée »), saisis à la main uniquement.
- **Colonne latérale droite :** Liste des entités contemporaines / alliées / rivales (pas de graphe animé en V1).

## 4. Recherche

- Recherche instantanée sur tous les types d'entités, insensible aux accents et à la vocalisation arabe (« يوسف » et « Youssef » mènent à la même fiche).

**Étape 5, fait :**

- **Champ de l'en-tête**, sur toutes les pages. Sur téléphone, une loupe ouvre le champ en haut de l'écran.
- **Index statique** par langue, `/<langue>/musulman/search.json` (3 330 entités, 101 Ko compressés). Il est généré au build et chargé au premier focus du champ. Chaque entrée garde les noms des trois langues, normalisés par `normalizeForSearch` (accents, tashkil, alef, ya et ta marbuta).
- **Classement** : tous les mots de la requête doivent être présents. Passent d'abord les noms qui commencent par la requête, puis ceux dont un mot commence par elle, puis le reste ; à rang égal, la notoriété l'emporte (dynasties, villes, personnages célèbres, puis nombre d'éditions de Wikipédia).
- **Accessibilité** : combobox ARIA (flèches, Entrée, Échap), types affichés (Dynastie, Personnage, Bataille, Ville).
- **Référencement** : `sitemap.xml` (une entrée par page avec ses versions `hreflang`), `robots.txt`, `metadataBase` et Open Graph. Adresse publique : `NEXT_PUBLIC_SITE_URL`, à défaut https://atlas-historique.vercel.app.
- La recherche floue en base (`pg_trgm`, colonne `search_text`) reste prête pour une API, si l'index statique devient trop gros.

## 5. Une seule langue à l'écran

Une page en français ou en anglais n'affiche aucun texte en écriture arabe : ni nom secondaire, ni parenthèse d'un texte Wikipédia. La recherche trouve toujours les noms arabes. Deux exceptions : « العربية » dans le choix de la langue, et le nom de l'auteur d'une image, repris tel quel pour l'attribution.

## 6. Identité de chaque atlas

Chaque atlas a ses couleurs, sa police de titres et son emblème, visibles sur `/fr/design`.

| Atlas          | Emblème                          | Police des titres           |
| -------------- | -------------------------------- | --------------------------- |
| Mondial        | Rose des vents                   | Cinzel                      |
| Monde musulman | Étoile à huit branches           | Aref Ruqaa (latin et arabe) |
| Africain       | Arbre de la savane               | Philosopher                 |
| Européen       | Couronne                         | Cormorant Garamond          |
| Asiatique      | Lotus                            | Shippori Mincho             |
| Amériques      | Pyramide à degrés sous le soleil | Federo                      |

Les titres sont en trait léger, avec des capitales de même hauteur d'une police à l'autre. En arabe, les titres sont en Amiri, sauf dans l'atlas du monde musulman.

## 7. Page « Sources et licences »

- Attributions de Cliopatria (CC BY 4.0), CShapes 2.0 (CC BY-NC-SA 4.0), Natural Earth, Wikipédia (CC BY-SA) et des images Wikimedia Commons.
