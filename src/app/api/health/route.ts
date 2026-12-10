import { APP_VERSION } from "@/lib/version";

/** Sonde de disponibilité (déploiement, E2E). */
export function GET() {
  return Response.json({ status: "ok", version: APP_VERSION });
}
