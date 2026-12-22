import { collections, database, hasDatabase } from "@/server/db";
import { seed } from "@/server/seed";

/**
 * Runs before every build. A new, empty database gets the range, so a first deployment needs no
 * extra step. A database that has products is left alone, because its stock is the real stock.
 */
const run = async () => {
  if (!hasDatabase()) return console.log("No MONGODB_URI: the shop runs on the built-in range.");
  try {
    const db = await database();
    if (await collections(db).products.findOne()) return console.log("The database has products.");
    const { written } = await seed(db);
    console.log(`The database was empty: ${written} products written.`);
  } catch (error) {
    // The shop can run without the database for a while, so this doesn't stop the build.
    console.warn("The database could not be filled:", error instanceof Error ? error.message : error);
  }
};

void run().then(() => process.exit(0));
