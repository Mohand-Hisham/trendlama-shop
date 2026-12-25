import type { StripeApi } from "@/server/stripe";

type Payment = {
  id: string;
  client_secret: string;
  amount: number;
  currency: string;
  status: string;
  metadata: Record<string, string>;
};

/** Stands in for Stripe, with the same rules about what can happen to a payment and when. */
export const fakeStripe = () => {
  const all = new Map<string, Payment>();
  const refunded: string[] = [];
  const get = (id: string) => {
    const payment = all.get(id);
    if (!payment) throw new Error(`No such payment_intent: ${id}`);
    return payment;
  };
  const move = (id: string, from: string, to: string) => {
    const payment = get(id);
    if (payment.status !== from) throw new Error(`Can't go from ${payment.status} to ${to}`);
    payment.status = to;
    return payment;
  };
  const describe = (id: string, params?: { metadata?: object }) =>
    Object.assign(get(id).metadata, params?.metadata);

  const api = {
    paymentIntents: {
      create: async ({ amount, currency, metadata }: Payment) => {
        const id = `pi_${all.size + 1}`;
        const status = "requires_payment_method";
        all.set(id, { id, client_secret: `${id}_secret_x`, amount, currency, metadata, status });
        return { ...get(id) };
      },
      retrieve: async (id: string) => structuredClone(get(id)),
      update: async (id: string, params: { metadata: object }) => describe(id, params),
      capture: async (id: string, params: { metadata: object }) => {
        move(id, "requires_capture", "succeeded");
        describe(id, params);
      },
      cancel: async (id: string) => move(id, "requires_capture", "canceled"),
    },
    refunds: {
      create: async ({ payment_intent: id }: { payment_intent: string }) => {
        if (get(id).status !== "succeeded" || refunded.includes(id)) throw new Error("Can't refund");
        refunded.push(id);
      },
    },
  };
  return {
    api: api as unknown as StripeApi,
    get,
    refunded,
    /** What the browser does: the bank holds the money. */
    authorize: (id: string) => move(id, "requires_payment_method", "requires_capture"),
  };
};
