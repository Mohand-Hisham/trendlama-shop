import { createMemoryShop } from "./memory";
import { createMongoShop } from "./mongo";
import { database, hasDatabase } from "./db";
import type { Shop } from "./types";

const DOWN_FOR = 60_000;
// Kept on the global object, because pages and the API can each get their own copy of this file.
const kept = globalThis as { shop?: Shop };
let downSince = 0;

/**
 * The shop reads from MongoDB. Without a connection string it runs on the built-in range, so
 * the project works right after cloning. If the database goes down, shoppers can still look
 * around: reads use the built-in range, while orders and reviews say they aren't possible.
 */
export const shop = async (): Promise<Shop> => {
  const memory = (kept.shop ??= createMemoryShop());
  if (!hasDatabase()) return memory;
  if (Date.now() - downSince > DOWN_FOR) {
    try {
      return createMongoShop(await database());
    } catch (error) {
      downSince = Date.now();
      console.error("MongoDB can't be reached. Showing the built-in range.", error);
    }
  }
  const offline = async () => {
    throw new Error("The database can't be reached");
  };
  return {
    ...memory,
    placeOrder: offline,
    orderFor: offline,
    findOrder: offline,
    ordersOf: offline,
    forget: offline,
    addReview: offline,
  };
};
