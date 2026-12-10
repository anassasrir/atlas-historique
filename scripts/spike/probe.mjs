// Recherches complémentaires dans Cliopatria. Usage : node probe.mjs <geojson>
import { readFileSync } from "node:fs";
const feats = JSON.parse(readFileSync(process.argv[2], "utf8")).features;
const ents = new Map();
for (const f of feats) {
  const p = f.properties;
  const e = ents.get(p.Name) ?? { name: p.Name, qid: p.Wikidata, type: p.Type, rows: [] };
  e.rows.push([p.FromYear, p.ToYear, p.Components, p.MemberOf]);
  ents.set(p.Name, e);
}
const probes = {
  "Médine du Prophète (622-632)": /medina|muhammad|hejaz|hijaz|quraysh|mecca/i,
  "Omeyyades de Cordoue": /cordoba|córdoba|al-andalus/i,
  Taïfas: /taifa/i,
  "Toulounides / Ikhchidides": /tulunid|ikhshidid/i,
  Hamdanides: /hamdanid/i,
  Qarakhanides: /kara-?khanid|qarakhanid/i,
  "Khwarazm-shahs": /khwarazm|khwarezm/i,
  "Ilkhanat / Horde d'or": /ilkhan|golden horde/i,
  Ghourides: /ghurid/i,
  "Bahmanides / Bengale": /bahmani|bengal/i,
  "Kanem-Bornou": /kanem|bornu/i,
  Sokoto: /sokoto/i,
  Adal: /\badal\b/i,
  "Kilwa / Zanzibar": /kilwa|zanzibar|oman/i,
  "Malacca / Aceh / Mataram": /malacca|melaka|aceh|mataram|demak|brunei/i,
  "Sahara occidental": /western sahara|sahrawi|sadr/i,
  "Palestine / Israël": /palestin|israel/i,
  Cachemire: /kashmir|jammu/i,
  Chypre: /cyprus/i,
};
for (const [label, re] of Object.entries(probes)) {
  const hits = [...ents.values()].filter((e) => re.test(e.name) && e.rows.some((r) => r[1] >= 600));
  const fmt = hits.slice(0, 6).map((e) => {
    const from = Math.min(...e.rows.map((r) => r[0])),
      to = Math.max(...e.rows.map((r) => r[1]));
    return `${e.name}${e.type === "RELATION" ? " [rel]" : ""} ${from}–${to} (${e.rows.length})`;
  });
  console.log(
    `- ${label} : ${hits.length ? fmt.join(" ; ") + (hits.length > 6 ? ` ; +${hits.length - 6}` : "") : "ABSENT"}`,
  );
}
// Types de relations
const relKinds = {};
for (const e of ents.values())
  if (e.type === "RELATION") {
    const k = (e.name.match(
      /nominally subject to|subject to|alliance between|vassal|tributary|occupied|protectorate|disputed|under/i,
    ) ?? ["autre"])[0].toLowerCase();
    relKinds[k] = (relKinds[k] ?? 0) + 1;
  }
console.log("\nTypes de RELATION :", relKinds);
// Entités en 2024 dans la zone Maghreb / Levant
const y = 2024;
const levant = [...ents.values()].filter(
  (e) =>
    e.rows.some((r) => r[0] <= y && r[1] >= y) &&
    /morocco|algeria|mauritania|israel|palestin|syria|lebanon|jordan|india|pakistan|cyprus|turkey|azerbaijan|armenia/i.test(
      e.name,
    ),
);
console.log("\nEntités actives en 2024 (échantillon) :", levant.map((e) => e.name).join(", "));
