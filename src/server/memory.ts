import { filterProducts, optionsFor } from "@/lib/catalog";
import type { Order, Product, Review } from "@/types";
import { firstName, priceOrder } from "./orders";
import { stockedProducts } from "./stock";
import type { Shop } from "./types";

/** Close matches first: same kind of product for the same people, then anything else for them. */
const relatedTo = (products: Product[], product: Product, count: number) => {
  const score = (other: Product) =>
    2 * Number(other.departments.some((id) => product.departments.includes(id))) +
    Number(other.category === product.category);
  const far = (other: Product) => Math.abs(other.id - product.id);
  return products
    .filter(({ id }) => id !== product.id)
    .sort((a, b) => score(b) - score(a) || far(a) - far(b) || a.id - b.id)
    .slice(0, count);
};

/** The shop without a database. It forgets everything when the server stops. */
export const createMemoryShop = (products = stockedProducts()): Shop => {
  const orders = new Map<string, Order>();
  const owners = new Map<Order, string>();
  const reviews: (Review & { product: number; order: string })[] = [];
  const uses = new Map<string, number>();

  const findOrder: Shop["findOrder"] = async ({ number, email }) =>
    [...orders.values()].find(
      (order) => order.number === number && order.delivery.email === email.toLowerCase(),
    ) ?? null;

  /** With -1 it puts the stock back. */
  const takeStock = ({ lines }: Order, times: 1 | -1) => {
    for (const { id, color, size, quantity } of lines) {
      const product = products.find((item) => item.id === id)!;
      // A new object each time, so a page that holds the old one doesn't change under it.
      products[products.indexOf(product)] = {
        ...product,
        stock: product.stock.map((item) =>
          item.color === color && item.size === size
            ? { ...item, left: item.left - quantity * times }
            : item,
        ),
      };
    }
  };

  return {
    find: async (filters, limit) => {
      const found = filterProducts(products, filters);
      return {
        products: found.slice(0, limit),
        total: found.length,
        options: optionsFor(products, filters),
      };
    },
    byIds: async (ids) => ids.flatMap((id) => products.find((product) => product.id === id) ?? []),
    related: async (product, count = 4) => relatedTo(products, product, count),
    allIds: async () => products.map(({ id }) => id),
    placeOrder: async (request, user, pay) => {
      const before = orders.get(request.requestId);
      if (before) return { order: before };
      const result = priceOrder(request, products);
      if ("problem" in result) return result;
      const { order } = result;
      takeStock(order, 1);
      orders.set(request.requestId, order);
      if (user) owners.set(order, user);
      const undo = () => {
        takeStock(order, -1);
        orders.delete(request.requestId);
      };
      try {
        const unpaid = await pay?.(order);
        if (!unpaid) return result;
        undo();
        return unpaid;
      } catch (error) {
        undo();
        throw error;
      }
    },
    orderFor: async (requestId) => orders.get(requestId) ?? null,
    findOrder,
    ordersOf: async (user) => [...orders.values()].filter((o) => owners.get(o) === user).reverse(),
    forget: async (user) => {
      for (const [id, order] of orders) if (owners.get(order) === user) orders.delete(id);
    },
    reviews: async (product) => {
      const list = reviews.filter((review) => review.product === product);
      const sum = list.reduce((total, { rating }) => total + rating, 0);
      return {
        count: list.length,
        average: list.length ? Math.round((sum / list.length) * 10) / 10 : 0,
        list: list
          .map(({ name, rating, text, placedAt }) => ({ name, rating, text, placedAt }))
          .reverse()
          .slice(0, 20),
      };
    },
    addReview: async (product, { rating, text, ...wanted }) => {
      const order = await findOrder(wanted);
      if (!order?.lines.some(({ id }) => id === product))
        return { problem: "We can't find an order with this product, number and email." };
      if (reviews.some((review) => review.order === order.number && review.product === product))
        return { problem: "You already reviewed this product." };
      const review = {
        name: firstName(order.delivery.name),
        rating,
        text,
        placedAt: new Date().toISOString(),
      };
      reviews.push({ ...review, product, order: order.number });
      return { review };
    },
    allow: async (key, max) => {
      const hour = `${key}/${Math.floor(Date.now() / 3_600_000)}`;
      uses.set(hour, (uses.get(hour) ?? 0) + 1);
      return uses.get(hour)! <= max;
    },
  };
};
