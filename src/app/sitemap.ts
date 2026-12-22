import type { MetadataRoute } from "next";
import { shop } from "@/server/shop";

const site = "https://trendlama-shop.vercel.app";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ids = await (await shop()).allIds();
  return [
    { url: site },
    { url: `${site}/products` },
    ...ids.map((id) => ({ url: `${site}/products/${id}` })),
  ];
}
