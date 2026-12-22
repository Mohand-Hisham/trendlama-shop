import type { MetadataRoute } from "next";
import { products } from "@/data/products";

const site = "https://trendlama-shop.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site },
    { url: `${site}/products` },
    ...products.map(({ id }) => ({ url: `${site}/products/${id}` })),
  ];
}
