import { routing } from "@/i18n/routing";
import { lifeText } from "@/lib/life";
import { buildSearchIndex, type SearchSource } from "@/lib/search";
import { ENTITY_ATLASES, battles, cities, famous, figures, polities } from "../data";

/** Index de recherche généré au build, un fichier par langue (`/<langue>/<atlas>/search.json`). */
export const dynamic = "force-static";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => ENTITY_ATLASES.map((atlas) => ({ locale, atlas })));
}

type Lang = "fr" | "en" | "ar";

/** Noms d'un même identifiant dans les trois langues. */
const namesById = <T extends { id: string; n: string }>(lists: T[][]) => {
  const names = new Map<string, string[]>();
  for (const list of lists)
    for (const item of list) names.set(item.id, [...(names.get(item.id) ?? []), item.n]);
  return names;
};

const years = (from: number | null, to: number | null) =>
  from === null && to === null ? "" : `${from ?? "?"} – ${to ?? "?"}`;

export async function GET(_request: Request, ctx: RouteContext<"/[locale]/[atlas]/search.json">) {
  const { locale, atlas } = await ctx.params;
  const lang = locale as Lang;
  const all = routing.locales;
  const sources: SearchSource[] = [];

  for (const [id, p] of Object.entries(polities(atlas))) {
    sources.push({
      kind: "dynasties",
      id,
      label: p.name[lang] ?? p.name.en ?? p.name.fr ?? id,
      detail: years(p.start, p.end),
      names: [p.name.fr, p.name.en, p.name.ar],
      weight: 1000,
    });
  }

  const figureNames = namesById(all.map((l) => figures(atlas, l)));
  const famousRecords = famous(atlas, locale);
  for (const f of figures(atlas, locale)) {
    sources.push({
      kind: "figures",
      id: f.id,
      label: f.n,
      detail: f.life[0] === null && f.life[1] === null ? "" : lifeText(f.life),
      names: [...(figureNames.get(f.id) ?? []), famousRecords[f.id]?.ar],
      weight: f.r + (f.f ? 300 : 0),
    });
  }

  const battleNames = namesById(all.map((l) => battles(atlas, l)));
  for (const b of battles(atlas, locale)) {
    sources.push({
      kind: "battles",
      id: b.id,
      label: b.n,
      detail: String(b.y),
      names: battleNames.get(b.id) ?? [],
      weight: 0,
    });
  }

  const cityNames = namesById(all.map((l) => cities(atlas, l)));
  for (const c of cities(atlas, locale)) {
    sources.push({
      kind: "places",
      id: c.id,
      label: c.n,
      detail: "",
      names: cityNames.get(c.id) ?? [],
      weight: 500,
    });
  }

  return Response.json(buildSearchIndex(sources));
}
