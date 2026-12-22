import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getTotals } from "@/lib/pricing";
import { safeStorage } from "@/lib/storage";
import type { BagLine, DeliveryDetails } from "@/types";

export type Order = {
  number: string;
  lines: BagLine[];
  totals: ReturnType<typeof getTotals>;
  delivery: DeliveryDetails;
};

type CheckoutState = {
  delivery: DeliveryDetails | null;
  order: Order | null;
  setDelivery: (delivery: DeliveryDetails) => void;
  placeOrder: (order: Omit<Order, "number">) => void;
};

/** Kept for this browser tab only. Card details are never stored. */
export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      delivery: null,
      order: null,
      setDelivery: (delivery) => set({ delivery }),
      placeOrder: (order) =>
        set({
          delivery: null,
          order: { ...order, number: `TL-${Date.now().toString(36).slice(-6).toUpperCase()}` },
        }),
    }),
    { name: "trendlama-checkout", storage: createJSONStorage(safeStorage("sessionStorage")) },
  ),
);
