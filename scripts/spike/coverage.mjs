// Analyse de couverture de Cliopatria pour l'Atlas du monde musulman (étape 0).
// Usage : node coverage.mjs <chemin/cliopatria.geojson>
import { readFileSync } from "node:fs";

const file = process.argv[2];
const data = JSON.parse(readFileSync(file, "utf8"));
const feats = data.features;

// Boîte englobante approximative du monde musulman (Atlantique → Indonésie, Sahel → Asie centrale)
const BBOX = { minLon: -20, maxLon: 141, minLat: -11, maxLat: 56 };
const inBox = ([lon, lat]) =>
  lon >= BBOX.minLon && lon <= BBOX.maxLon && lat >= BBOX.minLat && lat <= BBOX.maxLat;
function firstPoint(g) {
  let c = g.coordinates;
  while (Array.isArray(c[0])) c = c[0];
  return c;
}
function bboxOf(g) {
  let minLon = 999,
    maxLon = -999,
    minLat = 999,
    maxLat = -999;
  const walk = (c) => {
    if (typeof c[0] === "number") {
      minLon = Math.min(minLon, c[0]);
      maxLon = Math.max(maxLon, c[0]);
      minLat = Math.min(minLat, c[1]);
      maxLat = Math.max(maxLat, c[1]);
    } else c.forEach(walk);
  };
  walk(g.coordinates);
  return [(minLon + maxLon) / 2, (minLat + maxLat) / 2];
}

const byName = new Map();
const types = {};
for (const f of feats) {
  const p = f.properties;
  types[p.Type] = (types[p.Type] ?? 0) + 1;
  if (!byName.has(p.Name))
    byName.set(p.Name, {
      name: p.Name,
      qid: p.Wikidata,
      wiki: p.Wikipedia,
      type: p.Type,
      rows: [],
    });
  byName.get(p.Name).rows.push({
    from: p.FromYear,
    to: p.ToYear,
    area: p.Area,
    center: f.geometry ? bboxOf(f.geometry) : null,
    members: p.Components,
    memberOf: p.MemberOf,
  });
}

console.log(`# Cliopatria : ${feats.length} formes, ${byName.size} entités ; types :`, types);

// Entités présentes dans la zone entre 610 et 2024
const zone = [...byName.values()].filter((e) =>
  e.rows.some((r) => r.to >= 610 && r.center && inBox(r.center)),
);
const withQid = zone.filter((e) => e.qid);
console.log(
  `Zone monde musulman, 610-2024 : ${zone.length} entités, dont ${withQid.length} avec Wikidata (${Math.round((100 * withQid.length) / zone.length)} %)`,
);

// Granularité temporelle : années de changement distinctes dans la zone
const breaks = new Set();
for (const e of zone)
  for (const r of e.rows)
    if (r.to >= 610 && r.from <= 2024) {
      breaks.add(Math.max(r.from, 610));
    }
const sorted = [...breaks].sort((a, b) => a - b);
const gaps = sorted.slice(1).map((y, i) => y - sorted[i]);
console.log(
  `Années de changement (610-2024) : ${sorted.length} ; écart moyen ${(gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(1)} ans, max ${Math.max(...gaps)} ans`,
);
const perCentury = {};
for (const y of sorted) {
  const c = Math.floor(y / 100) + 1;
  perCentury[c] = (perCentury[c] ?? 0) + 1;
}
console.log("Changements par siècle :", perCentury);

// Dynasties témoins : motifs de recherche sur le nom ou le titre Wikipédia
const witnesses = {
  Rashidun: /rashid/i,
  Omeyyades: /umayyad/i,
  Abbassides: /abbasid/i,
  Aghlabides: /aghlabid/i,
  Idrissides: /idrisid/i,
  Fatimides: /fatimid/i,
  Almoravides: /almoravid/i,
  Almohades: /almohad/i,
  Seldjoukides: /seljuk|saljuq/i,
  Ayyoubides: /ayyubid/i,
  Mamelouks: /mamluk/i,
  Mérinides: /marinid|merinid/i,
  Nasrides: /nasrid|granada/i,
  Ottomans: /ottoman/i,
  Safavides: /safavid/i,
  Moghols: /mughal/i,
  "Sultanat de Delhi": /delhi/i,
  "Empire du Mali": /\bmali\b/i,
  Songhaï: /songha/i,
  Saadiens: /saadi/i,
  "Alaouites (Maroc)": /alaouite|alawi|morocco/i,
  Timourides: /timurid/i,
  Ghaznévides: /ghaznavid/i,
  Samanides: /samanid/i,
  Bouyides: /buyid|buwayhid/i,
  Hafsides: /hafsid/i,
  Zirides: /zirid/i,
  Rostémides: /rustamid/i,
};
console.log("\n## Dynasties témoins");
console.log("| Dynastie | Entités Cliopatria (Wikidata) | Années couvertes | Nb de formes |");
console.log("|---|---|---|---|");
for (const [label, re] of Object.entries(witnesses)) {
  const hits = [...byName.values()].filter(
    (e) => (re.test(e.name) || re.test(e.wiki ?? "")) && e.rows.some((r) => r.to >= 600),
  );
  if (!hits.length) {
    console.log(`| ${label} | **absente** | | |`);
    continue;
  }
  const desc = hits
    .slice(0, 4)
    .map((e) => `${e.name}${e.type === "RELATION" ? " [relation]" : ""} (${e.qid || "sans QID"})`)
    .join("<br>");
  const from = Math.min(...hits.flatMap((e) => e.rows.map((r) => r.from)));
  const to = Math.max(...hits.flatMap((e) => e.rows.map((r) => r.to)));
  const n = hits.reduce((a, e) => a + e.rows.length, 0);
  console.log(
    `| ${label} | ${desc}${hits.length > 4 ? `<br>+${hits.length - 4}` : ""} | ${from} – ${to} | ${n} |`,
  );
}

// Exemple de pas de temps : Almoravides
const alm = [...byName.values()].find((e) => /almoravid/i.test(e.name));
if (alm)
  console.log("\nPas de temps Almoravides :", alm.rows.map((r) => `${r.from}-${r.to}`).join(", "));
const ott = [...byName.values()].find((e) => /ottoman/i.test(e.name) && e.type === "POLITY");
if (ott)
  console.log("Pas de temps Ottomans :", ott.rows.map((r) => `${r.from}-${r.to}`).join(", "));
const rel = [...byName.values()].filter((e) => e.type === "RELATION").slice(0, 3);
console.log(
  "\nExemples de RELATION :",
  rel.map((e) => `${e.name} → ${e.rows[0].members}`).join(" | "),
);
