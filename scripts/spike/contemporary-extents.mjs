import { readFileSync } from "node:fs";
const feats = JSON.parse(readFileSync(process.argv[2], "utf8")).features;
for (const f of feats) {
  const p = f.properties;
  if (
    !/^(Morocco|Mauritania|State of Israel|Republic of India|Islamic Republic of Pakistan|Kingdom of Jordan)$/.test(
      p.Name,
    ) ||
    p.ToYear < 1950
  )
    continue;
  let minLat = 99,
    maxLat = -99,
    minLon = 999,
    maxLon = -999;
  const walk = (c) =>
    typeof c[0] === "number"
      ? ((minLat = Math.min(minLat, c[1])),
        (maxLat = Math.max(maxLat, c[1])),
        (minLon = Math.min(minLon, c[0])),
        (maxLon = Math.max(maxLon, c[0])))
      : c.forEach(walk);
  walk(f.geometry.coordinates);
  console.log(
    `${p.Name} ${p.FromYear}-${p.ToYear} lat ${minLat.toFixed(1)}..${maxLat.toFixed(1)} lon ${minLon.toFixed(1)}..${maxLon.toFixed(1)}`,
  );
}
