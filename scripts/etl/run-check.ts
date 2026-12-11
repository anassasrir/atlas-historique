/**
 * Contrôle de qualité, avant le seed :
 *
 *   pnpm etl:check   # data/build/* → data/build/disputes.json + docs/a-verifier/controle-automatique.md
 *
 * Sort en erreur s'il y a un manque bloquant (dynastie témoin sans forme ou sans souverain).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { renderReport, runCheck } from "./check";
import type { Enrichment } from "./enrich";
import type { BeyondEnd } from "./geo/beyond-end";
import type { Territory } from "./geo/cliopatria";
import type { Graph } from "./graph";
import type { Polity } from "./polities";

const read = <T>(file: string) => JSON.parse(readFileSync(`data/build/${file}`, "utf8")) as T;

const report = runCheck({
  polities: read<Polity[]>("polities.json"),
  graph: read<Graph>("graph.json"),
  territories: read<{ features: Territory[] }>("territories.geojson").features.map(
    (f) => f.properties,
  ),
  enrichment: read<Enrichment>("wikipedia.json"),
  beyond: existsSync("data/build/beyond-end.json") ? read<BeyondEnd[]>("beyond-end.json") : [],
});
writeFileSync("data/build/disputes.json", JSON.stringify(report.disputes, null, 1));
writeFileSync("docs/a-verifier/controle-automatique.md", renderReport(report));
console.info(
  `${report.disputes.length} dates disputées → data/build/disputes.json ; rapport → docs/a-verifier/controle-automatique.md.`,
);
if (report.blocking.length > 0) {
  console.error(`Manques bloquants :\n- ${report.blocking.join("\n- ")}`);
  process.exit(1);
}
console.info("Aucun manque bloquant sur les dynasties témoins.");
