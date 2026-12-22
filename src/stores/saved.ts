import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@/lib/storage";

type SavedState = { ids: number[]; toggle: (id: number) => void };

export const useSaved = create<SavedState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set(({ ids }) => ({
          ids: ids.includes(id) ? ids.filter((saved) => saved !== id) : [...ids, id],
        })),
    }),
    { name: "trendlama-saved", storage: createJSONStorage(safeStorage("localStorage")) },
  ),
);
