import { leftOf } from "@/lib/catalog";
import { findPromo, getTotals } from "@/lib/pricing";
import { type BagLine, MAX_QUANTITY, type Order, type OrderRequest, type Product } from "@/types";
import type { Problem } from "./types";

// Letters and digits that can't be mistaken for each other.
const LETTERS = "23456789ABCDEFGHJKMNPQRSTVWXYZ";

/** Hard to guess, because it works as half of the key to an order. */
export const newNumber = () =>
  `TL-${Array.from(crypto.getRandomValues(new Uint32Array(8)), (n) => LETTERS[n % LETTERS.length]).join("")}`;

/** Orders and reviews are only for show, so they are deleted after a month. */
export const KEEP_DAYS = 30;

const merged = (lines: BagLine[]) => {
  const byKey = new Map<string, BagLine>();
  for (const line of lines) {
    const key = `${line.id}/${line.color}/${line.size}`;
    const same = byKey.get(key);
    byKey.set(key, { ...line, quantity: line.quantity + (same?.quantity ?? 0) });
  }
  return [...byKey.values()];
};

export const soldOut = (name: string, size: string, left: number): Problem => ({
  problem:
    left > 0
      ? `Only ${left} of ${name} in size ${size} left. Change the quantity in your bag.`
      : `${name} in size ${size} just sold out. Remove it from your bag to go on.`,
});

/** Turns a request into an order with prices from the catalog, or says what is wrong with it. */
export const priceOrder = (request: OrderRequest, products: Product[]): { order: Order } | Problem => {
  const lines: Order["lines"] = [];
  for (const line of merged(request.lines)) {
    const product = products.find(({ id }) => id === line.id);
    const color = product?.colors.find(({ id }) => id === line.color);
    if (!product || !color || !product.sizes.includes(line.size))
      return { problem: "Something in your bag is no longer sold. Check your bag and try again." };
    const left = leftOf(product, line.color, line.size);
    if (line.quantity > Math.min(left, MAX_QUANTITY))
      return soldOut(product.name, line.size, Math.min(left, MAX_QUANTITY));
    lines.push({
      ...line,
      name: product.name,
      colorName: color.name,
      image: color.image,
      price: product.price,
    });
  }
  const promo = request.promo && findPromo(request.promo);
  return {
    order: {
      number: newNumber(),
      placedAt: new Date().toISOString(),
      lines,
      promo,
      totals: getTotals(lines, promo),
      delivery: { ...request.delivery, email: request.delivery.email.toLowerCase() },
      ...(request.payment && { paidWith: "stripe" as const }),
    },
  };
};

export const firstName = (name: string) => name.trim().split(/\s+/)[0].slice(0, 30);
