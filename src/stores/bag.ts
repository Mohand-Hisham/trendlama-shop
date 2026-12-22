import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { leftOf } from "@/lib/catalog";
import { getColor } from "@/lib/labels";
import { safeStorage } from "@/lib/storage";
import { type BagLine, MAX_QUANTITY, type Product } from "@/types";
import { useLoaded } from "./products";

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
    const id = Number(item.id);
    if (!Number.isInteger(id)) return [];
    return [
      {
        id,
        size: String(item.selectedSize ?? "").toUpperCase(),
        color: String(item.selectedColor ?? ""),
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

/** Joins saved lines with their products. Lines the shop no longer sells are skipped. */
export const withProducts = (lines: BagLine[], byId: Record<number, Product>) =>
  lines.flatMap((line) => {
    const product = byId[line.id];
    if (!product?.sizes.includes(line.size)) return [];
    const image = getColor(product, line.color);
    return [
      {
        ...line,
        color: image.id,
        key: lineKey(line),
        product,
        price: product.price,
        image,
        /** The most of this one a shopper can have. */
        max: Math.min(MAX_QUANTITY, leftOf(product, image.id, line.size)),
      },
    ];
  });

/** Everything in the bag, ready to show, with today's prices and stock. */
export const useBagItems = () => {
  const lines = useBag((state) => state.lines);
  const { byId, ready, failed } = useLoaded(lines.map(({ id }) => id));
  const items = withProducts(lines, byId);
  return { items, ready, failed, short: items.filter(({ quantity, max }) => quantity > max) };
};

const never = () => () => {};

/** False on the server and during hydration, so saved state never causes a mismatch. */
export const useMounted = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
