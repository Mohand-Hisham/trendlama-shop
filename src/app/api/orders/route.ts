import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { STRIPE_OFF } from "@/lib/words";
import { handle } from "@/server/api";
import { currentUser } from "@/server/auth";
import { placePaidOrder } from "@/server/checkout";
import { payments } from "@/server/stripe";
import { orderRequestSchema } from "@/types";

export const POST = (request: NextRequest) =>
  handle(request, { name: "order", max: 20, schema: orderRequestSchema }, async (shop, body) => {
    const { payment } = body;
    const stripe = payments();
    if (payment && !stripe) return { problem: STRIPE_OFF };
    const user = (await currentUser())?.id;
    const result =
      payment && stripe
        ? await placePaidOrder(shop, stripe, { ...body, payment }, user)
        : await shop.placeOrder(body, user);
    // The product pages show what is left, so make them again.
    if ("order" in result)
      for (const { id } of result.order.lines) revalidatePath(`/products/${id}`);
    return result;
  });
