import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { APP_VERSION } from "@/lib/version";

export const dynamic = "force-dynamic";

/**
 * Sonde de disponibilité (déploiement, E2E). Vérifie aussi la base : la version de PostGIS
 * n'est lisible qu'une fois les migrations appliquées (extension créée par la migration 0000).
 */
export async function GET() {
  try {
    const db = await getDb();
    const result = await db.execute<{ postgis: string }>(
      sql`SELECT postgis_lib_version() AS postgis`,
    );
    return Response.json({
      status: "ok",
      version: APP_VERSION,
      database: { status: "ok", postgis: result.rows[0]?.postgis ?? null },
    });
  } catch (error) {
    console.error("Base de données indisponible :", error);
    return Response.json(
      { status: "degraded", version: APP_VERSION, database: { status: "error" } },
      { status: 503 },
    );
  }
}
