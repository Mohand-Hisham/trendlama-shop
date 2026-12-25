import Stripe from "stripe";
import { cents, CURRENCY } from "@/lib/pricing";
import type { Order } from "@/types";
import type { Pay, Problem } from "./types";

/** Only what the shop uses, so the tests can stand in for Stripe. */
export type StripeApi = {
  paymentIntents: Pick<
    Stripe["paymentIntents"],
    "create" | "retrieve" | "update" | "capture" | "cancel"
  >;
  refunds: Pick<Stripe["refunds"], "create">;
};

const CHANGED: Problem = {
  problem: "The total changed. Check it and pay again.",
};
const UNPAID: Problem = { problem: "The payment didn't go through. Try again." };

/**
 * Paying takes two steps. The browser gets the bank to hold the money, and the shop only takes it
 * once the order is saved. If something sold out in between, the hold is let go. If the shopper
 * closes the page, nobody takes the money and the hold ends by itself.
 */
export const createPayments = (stripe: StripeApi) => {
  /** The id comes from the browser, so it only counts when it was made for the same checkout. */
  const paymentFor = async (id: string, requestId: string) => {
    const payment = await stripe.paymentIntents.retrieve(id);
    return payment.metadata.requestId === requestId ? payment : null;
  };

  return {
    /** Prepares a payment. The secret lets the browser pay this amount and nothing else. */
    start: async (requestId: string, { totals }: Order) => {
      const { client_secret, amount } = await stripe.paymentIntents.create({
        amount: cents(totals.total),
        currency: CURRENCY,
        capture_method: "manual",
        allowed_payment_method_types: ["card"],
        metadata: { requestId },
      });
      return { clientSecret: client_secret!, amount };
    },

    /** Takes the money for an order, if it is the right amount. Safe to run again. */
    take:
      (id: string, requestId: string): Pay =>
      async ({ number, totals }) => {
        const payment = await paymentFor(id, requestId);
        if (!payment) return UNPAID;
        if (payment.amount !== cents(totals.total) || payment.currency !== CURRENCY) return CHANGED;
        const metadata = { order: number };
        if (payment.status === "requires_capture")
          await stripe.paymentIntents.capture(id, { metadata });
        // An earlier try took the money, but its order couldn't be saved.
        else if (payment.status === "succeeded") await stripe.paymentIntents.update(id, { metadata });
        else return UNPAID;
      },

    /** Gives the money back when there is no order. */
    release: async (id: string, requestId: string) => {
      const payment = await paymentFor(id, requestId);
      if (payment?.status === "requires_capture") await stripe.paymentIntents.cancel(id);
      if (payment?.status === "succeeded") {
        await stripe.refunds.create({ payment_intent: id });
        // Stripe still calls it "succeeded" after a refund, so make sure it never pays for an order.
        await stripe.paymentIntents.update(id, { metadata: { requestId: "" } });
      }
    },
  };
};

type Payments = ReturnType<typeof createPayments>;

/**
 * Nothing in this shop is real, so it must never take real money: only Stripe's test keys count.
 * Without them the choice is hidden and the demo card still works.
 */
const testKeys = () => {
  const { STRIPE_SECRET_KEY: secret = "", STRIPE_PUBLISHABLE_KEY: publishable = "" } = process.env;
  if (/^[sr]k_test_/.test(secret) && publishable.startsWith("pk_test_")) return { secret, publishable };
  if (secret || publishable)
    console.warn("Stripe is off: it needs both STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY, as test keys.");
  return null;
};

/** The key the browser may see, or null when Stripe is off. */
export const stripeKey = () => testKeys()?.publishable ?? null;

const kept = globalThis as { payments?: Payments };

export const payments = (): Payments | null => {
  const keys = testKeys();
  return keys && (kept.payments ??= createPayments(new Stripe(keys.secret, { timeout: 15_000 })));
};
