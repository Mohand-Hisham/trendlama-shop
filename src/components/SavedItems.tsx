"use client";

import { useMounted } from "@/stores/bag";
import { useSaved } from "@/stores/saved";
import { useLoaded } from "@/stores/products";
import EmptyState from "./EmptyState";
import Loading from "./Loading";
import ProductGrid from "./ProductGrid";

const SavedItems = () => {
  const mounted = useMounted();
  const ids = useSaved((state) => state.ids);
  const { byId, ready, failed } = useLoaded(ids);
  // The last one saved comes first.
  const saved = [...ids].reverse().flatMap((id) => byId[id] ?? []);

  if (!mounted) return null;
  if (!ready) return <Loading failed={failed} />;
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
