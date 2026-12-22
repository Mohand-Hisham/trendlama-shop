import { database, hasDatabase } from "@/server/db";
import { seed } from "@/server/seed";

const run = async () => {
  if (!hasDatabase()) {
    console.error("Set MONGODB_URI in .env.local first. The README shows how.");
    process.exit(1);
  }
  const { written, removed } = await seed(await database());
  console.log(`${written} products written, ${removed} old ones removed. Stock is full again.`);
  process.exit(0);
};

void run();
