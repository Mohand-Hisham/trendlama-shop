import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { STRIPE_OFF } from "@/lib/words";
import { handle } from "@/server/api";
import { currentUser } from "@/server/auth";
import { payments } from "@/server/stripe";
import { orderRequestSchema } from "@/types";

export const POST = (request: NextRequest) =>
  handle(request, { name: "order", max: 20, schema: orderRequestSchema }, async (shop, body) => {
    const { payment, requestId } = body;
    const stripe = payments();
    if (payment && !stripe) return { problem: STRIPE_OFF };
    const pay = payment ? stripe?.take(payment, requestId) : undefined;
    const result = await shop.placeOrder(body, (await currentUser())?.id, pay);
    if ("problem" in result) {
      if (!payment || !stripe) return result;
      try {
        await stripe.release(payment, requestId);
        return { problem: `${result.problem} You haven't paid anything.`, released: true };
      } catch (error) {
        console.error("A payment without an order could not be released", payment, error);
        return result;
      }
    }
    // The product pages show what is left, so make them again.
    for (const { id } of result.order.lines) revalidatePath(`/products/${id}`);
    return result;
  });
