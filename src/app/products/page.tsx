import type { Metadata } from "next";
import { Suspense } from "react";
import ProductList from "@/components/ProductList";
import { PAGE, readFilters } from "@/lib/catalog";
import { shop } from "@/server/shop";

export const metadata: Metadata = {
  title: "All products",
  description:
    "Clothes and shoes for women, men and kids. Search and filter by category, size, colour and price.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProductsPage({ searchParams }: Props) {
  const params = new URLSearchParams(
    Object.entries(await searchParams).flatMap(([name, value]) =>
      typeof value === "string" ? [[name, value]] : [],
    ),
  );
  const show = Math.min(Math.max(PAGE, Number(params.get("show")) || 0), 500);
  const found = await (await shop()).find(readFilters(params), show);

  return (
    <div className="wrap py-8 md:py-10">
      <Suspense>
        <ProductList found={found} />
      </Suspense>
    </div>
  );
}
