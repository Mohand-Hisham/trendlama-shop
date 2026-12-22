import { useEffect } from "react";
import { create } from "zustand";
import { getProducts } from "@/lib/api";
import type { Product } from "@/types";

type ProductsState = {
  byId: Record<number, Product>;
  /** Ids the shop was asked for, so a product it no longer sells isn't waited for. */
  asked: Record<number, true>;
  failed: boolean;
  keep: (products: Product[]) => void;
  load: (ids: number[]) => Promise<void>;
};

const byId = (products: Product[]) => Object.fromEntries(products.map((p) => [p.id, p]));

/** Products the browser has seen. Never saved, so prices and stock always come from the shop. */
export const useProducts = create<ProductsState>()((set) => ({
  byId: {},
  asked: {},
  failed: false,
  keep: (products) => set((state) => ({ byId: { ...state.byId, ...byId(products) } })),
  load: async (ids) => {
    try {
      const products = await getProducts(ids);
      const asked = Object.fromEntries(ids.map((id) => [id, true as const]));
      set((state) => ({
        byId: { ...state.byId, ...byId(products) },
        asked: { ...state.asked, ...asked },
        failed: false,
      }));
    } catch {
      set({ failed: true });
    }
  },
}));

/** Loads the products with these ids, and again each time a page with them opens. */
export const useLoaded = (ids: number[]) => {
  const { byId, asked, failed, load } = useProducts();
  const wanted = [...new Set(ids)].sort((a, b) => a - b).join();
  useEffect(() => {
    if (wanted) void load(wanted.split(",").map(Number));
  }, [wanted, load]);
  return { byId, failed, ready: ids.every((id) => byId[id] || asked[id]) };
};
