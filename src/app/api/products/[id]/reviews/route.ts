import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { handle } from "@/server/api";
import { reviewRequestSchema } from "@/types";

export const POST = async (request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const id = Number((await params).id);
  return handle(request, { name: "review", max: 20, schema: reviewRequestSchema }, async (shop, body) => {
    const result = await shop.addReview(id, body);
    if ("review" in result) revalidatePath(`/products/${id}`);
    return result;
  });
};
