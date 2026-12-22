import type { Metadata } from "next";
import { Suspense } from "react";
import ProductGrid from "@/components/ProductGrid";
import ProductList from "@/components/ProductList";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "All products",
  description: "Search and filter tees, hoodies, jackets and shoes by size, colour and price.",
};

export default function ProductsPage() {
  return (
    <div className="wrap py-8 md:py-10">
      {/* The full range is in the first HTML, then filters from the URL take over. */}
      <Suspense fallback={<ProductGrid products={products} />}>
        <ProductList />
      </Suspense>
    </div>
  );
}
