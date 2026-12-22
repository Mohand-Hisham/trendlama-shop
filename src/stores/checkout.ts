import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@/lib/storage";
import type { DeliveryDetails, Order } from "@/types";

type CheckoutState = {
  delivery: DeliveryDetails | null;
  /** The order that was just placed. */
  order: Order | null;
  setDelivery: (delivery: DeliveryDetails) => void;
  finish: (order: Order) => void;
};

/** Kept for this browser tab only. Card details are never stored. */
export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      delivery: null,
      order: null,
      setDelivery: (delivery) => set({ delivery }),
      finish: (order) => set({ delivery: null, order }),
    }),
    {
      name: "trendlama-checkout",
      version: 1,
      storage: createJSONStorage(safeStorage("sessionStorage")),
    },
  ),
);
