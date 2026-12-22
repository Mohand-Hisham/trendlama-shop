import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { handle } from "@/server/api";
import { currentUser } from "@/server/auth";
import { orderRequestSchema } from "@/types";

export const POST = (request: NextRequest) =>
  handle(request, { name: "order", max: 20, schema: orderRequestSchema }, async (shop, body) => {
    const result = await shop.placeOrder(body, (await currentUser())?.id);
    // The product pages show what is left, so make them again.
    if ("order" in result)
      for (const { id } of result.order.lines) revalidatePath(`/products/${id}`);
    return result;
  });
