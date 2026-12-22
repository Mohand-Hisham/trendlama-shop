"use client";

import { products } from "@/data/products";
import { useMounted } from "@/stores/bag";
import { useSaved } from "@/stores/saved";
import EmptyState from "./EmptyState";
import ProductGrid from "./ProductGrid";

const SavedItems = () => {
  const mounted = useMounted();
  const ids = useSaved((state) => state.ids);
  const saved = products.filter((product) => ids.includes(product.id));

  if (!mounted) return null;
  if (saved.length === 0) {
    return <EmptyState title="Nothing saved yet" text="Tap the heart on a product to keep it here." />;
  }
  return (
    <>
      <h1 className="mb-8 text-3xl font-medium tracking-tight">Saved items</h1>
      <ProductGrid products={saved} columns={4} />
    </>
  );
};

export default SavedItems;
