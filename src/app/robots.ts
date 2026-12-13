import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Tout est indexable sauf l'API et la page de design (déjà en `noindex`). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/*/design"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
