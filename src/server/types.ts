import type { Filters, Found } from "@/lib/catalog";
import type { FindOrder, Order, OrderRequest, Product, Review, ReviewRequest, Reviews } from "@/types";

/** Something the shopper can fix, with the words to show them. */
export type Problem = { problem: string };

/** Takes the money for an order, or says why that isn't possible. */
export type Pay = (order: Order) => Promise<Problem | void>;

export type Shop = {
  /** One page of the product list, how many there are in all, and the filters that make sense. */
  find: (filters: Filters, limit: number) => Promise<Found>;
  /** Products by id, in the order asked for. Unknown ids are left out. */
  byIds: (ids: number[]) => Promise<Product[]>;
  related: (product: Product, count?: number) => Promise<Product[]>;
  allIds: () => Promise<number[]>;
  /** Checks prices and stock, takes the stock, saves the order and gets paid: all of it or nothing. */
  placeOrder: (request: OrderRequest, user?: string, pay?: Pay) => Promise<{ order: Order } | Problem>;
  /** The order of one checkout, if it was placed. */
  orderFor: (requestId: string) => Promise<Order | null>;
  findOrder: (wanted: FindOrder) => Promise<Order | null>;
  /** What someone ordered while logged in, newest first. */
  ordersOf: (user: string) => Promise<Order[]>;
  /** Deletes the orders of someone who deletes their account. */
  forget: (user: string) => Promise<void>;
  reviews: (product: number) => Promise<Reviews>;
  addReview: (product: number, request: ReviewRequest) => Promise<{ review: Review } | Problem>;
  /** Counts one use of `key`. False when there were more than `max` within the hour. */
  allow: (key: string, max: number) => Promise<boolean>;
};
