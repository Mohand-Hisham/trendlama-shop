import { afterEach, describe, expect, it, vi } from "vitest";
import { cents } from "@/lib/pricing";
import { placePaidOrder } from "@/server/checkout";
import { createMemoryShop } from "@/server/memory";
import { priceOrder } from "@/server/orders";
import { stockedProducts } from "@/server/stock";
import { createPayments, payments, stripeKey } from "@/server/stripe";
import type { Shop } from "@/server/types";
import type { Order, OrderRequest } from "@/types";
import { orderRequestSchema } from "@/types";
import { fakeStripe } from "./stripe";

const products = stockedProducts();
const product = products[0];
const { color, size } = product.stock.find(({ left }) => left >= 20)!;
const request = (): OrderRequest => ({
  requestId: crypto.randomUUID(),
  lines: [{ id: product.id, color, size, quantity: 1 }],
  promo: null,
  delivery: {
    name: "Test Shopper",
    email: "test@example.com",
    phone: "01012345678",
    address: "12 Nile St",
    city: "Cairo",
  },
});
const price = (body: OrderRequest) => (priceOrder(body, products) as { order: Order }).order;

/** A payment for `body` that the bank agreed to. */
const paid = async (body: OrderRequest) => {
  const stripe = fakeStripe();
  const pay = createPayments(stripe.api);
  const started = await pay.start(body.requestId, price(body));
  const id = started.clientSecret.split("_secret")[0];
  stripe.authorize(id);
  return { stripe, pay, id, started };
};

describe("Stripe payments", () => {
  it("ask for the total of the order, and only tell Stripe which checkout it is", async () => {
    const body = request();
    const { stripe, id, started } = await paid(body);
    expect(started.amount).toBe(cents(price(body).totals.total));
    expect(stripe.get(id)).toMatchObject({ currency: "usd", metadata: { requestId: body.requestId } });
    expect(JSON.stringify(stripe.get(id))).not.toContain("example.com");
  });

  it("take the money once, even when the database runs it again", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const { take } = pay.hold(id, body.requestId);
    expect(await take(price(body))).toBeUndefined();
    expect(await take({ ...price(body), number: "TL-SECOND22" })).toBeUndefined();
    expect(stripe.get(id)).toMatchObject({ status: "succeeded", metadata: { order: "TL-SECOND22" } });
  });

  it("refuse the wrong amount, another checkout and a payment nobody made", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const order = price(body);
    const dearer = { ...order, totals: { ...order.totals, total: order.totals.total + 1 } };
    expect(await pay.hold(id, body.requestId).take(dearer)).toHaveProperty("problem");
    expect(await pay.hold(id, crypto.randomUUID()).take(order)).toHaveProperty("problem");
    expect(stripe.get(id).status).toBe("requires_capture");

    const { clientSecret } = await pay.start(body.requestId, order);
    const unpaid = clientSecret.split("_secret")[0];
    expect(await pay.hold(unpaid, body.requestId).take(order)).toHaveProperty("problem");
  });

  it("are let go without an order, but never for someone else's checkout", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    await pay.hold(id, crypto.randomUUID()).release();
    expect(stripe.get(id).status).toBe("requires_capture");
    expect(await pay.hold(id, body.requestId).release()).toBe(true);
    expect(stripe.get(id).status).toBe("canceled");
  });

  it("are only refunded by the request that took the money", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const first = pay.hold(id, body.requestId);
    await first.take(price(body));
    expect(await pay.hold(id, body.requestId).release()).toBe(false);
    expect(stripe.refunded).toEqual([]);
    expect(await first.release()).toBe(true);
    expect(stripe.refunded).toEqual([id]);
    // Stripe still calls it "succeeded" after a refund.
    expect(await pay.hold(id, body.requestId).take(price(body))).toHaveProperty("problem");
  });
});

describe("orders paid with Stripe", () => {
  /** A shop whose database fails at the very end, after the money was taken. */
  const failing = (saved: boolean): Shop => {
    const shop = createMemoryShop();
    return {
      ...shop,
      placeOrder: async (body, user, pay) => {
        await shop.placeOrder(body, user, pay);
        if (!saved) shop.orderFor = async () => null;
        throw new Error("The connection was lost");
      },
      orderFor: (id) => shop.orderFor(id),
    };
  };
  const quiet = () => vi.spyOn(console, "error").mockImplementation(() => {});
  afterEach(() => vi.restoreAllMocks());

  it("pay for one order only, also after that order was deleted", async () => {
    const shop = createMemoryShop();
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const first = await placePaidOrder(shop, pay, { ...body, payment: id }, "mona");
    expect(first).toMatchObject({ order: { paidWith: "stripe" } });
    expect(await placePaidOrder(shop, pay, { ...body, payment: id }, "mona")).toEqual(first);
    expect(await placePaidOrder(shop, pay, { ...request(), payment: id })).toHaveProperty("problem");
    await shop.forget("mona");
    const again = await placePaidOrder(shop, pay, { ...body, payment: id }, "mona");
    expect(again).toHaveProperty("problem");
    expect(again).not.toHaveProperty("released");
    expect(stripe.get(id).status).toBe("succeeded");
    expect(stripe.refunded).toEqual([]);
  });

  it("let the money go when something can't be sold", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const lines = [{ ...body.lines[0], id: 999999 }];
    const result = await placePaidOrder(createMemoryShop(), pay, { ...body, lines, payment: id });
    expect(result).toMatchObject({ released: true, problem: expect.stringContaining("haven't paid") });
    expect(stripe.get(id).status).toBe("canceled");
  });

  it("are refunded when the order couldn't be saved after all", async () => {
    quiet();
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const result = await placePaidOrder(failing(false), pay, { ...body, payment: id });
    expect(result).toMatchObject({ released: true });
    expect(stripe.refunded).toEqual([id]);
  });

  it("are kept when the order was saved and only the answer got lost", async () => {
    quiet();
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const result = await placePaidOrder(failing(true), pay, { ...body, payment: id });
    expect(result).toHaveProperty("order");
    expect(stripe.refunded).toEqual([]);
  });

  it("can be tried again when the shop failed before taking the money", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const down = { ...createMemoryShop(), placeOrder: () => Promise.reject(new Error("down")) };
    await expect(placePaidOrder(down, pay, { ...body, payment: id })).rejects.toThrow("down");
    expect(stripe.get(id).status).toBe("requires_capture");
  });
});

describe("what the browser sends to pay", () => {
  it("has an id that looks like one of Stripe's", () => {
    const ok = (payment?: string) => orderRequestSchema.safeParse({ ...request(), payment }).success;
    expect(ok()).toBe(true);
    expect(ok("pi_3Abc")).toBe(true);
    expect(ok("pi_3Abc/capture")).toBe(false);
    expect(ok("ch_3Abc")).toBe(false);
  });
});

describe("Stripe keys", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });
  const use = (secret: string, publishable: string) => {
    vi.stubEnv("STRIPE_SECRET_KEY", secret);
    vi.stubEnv("STRIPE_PUBLISHABLE_KEY", publishable);
  };

  it("turn Stripe on when both are test keys", () => {
    for (const secret of ["sk_test_x", "rk_test_x", "rkcs_test_x"]) {
      use(secret, "pk_test_x");
      expect(stripeKey()).toBe("pk_test_x");
      expect(payments()).not.toBeNull();
    }
  });

  it("leave it off when one is missing, mixed up or real", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    use("", "");
    expect(stripeKey()).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    for (const [secret, publishable] of [
      ["sk_test_x", ""],
      ["pk_test_x", "sk_test_x"],
      ["sk_live_x", "pk_live_x"],
      ["rk_live_x", "pk_test_x"],
    ]) {
      use(secret, publishable);
      expect(stripeKey()).toBeNull();
      expect(payments()).toBeNull();
    }
    expect(warn).toHaveBeenCalled();
  });
});
