import type { NextRequest } from "next/server";
import { shop } from "@/server/shop";

/** Products by id, for the bag and the saved items: /api/products?ids=4,12 */
export const GET = async (request: NextRequest) => {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0)
    .slice(0, 100);
  return Response.json({ products: ids.length ? await (await shop()).byIds(ids) : [] });
};
