# Atlas historique

Carte historique interactive avec frise chronologique et fiches encyclopédiques reliées : dynasties, personnages, batailles, villes et monuments. En français, anglais et arabe, avec double calendrier grégorien et hégirien.

**V1 : Atlas du monde musulman**, de 610 à aujourd'hui. Les autres atlas (mondial, européen, asiatique, Amériques) viendront ensuite.

> Projet en cadrage (v0.0.1) : l'application n'est pas encore développée. Voir le [journal des modifications](CHANGELOG.md).

## Documentation

- [00 — Guide de bout en bout](docs/00-guide.md) : point d'entrée
- [01 — Vision produit](docs/01-vision-produit.md)
- [02 — Architecture des données](docs/02-architecture-db.md)
- [03 — Fonctionnalités et interface](docs/03-features-ui.md)
- [04 — Pipeline de données](docs/04-pipeline-data.md)
- [05 — Couverture de Cliopatria](docs/05-couverture-cliopatria.md)

## Stack prévue

Next.js 16, TypeScript, Tailwind CSS, next-intl, MapLibre GL et PMTiles, Neon Postgres avec PostGIS, Drizzle. Pipeline de données en TypeScript (mapshaper, tippecanoe).

## Sources de données

- Frontières historiques : [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) (Seshat Global History Databank), CC BY 4.0.
- Frontières contemporaines : [CShapes 2.0](https://icr.ethz.ch/data/cshapes/) (ETH Zurich), CC BY-NC-SA 4.0.
- Fond de carte : [Natural Earth](https://www.naturalearthdata.com/), domaine public.
- Textes : Wikipédia (CC BY-SA 4.0) et Wikidata (CC0).

Usage non commercial.
