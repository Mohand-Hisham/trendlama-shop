import { type Db, MongoClient, MongoServerError } from "mongodb";
import type { Order, Product, Review } from "@/types";
import { KEEP_DAYS } from "./orders";

export type ProductDoc = Omit<Product, "id"> & {
  _id: number;
  /** What the search looks at. See searchText(). */
  search: string;
};
export type OrderDoc = Omit<Order, "placedAt"> & {
  requestId: string;
  placedAt: Date;
  /** The account it belongs to. Left out for guests. */
  user?: string;
};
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

// The last guard against selling something twice.
const PRODUCT_RULES = {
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
};

const NOT_ALLOWED = 13;

/**
 * Hosted databases often give the shop a user that can create a collection, but can't change its
 * rules later. So the rules are set when the collection is made.
 */
const protectStock = async (db: Db) => {
  const { products } = collections(db);
  const exists = await db.listCollections({ name: "products" }).hasNext();
  if (exists && (await products.findOne())) {
    try {
      await db.command({ collMod: "products", validator: PRODUCT_RULES });
    } catch (error) {
      if (!(error instanceof MongoServerError && error.code === NOT_ALLOWED)) throw error;
    }
    return;
  }
  if (exists) await products.drop();
  await db.createCollection("products", { validator: PRODUCT_RULES });
};

/** The rules and indexes the shop relies on. Safe to run again. */
export const prepare = async (db: Db) => {
  const { products, orders, reviews, limits } = collections(db);
  await protectStock(db);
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
      { key: { user: 1, placedAt: -1 }, partialFilterExpression: { user: { $exists: true } } },
    ]),
    reviews.createIndexes([
      { key: { product: 1, placedAt: -1 } },
      { key: { order: 1, product: 1 }, unique: true },
      { key: { placedAt: 1 }, expireAfterSeconds: KEEP_DAYS * DAY },
    ]),
    limits.createIndex({ until: 1 }, { expireAfterSeconds: 0 }),
    // Better Auth writes these. See auth.ts.
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("accounts").createIndexes([
      { key: { providerId: 1, accountId: 1 }, unique: true },
      { key: { userId: 1 } },
    ]),
    db.collection("sessions").createIndexes([
      { key: { token: 1 }, unique: true },
      { key: { userId: 1 } },
      { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
    ]),
    db.collection("verifications").createIndexes([
      { key: { identifier: 1 } },
      { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
    ]),
    db.collection("rateLimits").createIndex({ key: 1 }, { unique: true }),
  ]);
};
