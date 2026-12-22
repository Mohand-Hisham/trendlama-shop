import type { Metadata } from "next";
import { Suspense } from "react";
import ProductGrid from "@/components/ProductGrid";
import ProductList from "@/components/ProductList";
import { products } from "@/data/products";
import { filterProducts, PAGE, readFilters } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "All products",
  description:
    "Clothes and shoes for women, men and kids. Search and filter by category, size, colour and price.",
};

const first = filterProducts(products, readFilters(new URLSearchParams())).slice(0, PAGE);

export default function ProductsPage() {
  return (
    <div className="wrap py-8 md:py-10">
      {/* The newest products are in the first HTML, then filters from the URL take over. */}
      <Suspense fallback={<ProductGrid products={first} />}>
        <ProductList />
      </Suspense>
    </div>
  );
}
