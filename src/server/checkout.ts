import type { Order, OrderRequest } from "@/types";
import { type Payments, UNPAID } from "./stripe";
import type { Problem, Shop } from "./types";

type Refused = Problem & { released?: boolean };

/** Places an order that is paid with Stripe. There is never a charge without an order. */
export const placePaidOrder = async (
  shop: Shop,
  stripe: Payments,
  request: OrderRequest & { payment: string },
  user?: string,
): Promise<{ order: Order } | Refused> => {
  const { payment, requestId } = request;
  const hold = stripe.hold(payment, requestId);

  const place = async () => {
    try {
      return await shop.placeOrder(request, user, hold.take);
    } catch (error) {
      // Nothing was taken yet, so the shopper can try again with the same payment.
      if (!hold.tried()) throw error;
      console.error("An order failed while taking its payment", payment, error);
      const order = await shop.orderFor(requestId);
      return order ? { order } : UNPAID;
    }
  };

  const result = await place();
  if ("order" in result) return result;
  try {
    if (!(await hold.release())) return result;
    return { problem: `${result.problem} You haven't paid anything.`, released: true };
  } catch (error) {
    console.error("A payment without an order could not be released", payment, error);
    return result;
  }
};
