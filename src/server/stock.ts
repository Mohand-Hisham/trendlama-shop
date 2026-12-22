import { products } from "@/data/products";
import type { Product } from "@/types";

/** The same pretend number every time for the same colour and size. A few are low or sold out. */
const pretend = (key: string) => {
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  const roll = ((hash ^ (hash >>> 13)) >>> 0) % 100;
  return roll < 4 ? 0 : roll < 12 ? 1 + (roll % 3) : 20 + roll;
};

/** The built-in range with its opening stock. */
export const stockedProducts = (): Product[] =>
  products.map((product) => ({
    ...product,
    stock: product.colors.flatMap((color) =>
      product.sizes.map((size) => ({
        color: color.id,
        size,
        left: pretend(`${product.id}/${color.id}/${size}`),
      })),
    ),
  }));
