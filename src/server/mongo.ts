import { type Db, type Filter, MongoServerError, type WithId } from "mongodb";
import { readQuery, sortCategories, sortColors, sortSizes } from "@/lib/catalog";
import type { Filters, Options, Sort } from "@/lib/catalog";
import type { Category, Department, Order, Product } from "@/types";
import { collections, type OrderDoc, type ProductDoc } from "./db";
import { firstName, priceOrder, soldOut } from "./orders";
import type { Problem, Shop } from "./types";

const HOUR = 3_600_000;

const toProduct = (doc: ProductDoc): Product => {
  const { _id, search, ...product } = doc;
  void search;
  return { id: _id, ...product };
};
const toOrder = ({ number, placedAt, lines, promo, totals, delivery, paidWith }: WithId<OrderDoc>): Order => ({
  number,
  placedAt: placedAt.toISOString(),
  lines,
  promo,
  totals,
  delivery,
  ...(paidWith && { paidWith }),
});

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Turns the filters in the address into a MongoDB filter. */
export const toFilter = (filters: Filters): Filter<ProductDoc> => {
  const { words, people } = readQuery(filters.q);
  const departments = [...people, ...(filters.department ? [filters.department] : [])];
  return {
    ...(words.length && { $and: words.map((word) => ({ search: { $regex: escape(word) } })) }),
    ...(departments.length && { departments: { $all: departments } }),
    ...(filters.category && { category: filters.category }),
    ...(filters.sizes.length && { sizes: { $in: filters.sizes } }),
    ...(filters.colors.length && { "colors.id": { $in: filters.colors } }),
  };
};

const ORDER_BY: Record<Sort, Record<string, 1 | -1>> = {
  newest: { addedOn: -1, _id: 1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: 1 },
};

/** Tells shoppers what went wrong inside a transaction, after undoing all of it. */
class Stop extends Error {
  constructor(readonly reason: Problem) {
    super(reason.problem);
  }
}

const isDuplicate = (error: unknown) => error instanceof MongoServerError && error.code === 11000;

export const createMongoShop = (db: Db): Shop => {
  const { products, orders, reviews, limits } = collections(db);

  const optionsFor = async ({ department, category }: Filters): Promise<Options> => {
    const inView = {
      ...(department && { departments: department }),
      ...(category && { category }),
    };
    const values = (field: string) => [
      { $match: inView },
      { $unwind: `$${field.split(".")[0]}` },
      { $group: { _id: { value: `$${field}`, shoes: { $eq: ["$category", "shoes"] } } } },
    ];
    type Value = { _id: { value: string; shoes: boolean } };
    const [result] = await products
      .aggregate<{
        categories: { _id: Department; all: Category[] }[];
        sizes: Value[];
        colors: Value[];
      }>([
        {
          $facet: {
            categories: [
              { $unwind: "$departments" },
              { $group: { _id: "$departments", all: { $addToSet: "$category" } } },
            ],
            sizes: values("sizes"),
            colors: values("colors.id"),
          },
        },
      ])
      .toArray();
    const sizes = (shoes: boolean) =>
      sortSizes(result.sizes.filter(({ _id }) => _id.shoes === shoes).map(({ _id }) => _id.value));
    const categories = { women: [], men: [], kids: [] } as Options["categories"];
    for (const { _id, all } of result.categories) categories[_id] = sortCategories(all);
    return {
      categories,
      sizes: sizes(false),
      shoeSizes: sizes(true),
      colors: sortColors(result.colors.map(({ _id }) => _id.value)),
    };
  };

  const findOrder: Shop["findOrder"] = async ({ number, email }) => {
    const order = await orders.findOne({ number, "delivery.email": email.toLowerCase() });
    return order && toOrder(order);
  };

  const orderFor: Shop["orderFor"] = async (requestId) => {
    const order = await orders.findOne({ requestId });
    return order && toOrder(order);
  };

  return {
    find: async (filters, limit) => {
      const filter = toFilter(filters);
      const [page, total, options] = await Promise.all([
        products.find(filter).sort(ORDER_BY[filters.sort]).limit(limit).toArray(),
        products.countDocuments(filter),
        optionsFor(filters),
      ]);
      return { products: page.map(toProduct), total, options };
    },

    byIds: async (ids) => {
      const found = new Map(
        (await products.find({ _id: { $in: ids } }).toArray()).map((doc) => [doc._id, doc]),
      );
      return ids.flatMap((id) => found.get(id) ?? []).map(toProduct);
    },

    // Close matches first: same kind of product for the same people, then anything else for them.
    related: async (product, count = 4) => {
      const shared = { $size: { $setIntersection: ["$departments", product.departments] } };
      const close = await products
        .aggregate<ProductDoc>([
          { $match: { _id: { $ne: product.id } } },
          {
            $set: {
              score: {
                $add: [
                  { $cond: [{ $gt: [shared, 0] }, 2, 0] },
                  { $cond: [{ $eq: ["$category", product.category] }, 1, 0] },
                ],
              },
              far: { $abs: { $subtract: ["$_id", product.id] } },
            },
          },
          { $sort: { score: -1, far: 1, _id: 1 } },
          { $limit: count },
          { $unset: ["score", "far"] },
        ])
        .toArray();
      return close.map(toProduct);
    },

    allIds: () =>
      products
        .find({}, { projection: { _id: 1 } })
        .sort({ _id: 1 })
        .map(({ _id }) => _id)
        .toArray(),

    placeOrder: async (request, user, pay) => {
      const before = await orderFor(request.requestId);
      if (before) return { order: before };
      try {
        return await db.client.withSession((session) =>
          // Everything in here happens together, or not at all.
          session.withTransaction(async () => {
            const wanted = await products
              .find({ _id: { $in: request.lines.map(({ id }) => id) } }, { session })
              .toArray();
            const result = priceOrder(request, wanted.map(toProduct));
            if ("problem" in result) throw new Stop(result);
            const { order } = result;
            for (const { id, color, size, quantity, name } of order.lines) {
              const { matchedCount } = await products.updateOne(
                { _id: id, stock: { $elemMatch: { color, size, left: { $gte: quantity } } } },
                { $inc: { "stock.$.left": -quantity } },
                { session },
              );
              // Someone else took the last one a moment ago.
              if (!matchedCount) throw new Stop(soldOut(name, size, 0));
            }
            await orders.insertOne(
              {
                ...order,
                requestId: request.requestId,
                placedAt: new Date(order.placedAt),
                ...(user && { user }),
              },
              { session },
            );
            // Last, so the money is only taken when nothing else can go wrong.
            const unpaid = await pay?.(order);
            if (unpaid) throw new Stop(unpaid);
            return { order };
          }),
        );
      } catch (error) {
        const stopped = error instanceof Stop;
        if (!stopped && !isDuplicate(error)) throw error;
        // The same checkout was sent twice at once. The other one won, maybe with the last item.
        const winner = await orderFor(request.requestId);
        if (winner) return { order: winner };
        if (stopped) return error.reason;
        throw error;
      }
    },

    orderFor,

    findOrder,

    ordersOf: (user) => orders.find({ user }).sort({ placedAt: -1 }).limit(50).map(toOrder).toArray(),

    forget: async (user) => void (await orders.deleteMany({ user })),

    reviews: async (product) => {
      const [list, [sum]] = await Promise.all([
        reviews.find({ product }).sort({ placedAt: -1, _id: -1 }).limit(20).toArray(),
        reviews
          .aggregate<{ count: number; average: number }>([
            { $match: { product } },
            { $group: { _id: null, count: { $sum: 1 }, average: { $avg: "$rating" } } },
          ])
          .toArray(),
      ]);
      return {
        count: sum?.count ?? 0,
        average: Math.round((sum?.average ?? 0) * 10) / 10,
        list: list.map(({ name, rating, text, placedAt }) => ({
          name,
          rating,
          text,
          placedAt: placedAt.toISOString(),
        })),
      };
    },

    addReview: async (product, { rating, text, ...wanted }) => {
      const order = await findOrder(wanted);
      if (!order?.lines.some(({ id }) => id === product))
        return { problem: "We can't find an order with this product, number and email." };
      const review = { name: firstName(order.delivery.name), rating, text, placedAt: new Date() };
      try {
        await reviews.insertOne({ ...review, product, order: order.number });
      } catch (error) {
        if (isDuplicate(error)) return { problem: "You already reviewed this product." };
        throw error;
      }
      return { review: { ...review, placedAt: review.placedAt.toISOString() } };
    },

    allow: async (key, max) => {
      const hour = Math.floor(Date.now() / HOUR);
      const count = await limits.findOneAndUpdate(
        { _id: `${key}/${hour}` },
        { $inc: { uses: 1 }, $setOnInsert: { until: new Date((hour + 1) * HOUR) } },
        { upsert: true, returnDocument: "after" },
      );
      return count!.uses <= max;
    },
  };
};
