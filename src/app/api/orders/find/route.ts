import type { NextRequest } from "next/server";
import { handle } from "@/server/api";
import { findOrderSchema } from "@/types";

export const POST = (request: NextRequest) =>
  handle(request, { name: "find", max: 30, schema: findOrderSchema }, async (shop, body) => {
    const order = await shop.findOrder(body);
    return order ? { order } : { problem: "We can't find an order with this number and email." };
  });
