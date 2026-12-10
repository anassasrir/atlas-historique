/** Applique les migrations de `drizzle/` (`pnpm db:migrate`, lancé aussi par `vercel-build`). */
import { migrate as migrateNeon } from "drizzle-orm/neon-serverless/migrator";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { getDb } from "./index";

const migrationsFolder = "drizzle";

async function main() {
  const db = await getDb();
  if (process.env.DATABASE_URL) {
    await migrateNeon(db as Parameters<typeof migrateNeon>[0], { migrationsFolder });
  } else {
    await migratePglite(db as Parameters<typeof migratePglite>[0], { migrationsFolder });
  }
  console.info(`Migrations appliquées (${process.env.DATABASE_URL ? "Neon" : "PGlite"}).`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
