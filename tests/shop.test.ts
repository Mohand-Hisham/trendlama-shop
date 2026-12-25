import { MongoClient } from "mongodb";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { filterProducts, leftOf, optionsFor, readFilters, SORTS } from "@/lib/catalog";
import { CATEGORIES, COLORS, DEPARTMENTS } from "@/lib/labels";
import { placePaidOrder } from "@/server/checkout";
import { collections } from "@/server/db";
import { createMemoryShop } from "@/server/memory";
import { createMongoShop } from "@/server/mongo";
import { priceOrder } from "@/server/orders";
import { seed } from "@/server/seed";
import { stockedProducts } from "@/server/stock";
import { createPayments } from "@/server/stripe";
import type { Shop } from "@/server/types";
import { type Order, type OrderRequest, orderRequestSchema, reviewRequestSchema } from "@/types";
import { fakeStripe } from "./stripe";

const products = stockedProducts();
const filters = (query: string) => readFilters(new URLSearchParams(query));
const delivery = {
  name: "Test Shopper",
  email: "Test@Example.com",
  phone: "01012345678",
  address: "12 Nile St",
  city: "Cairo",
};

// A size with plenty left, one with a few, and one that is gone.
const having = (test: (left: number) => boolean) => {
  for (const product of products)
    for (const { color, size, left } of product.stock)
      if (test(left)) return { product, color, size, left, line: { id: product.id, color, size } };
  throw new Error("The range has no such stock");
};
const plenty = having((left) => left >= 20);
const few = having((left) => left > 1 && left < 5);
const gone = having((left) => left === 0);

const request = (lines: OrderRequest["lines"], more: Partial<OrderRequest> = {}): OrderRequest => ({
  requestId: crypto.randomUUID(),
  lines,
  promo: null,
  delivery,
  ...more,
});

/** Both kinds of shop have to pass the same tests. */
const behavesLikeAShop = (open: () => Shop) => {
  let shop: Shop;
  beforeEach(() => {
    shop = open();
  });
  const left = async (item: typeof plenty) =>
    leftOf((await shop.byIds([item.product.id]))[0], item.color, item.size);
  const place = async (body: OrderRequest) => {
    const result = await shop.placeOrder(body);
    if ("problem" in result) throw new Error(result.problem);
    return result.order;
  };

  it("keeps the orders of an account apart, and forgets them on request", async () => {
    const place = async (user?: string) => {
      const placed = await shop.placeOrder(request([{ ...plenty.line, quantity: 1 }]), user);
      if ("problem" in placed) throw new Error(placed.problem);
      return placed.order;
    };
    const first = await place("mona");
    await place("omar");
    const guest = await place();
    expect(await shop.ordersOf("mona")).toEqual([first]);
    expect(await shop.ordersOf("nobody")).toEqual([]);
    await shop.forget("mona");
    expect(await shop.ordersOf("mona")).toEqual([]);
    expect(await shop.ordersOf("omar")).toHaveLength(1);
    expect(await shop.findOrder({ number: guest.number, email: guest.delivery.email })).toEqual(guest);
  });

  it("finds, filters and sorts", async () => {
    const queries = [
      "",
      "q=HOODIE",
      "q=women%27s+dress",
      "q=t-shirt+gray",
      "q=c%2B%2B+(.*",
      "department=men&category=hoodies&color=green&size=XL",
      "department=kids&size=2-3Y&size=30",
      ...SORTS.map(({ id }) => `sort=${id}`),
      ...DEPARTMENTS.map(({ id }) => `department=${id}`),
      ...CATEGORIES.map(({ id }) => `category=${id}`),
      ...Object.keys(COLORS).map((id) => `color=${id}`),
    ];
    for (const query of queries) {
      const wanted = filters(query);
      const all = filterProducts(products, wanted);
      const found = await shop.find(wanted, 24);
      expect(found.total, query).toBe(all.length);
      expect(found.products.map(({ id }) => id), query).toEqual(all.slice(0, 24).map(({ id }) => id));
      expect(found.options, query).toEqual(optionsFor(products, wanted));
    }
  });

  it("gives products by id, in order, without unknown ones", async () => {
    const [a, b] = [products[7], products[2]];
    expect(await shop.byIds([a.id, 999999, b.id])).toEqual([a, b]);
    expect(await shop.allIds()).toHaveLength(products.length);
  });

  it("suggests the same kind of product for the same people", async () => {
    const related = await shop.related(plenty.product);
    expect(related).toHaveLength(4);
    for (const other of related) {
      expect(other.id).not.toBe(plenty.product.id);
      expect(other.category).toBe(plenty.product.category);
    }
  });

  it("prices an order itself, takes the stock and finds the order again", async () => {
    const before = await left(plenty);
    const order = await place(request([{ ...plenty.line, quantity: 2 }], { promo: "trend10" }));
    const subtotal = Math.round(plenty.product.price * 200) / 100;
    expect(order.number).toMatch(/^TL-[2-9A-Z]{8}$/);
    expect(order.totals.subtotal).toBe(subtotal);
    expect(order.totals.discount).toBeCloseTo(subtotal / 10, 1);
    expect(order.lines[0]).toMatchObject({ name: plenty.product.name, price: plenty.product.price });
    expect(await left(plenty)).toBe(before - 2);

    expect(await shop.findOrder({ number: order.number, email: "test@example.COM" })).toEqual(order);
    expect(await shop.findOrder({ number: order.number, email: "other@example.com" })).toBeNull();
  });

  it("places one order when the same checkout is sent twice", async () => {
    const before = await left(plenty);
    const body = request([{ ...plenty.line, quantity: 1 }]);
    const [a, b] = await Promise.all([place(body), place(body)]);
    const c = await place(body);
    expect(b.number).toBe(a.number);
    expect(c.number).toBe(a.number);
    expect(await left(plenty)).toBe(before - 1);
  });

  it("asks for the money last, and keeps nothing when it isn't paid", async () => {
    const before = await left(plenty);
    const body = request([{ ...plenty.line, quantity: 2 }], { payment: "pi_1" });
    expect(await shop.placeOrder(body, "mona", async () => ({ problem: "No money" }))).toEqual({
      problem: "No money",
    });
    const broken = shop.placeOrder(body, "mona", async () => {
      throw new Error("Stripe is down");
    });
    await expect(broken).rejects.toThrow("Stripe is down");
    expect(await left(plenty)).toBe(before);
    expect(await shop.ordersOf("mona")).toEqual([]);

    // The same checkout can still be paid after that, and is only paid once.
    const asked: string[] = [];
    const pay = async ({ number }: Order) => void asked.push(number);
    const placed = await shop.placeOrder(body, "mona", pay);
    expect(placed).toMatchObject({ order: { paidWith: "stripe" } });
    expect(await shop.placeOrder(body, "mona", pay)).toEqual(placed);
    expect(await shop.ordersOf("mona")).toEqual("order" in placed && [placed.order]);
    expect(asked).toHaveLength(1);
    expect(await left(plenty)).toBe(before - 2);
  });

  it("never asks for money when something sold out", async () => {
    let asked = false;
    const pay = async () => void (asked = true);
    const body = request([{ ...gone.line, quantity: 1 }], { payment: "pi_1" });
    expect(await shop.placeOrder(body, undefined, pay)).toHaveProperty("problem");
    expect(asked).toBe(false);
  });

  it("refuses more than there is, and then takes nothing", async () => {
    const before = await left(plenty);
    const lines = [
      { ...plenty.line, quantity: 1 },
      { ...few.line, quantity: few.left + 1 },
    ];
    expect(await shop.placeOrder(request(lines))).toEqual({
      problem: expect.stringContaining(`Only ${few.left} of ${few.product.name}`),
    });
    expect(await shop.placeOrder(request([{ ...gone.line, quantity: 1 }]))).toEqual({
      problem: expect.stringContaining("sold out"),
    });
    // The same thing on two lines counts together.
    const twice = { ...few.line, quantity: few.left };
    expect(await shop.placeOrder(request([twice, twice]))).toHaveProperty("problem");
    expect(await left(plenty)).toBe(before);
    expect(await left(few)).toBe(few.left);
  });

  it("refuses products, colours and sizes that don't exist", async () => {
    for (const wrong of [{ id: 999999 }, { color: "tartan" }, { size: "XXXL" }])
      expect(
        await shop.placeOrder(request([{ ...plenty.line, quantity: 1, ...wrong }])),
      ).toHaveProperty("problem");
  });

  it("never sells the last ones twice", async () => {
    const results = await Promise.all(
      Array.from({ length: 12 }, () => shop.placeOrder(request([{ ...few.line, quantity: 1 }]))),
    );
    expect(results.filter((result) => "order" in result)).toHaveLength(few.left);
    expect(await left(few)).toBe(0);
  });

  it("takes one review per product from someone who bought it", async () => {
    const { id } = plenty.product;
    const { number } = await place(request([{ ...plenty.line, quantity: 1 }]));
    const review = { number, email: delivery.email, rating: 4, text: "Fits well and feels soft." };
    const nobody = { ...review, email: "other@example.com" };
    expect(await shop.addReview(id, nobody)).toHaveProperty("problem");
    expect(await shop.addReview(id + 1, review)).toHaveProperty("problem");
    expect(await shop.addReview(id, review)).toMatchObject({ review: { name: "Test", rating: 4 } });
    expect(await shop.addReview(id, review)).toEqual({ problem: expect.stringContaining("already") });

    const other = await place(request([{ ...plenty.line, quantity: 1 }]));
    await shop.addReview(id, { ...review, number: other.number, rating: 5 });
    const all = await shop.reviews(id);
    expect(all).toMatchObject({ count: 2, average: 4.5 });
    expect(all.list.map(({ rating }) => rating)).toEqual([5, 4]);
    // Nothing that points to the shopper leaves the shop.
    expect(Object.keys(all.list[0]).sort()).toEqual(["name", "placedAt", "rating", "text"]);
  });

  it("limits how often one visitor can write", async () => {
    const answers = [];
    for (let i = 0; i < 4; i++) answers.push(await shop.allow("order/visitor", 3));
    expect(answers).toEqual([true, true, true, false]);
    expect(await shop.allow("order/someone-else", 3)).toBe(true);
  });
};

describe("shop in memory", () => behavesLikeAShop(() => createMemoryShop(stockedProducts())));

// Runs against a real server, because transactions and rules can't be faked. See the README.
const uri = process.env.MONGODB_TEST_URI;
describe.skipIf(!uri)("shop in MongoDB", () => {
  const client = new MongoClient(uri ?? "mongodb://unused");
  const db = client.db(`trendlama_test_${process.pid}`);
  beforeAll(async () => {
    await client.connect();
  });
  beforeEach(async () => {
    await seed(db);
    const { orders, reviews, limits } = collections(db);
    await Promise.all([orders.deleteMany({}), reviews.deleteMany({}), limits.deleteMany({})]);
  });
  afterAll(async () => {
    await db.dropDatabase();
    await client.close();
  });

  behavesLikeAShop(() => createMongoShop(db));

  it("won't let the stock go below zero, whatever the code does", async () => {
    await expect(
      collections(db).products.updateOne({ _id: plenty.product.id }, { $inc: { "stock.0.left": -500 } }),
    ).rejects.toThrow(/validation/);
  });

  it("gives both tries the same order when the last ones are paid twice at once", async () => {
    const body = request([{ ...few.line, quantity: few.left }], { payment: "pi_1" });
    let taken = 0;
    const pay = async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      taken += 1;
    };
    const mongo = createMongoShop(db);
    const [a, b] = await Promise.all([
      mongo.placeOrder(body, undefined, pay),
      mongo.placeOrder(body, undefined, pay),
    ]);
    expect(a).toHaveProperty("order");
    expect(b).toEqual(a);
    expect(taken).toBe(1);
  });

  it("never refunds an order because of a broken second try", async () => {
    const stripe = fakeStripe();
    // Slow, so the second try comes in while the first one is taking the money.
    const { capture } = stripe.api.paymentIntents;
    stripe.api.paymentIntents.capture = async (...args: Parameters<typeof capture>) => {
      const done = await capture(...args);
      await new Promise((resolve) => setTimeout(resolve, 150));
      return done;
    };
    const mongo = createMongoShop(db);
    const pay = createPayments(stripe.api);
    const body = request([{ ...plenty.line, quantity: 1 }]);
    const priced = priceOrder(body, products);
    if ("problem" in priced) throw new Error(priced.problem);
    const payment = (await pay.start(body.requestId, priced.order)).clientSecret.split("_secret")[0];
    stripe.authorize(payment);

    const good = placePaidOrder(mongo, pay, { ...body, payment });
    await vi.waitUntil(() => stripe.get(payment).status === "succeeded", { interval: 5 });
    const lines = [{ ...body.lines[0], id: 999999 }];
    expect(await placePaidOrder(mongo, pay, { ...body, lines, payment })).toHaveProperty("problem");
    expect(await good).toHaveProperty("order");
    expect(stripe.refunded).toEqual([]);
  });

  it("can be seeded again: stock is full, orders stay, old products go", async () => {
    const { products: stored, orders } = collections(db);
    await createMongoShop(db).placeOrder(request([{ ...plenty.line, quantity: 3 }]));
    await stored.updateOne({ _id: plenty.product.id }, { $set: { price: 1 } });
    const { search, ...copy } = (await stored.findOne({ _id: plenty.product.id }))!;
    await stored.insertOne({ ...copy, search, _id: 999999 });
    expect(await seed(db)).toEqual({ written: products.length, removed: 1 });
    expect(await createMongoShop(db).byIds([plenty.product.id])).toEqual([plenty.product]);
    expect(await orders.countDocuments()).toBe(1);
  });
});

describe("what the browser sends", () => {
  const ok = request([{ ...plenty.line, quantity: 1 }]);
  it("drops prices and refuses bad quantities", () => {
    const cheap = { ...ok, totals: { total: 0 }, lines: [{ ...ok.lines[0], price: 0 }] };
    expect(orderRequestSchema.parse(cheap)).toEqual({ ...ok, delivery });
    for (const quantity of [0, -1, 1.5, 11])
      expect(
        orderRequestSchema.safeParse({ ...ok, lines: [{ ...ok.lines[0], quantity }] }).success,
      ).toBe(false);
    expect(orderRequestSchema.safeParse({ ...ok, lines: [] }).success).toBe(false);
  });

  it("refuses database operators where text belongs", () => {
    const review = { number: "TL-23456789", email: "a@b.co", rating: 5, text: "Really nice shirt" };
    expect(reviewRequestSchema.safeParse(review).success).toBe(true);
    expect(reviewRequestSchema.safeParse({ ...review, number: { $ne: "" } }).success).toBe(false);
    expect(reviewRequestSchema.safeParse({ ...review, text: "Buy at https://x.co now" }).success).toBe(false);
  });
});
