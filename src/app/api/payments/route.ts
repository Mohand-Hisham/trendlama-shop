import type { NextRequest } from "next/server";
import { handle } from "@/server/api";
import { priceOrder } from "@/server/orders";
import { payments } from "@/server/stripe";
import { STRIPE_OFF } from "@/lib/words";
import { orderRequestSchema } from "@/types";

/** Prepares a Stripe payment for what is in the bag. The order itself is placed after paying. */
export const POST = (request: NextRequest) =>
  handle(request, { name: "payment", max: 20, schema: orderRequestSchema }, async (shop, body) => {
    const stripe = payments();
    if (!stripe) return { problem: STRIPE_OFF };
    const priced = priceOrder(body, await shop.byIds(body.lines.map(({ id }) => id)));
    return "problem" in priced ? priced : stripe.start(body.requestId, priced.order);
  });
