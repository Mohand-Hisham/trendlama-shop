import type { FindOrder, Order, OrderRequest, Product, Review, ReviewRequest } from "@/types";

type Problem = {
  problem: string;
  /** The payment was let go, so the next try needs a new one. */
  released?: boolean;
};

const OFFLINE = "We can't reach the shop. Check your connection and try again.";

const post = async <Answer extends object>(path: string, body: unknown): Promise<Answer | Problem> => {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return await response.json();
  } catch {
    return { problem: OFFLINE };
  }
};

export const placeOrder = (request: OrderRequest) => post<{ order: Order }>("/api/orders", request);

/** Prepares a Stripe payment. The shop works out the amount, in cents. */
export const startPayment = (request: OrderRequest) =>
  post<{ clientSecret: string; amount: number }>("/api/payments", request);

export const findOrder = (wanted: FindOrder) => post<{ order: Order }>("/api/orders/find", wanted);

export const sendReview = (product: number, review: ReviewRequest) =>
  post<{ review: Review }>(`/api/products/${product}/reviews`, review);

export const getProducts = async (ids: number[]): Promise<Product[]> => {
  const response = await fetch(`/api/products?ids=${ids.join()}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`Products answered ${response.status}`);
  return (await response.json()).products;
};
