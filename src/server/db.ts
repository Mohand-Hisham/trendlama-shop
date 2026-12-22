import { type Db, MongoClient } from "mongodb";
import type { Order, Product, Review } from "@/types";
import { KEEP_DAYS } from "./orders";

export type ProductDoc = Omit<Product, "id"> & {
  _id: number;
  /** What the search looks at. See searchText(). */
  search: string;
};
export type OrderDoc = Omit<Order, "placedAt"> & { requestId: string; placedAt: Date };
export type ReviewDoc = Omit<Review, "placedAt"> & {
  product: number;
  order: string;
  placedAt: Date;
};
export type LimitDoc = { _id: string; uses: number; until: Date };

export const collections = (db: Db) => ({
  products: db.collection<ProductDoc>("products"),
  orders: db.collection<OrderDoc>("orders"),
  reviews: db.collection<ReviewDoc>("reviews"),
  limits: db.collection<LimitDoc>("limits"),
});

export const hasDatabase = () => !!process.env.MONGODB_URI;

// Kept between requests and reloads, so a busy server doesn't open a connection for each one.
const kept = globalThis as { mongo?: Promise<MongoClient> };

export const database = async () => {
  kept.mongo ??= new MongoClient(process.env.MONGODB_URI!, {
    appName: "trendlama",
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 4000,
  }).connect();
  try {
    return (await kept.mongo).db(process.env.MONGODB_DB || "trendlama");
  } catch (error) {
    kept.mongo = undefined;
    throw error;
  }
};

const DAY = 60 * 60 * 24;

/** The rules and indexes the shop relies on. Safe to run again. */
export const prepare = async (db: Db) => {
  const { products, orders, reviews, limits } = collections(db);
  const existing = await db.listCollections({ name: "products" }).toArray();
  if (!existing.length) await db.createCollection("products");
  await db.command({
    collMod: "products",
    // The last guard against selling something twice.
    validator: {
      $jsonSchema: {
        required: ["name", "price", "category", "departments", "colors", "sizes", "stock"],
        properties: {
          price: { bsonType: "number", minimum: 0 },
          stock: {
            bsonType: "array",
            items: {
              required: ["color", "size", "left"],
              properties: { left: { bsonType: "int", minimum: 0 } },
            },
          },
        },
      },
    },
  });
  await Promise.all([
    products.createIndexes([
      { key: { addedOn: -1, _id: 1 } },
      { key: { departments: 1, category: 1, addedOn: -1 } },
      { key: { category: 1, price: 1 } },
      { key: { "colors.id": 1 } },
    ]),
    orders.createIndexes([
      { key: { requestId: 1 }, unique: true },
      { key: { number: 1 }, unique: true },
      { key: { placedAt: 1 }, expireAfterSeconds: KEEP_DAYS * DAY },
    ]),
    reviews.createIndexes([
      { key: { product: 1, placedAt: -1 } },
      { key: { order: 1, product: 1 }, unique: true },
      { key: { placedAt: 1 }, expireAfterSeconds: KEEP_DAYS * DAY },
    ]),
    limits.createIndex({ until: 1 }, { expireAfterSeconds: 0 }),
  ]);
};
