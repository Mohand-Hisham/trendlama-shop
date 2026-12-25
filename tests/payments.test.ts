import { afterEach, describe, expect, it, vi } from "vitest";
import { cents } from "@/lib/pricing";
import { createMemoryShop } from "@/server/memory";
import { priceOrder } from "@/server/orders";
import { stockedProducts } from "@/server/stock";
import { createPayments, payments, stripeKey } from "@/server/stripe";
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

  it("take the money once, with the order number", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const order = price(body);
    expect(await pay.take(id, body.requestId)(order)).toBeUndefined();
    expect(await pay.take(id, body.requestId)({ ...order, number: "TL-SECOND22" })).toBeUndefined();
    expect(stripe.get(id)).toMatchObject({ status: "succeeded", metadata: { order: "TL-SECOND22" } });
  });

  it("refuse the wrong amount, another checkout and a payment nobody made", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const order = price(body);
    const dearer = { ...order, totals: { ...order.totals, total: order.totals.total + 1 } };
    expect(await pay.take(id, body.requestId)(dearer)).toHaveProperty("problem");
    expect(await pay.take(id, crypto.randomUUID())(order)).toHaveProperty("problem");
    expect(stripe.get(id).status).toBe("requires_capture");

    const { clientSecret } = await pay.start(body.requestId, order);
    const unpaid = clientSecret.split("_secret")[0];
    expect(await pay.take(unpaid, body.requestId)(order)).toHaveProperty("problem");
  });

  it("go back when there is no order, but never for someone else's checkout", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    await pay.release(id, crypto.randomUUID());
    expect(stripe.get(id).status).toBe("requires_capture");
    await pay.release(id, body.requestId);
    expect(stripe.get(id).status).toBe("canceled");
    expect(await pay.take(id, body.requestId)(price(body))).toHaveProperty("problem");
  });

  it("can't pay for an order after a refund", async () => {
    const body = request();
    const { stripe, pay, id } = await paid(body);
    await pay.take(id, body.requestId)(price(body));
    await pay.release(id, body.requestId);
    expect(stripe.refunded).toEqual([id]);
    expect(await pay.take(id, body.requestId)(price(body))).toHaveProperty("problem");
  });

  it("pay for one order only", async () => {
    const shop = createMemoryShop();
    const body = request();
    const { stripe, pay, id } = await paid(body);
    const first = await shop.placeOrder({ ...body, payment: id }, undefined, pay.take(id, body.requestId));
    expect(first).toMatchObject({ order: { paidWith: "stripe" } });
    const other = { ...request(), payment: id };
    expect(await shop.placeOrder(other, undefined, pay.take(id, other.requestId))).toHaveProperty("problem");
    expect(stripe.get(id).status).toBe("succeeded");
  });

  it("have an id that looks like one of Stripe's", () => {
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
    use("sk_test_x", "pk_test_x");
    expect(stripeKey()).toBe("pk_test_x");
    expect(payments()).not.toBeNull();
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
    ]) {
      use(secret, publishable);
      expect(stripeKey()).toBeNull();
      expect(payments()).toBeNull();
    }
    expect(warn).toHaveBeenCalled();
  });
});
