import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getColor, getProduct } from "@/data/products";
import { safeStorage } from "@/lib/storage";
import type { BagLine } from "@/types";

export const MAX_QUANTITY = 10;

export const lineKey = ({ id, size, color }: Omit<BagLine, "quantity">) =>
  `${id}-${size}-${color}`;

const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(quantity) || 1));

type BagState = {
  lines: BagLine[];
  promo: string | null;
  add: (line: BagLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  setPromo: (promo: string | null) => void;
  clear: () => void;
};

/** Turns a bag saved by the first version of the shop into the current shape. */
export const migrateBag = (saved: unknown): Pick<BagState, "lines" | "promo"> => {
  const old = (saved as { cart?: Record<string, unknown>[] } | null)?.cart ?? [];
  const lines = old.flatMap((item): BagLine[] => {
    const product = getProduct(item.id as number);
    if (!product) return [];
    const size = String(item.selectedSize ?? "").toUpperCase();
    if (!product.sizes.includes(size)) return [];
    return [
      {
        id: product.id,
        size,
        color: getColor(product, item.selectedColor as string).id,
        quantity: clamp(Number(item.quantity)),
      },
    ];
  });
  return { lines, promo: null };
};

export const useBag = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      promo: null,
      add: (line) =>
        set(({ lines }) => {
          const key = lineKey(line);
          const existing = lines.some((l) => lineKey(l) === key);
          return {
            lines: existing
              ? lines.map((l) =>
                  lineKey(l) === key ? { ...l, quantity: clamp(l.quantity + line.quantity) } : l,
                )
              : [...lines, { ...line, quantity: clamp(line.quantity) }],
          };
        }),
      setQuantity: (key, quantity) =>
        set(({ lines }) => ({
          lines: lines.map((l) => (lineKey(l) === key ? { ...l, quantity: clamp(quantity) } : l)),
        })),
      remove: (key) =>
        set(({ lines }) => ({ lines: lines.filter((l) => lineKey(l) !== key) })),
      setPromo: (promo) => set({ promo }),
      clear: () => set({ lines: [], promo: null }),
    }),
    {
      name: "cart",
      version: 1,
      migrate: (saved) => migrateBag(saved) as BagState,
      storage: createJSONStorage(safeStorage("localStorage")),
    },
  ),
);

/** Joins saved lines with the catalog. Lines for products that no longer exist are skipped. */
export const withProducts = (lines: BagLine[]) =>
  lines.flatMap((line) => {
    const product = getProduct(line.id);
    return product
      ? [{ ...line, key: lineKey(line), product, price: product.price, image: getColor(product, line.color) }]
      : [];
  });

const never = () => () => {};

/** False on the server and during hydration, so saved state never causes a mismatch. */
export const useMounted = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
