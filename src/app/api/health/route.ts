import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { APP_VERSION } from "@/lib/version";

export const dynamic = "force-dynamic";

/**
 * Sonde de disponibilité (déploiement, E2E). Vérifie aussi la base : la version de PostGIS
 * n'est lisible qu'une fois les migrations appliquées (extension créée par la migration 0000) ;
 * `entities` compte les entités chargées par le pipeline (0 avant le premier seed).
 */
export async function GET() {
  try {
    const db = await getDb();
    const result = await db.execute<{ postgis: string; entities: number | string }>(
      sql`SELECT postgis_lib_version() AS postgis, (SELECT count(*) FROM entities) AS entities`,
    );
    const row = result.rows[0];
    return Response.json({
      status: "ok",
      version: APP_VERSION,
      database: {
        status: "ok",
        postgis: row?.postgis ?? null,
        entities: Number(row?.entities ?? 0),
      },
    });
  } catch (error) {
    console.error("Base de données indisponible :", error);
    return Response.json(
      { status: "degraded", version: APP_VERSION, database: { status: "error" } },
      { status: 503 },
    );
  }
}
