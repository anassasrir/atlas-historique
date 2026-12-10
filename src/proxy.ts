import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/** Détection et préfixe de langue : `/` → `/fr` (ou la langue du navigateur). */
export default createMiddleware(routing);

export const config = {
  // Tout sauf l'API, les fichiers internes de Next et les fichiers statiques (avec extension).
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
