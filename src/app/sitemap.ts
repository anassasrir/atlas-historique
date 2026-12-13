import type { MetadataRoute } from "next";
import { ATLASES } from "@/atlases/config";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";
import { ENTITY_ATLASES, battles, cities, figures, polities } from "./[locale]/[atlas]/data";

/**
 * Plan du site (étape 5) : une entrée par page, dans la langue par défaut, avec ses versions
 * dans les autres langues (`hreflang`). Généré au build.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}/${routing.defaultLocale}${path}`,
    priority,
    alternates: {
      languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`])),
    },
  });
  const pages = [entry("", 1), entry("/sources", 0.3)];
  for (const atlas of ATLASES)
    pages.push(entry(`/${atlas.slug}`, atlas.status === "active" ? 0.9 : 0.2));
  for (const atlas of ENTITY_ATLASES) {
    const l = routing.defaultLocale;
    for (const index of ["dynasties", "figures", "battles", "places"])
      pages.push(entry(`/${atlas}/${index}`, 0.6));
    for (const slug of Object.keys(polities(atlas)))
      pages.push(entry(`/${atlas}/dynasties/${slug}`, 0.7));
    for (const f of figures(atlas, l))
      pages.push(entry(`/${atlas}/figures/${f.id}`, f.f ? 0.6 : 0.4));
    for (const c of cities(atlas, l)) pages.push(entry(`/${atlas}/places/${c.id}`, 0.5));
    for (const b of battles(atlas, l)) pages.push(entry(`/${atlas}/battles/${b.id}`, 0.3));
  }
  return pages;
}
