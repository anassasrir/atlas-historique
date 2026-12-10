# 03 — Spécifications Fonctionnelles & UI

## 1. Portail (`/[locale]`)

- Barre supérieure : Logo + Titre bilingue + Sélecteur de langue (`FR | EN | AR`).
- Hero section : Présentation du projet et invitation à l'exploration.
- Grille de cartes interactives des Atlas :
  - Carte active (`Atlas du Monde Musulman`) avec bordure lumineuse, aperçu cartographique et bouton _"Explorer l'Atlas →"_.
  - Cartes futures (`Atlas Mondial` en premier, `Atlas du monde africain`, `Atlas Européen`, `Atlas Asiatique`, `Atlas des Amériques`) en style verrouillé avec badge _"Bientôt disponible"_.

## 2. Carte (`/[locale]/musulman?annee=1099&z=4&c=lng,lat`, état partageable dans l'URL)

### A. Barre Supérieure (Header)

- Logo + Titre de l'Atlas actif (avec lien retour vers le portail).
- **V2**, vue `Atlas Mondial` : pilules de filtrage rapide par sphère (`Tous`, `Monde Musulman`, `Europe`, `Asie`, `Amériques`, `Afrique`).
- Barre de recherche globale avec autocomplétion (recherche simultanée dans les dynasties, souverains, batailles et villes).
- Sélecteur de langue (`FR | EN | AR`).

### B. Panneau des Calques (Layers) & Outils

- Toggle **Villes & Centres intellectuels** (ex: Kairouan, Cordoue, Bagdad, Fès, Le Caire).
- Toggle **Monuments & Architecture** (apparition à l'année de construction).
- Toggle **Batailles & Conflits** (actif par défaut).
- **V2** — Toggle **Routes commerciales & Savoirs** (Route de la Soie, routes transsahariennes, routes du Hajj).
- **V2** — Bouton **Mode Comparateur (Split-Screen)** : divise l'écran en deux cartes synchronisées avec deux curseurs temporels indépendants (ex: `750` vs `1250`).
- **V2** — Bouton **Mode Récit (Storytelling)** : ouvre un tiroir de parcours historiques guidés qui animent automatiquement la carte et la frise étape par étape.

### C. Interactions sur la Carte (MapLibre GL JS)

1. **Survol (Hover) d'un territoire :**
   - Mise en surbrillance de la bordure du polygone. Les territoires vassaux, nominaux ou contestés sont hachurés ou en pointillé ; l'infobulle nomme leur suzerain.
   - Affichage d'une **Infobulle (Popup)** compacte et élégante :
     - Insigne / blason / calligraphie de la dynastie.
     - Nom de l'entité + dates d'existence (Grégorien + Hégirien).
     - Dirigeant actuel à l'année sélectionnée (ex: _Youssef ben Tachfine — Émir_).
     - Résumé historique court (2-3 lignes).
     - Liste cliquable des **Figures notables** actives dans cette région à cette époque.
     - Lien _"Voir la fiche complète →"_.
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

## 3. Fiches (`/[locale]/musulman/{polity,figure,event,place}/[slug]`)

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

## 5. Page « Sources et licences »

- Attributions de Cliopatria (CC BY 4.0), CShapes 2.0 (CC BY-NC-SA 4.0), Natural Earth, Wikipédia (CC BY-SA) et des images Wikimedia Commons.
