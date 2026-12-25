import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@/lib/storage";
import type { DeliveryDetails, Order } from "@/types";

type CheckoutState = {
  delivery: DeliveryDetails | null;
  /** The order that was just placed. */
  order: Order | null;
  /** One id for the whole checkout, so paying twice by accident places one order. */
  requestId: string;
  /** The Stripe payment of this checkout. Kept over a reload, so nobody pays twice. */
  secret: string;
  setSecret: (secret: string) => void;
  /** Gives the id of this checkout, and makes one the first time. */
  begin: () => string;
  setDelivery: (delivery: DeliveryDetails) => void;
  finish: (order: Order) => void;
  /** Leaves nothing personal behind for the next person on this computer. */
  forget: () => void;
};

/** Kept for this browser tab only. Card details are never stored. */
export const useCheckout = create<CheckoutState>()(
  persist(
    (set, get) => ({
      delivery: null,
      order: null,
      requestId: "",
      secret: "",
      setSecret: (secret) => set({ secret }),
      begin: () => {
        if (!get().requestId) set({ requestId: crypto.randomUUID() });
        return get().requestId;
      },
      setDelivery: (delivery) => set({ delivery }),
      finish: (order) => set({ delivery: null, order, requestId: "", secret: "" }),
      forget: () => set({ delivery: null, order: null, requestId: "", secret: "" }),
    }),
    {
      name: "trendlama-checkout",
      version: 1,
      storage: createJSONStorage(safeStorage("sessionStorage")),
    },
  ),
);
