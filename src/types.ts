import { z } from "zod";
import type { Totals } from "@/lib/pricing";

export type Department = "women" | "men" | "kids";

export type Category = 
  | "t-shirts"
  | "shirts"
  | "hoodies"
  | "jackets"
  | "trousers"
  | "dresses"
  | "shoes"
  | "accessories";

export type ProductColor = {
  /** Stable id used in URLs and in the saved bag. */
  id: string;
  /** What shoppers read. */
  name: string;
  hex: string;
  image: string;
};

export type Product = {
  id: number;
  name: string;
  shortDescription: string;
  description: string;
  details: string[];
  price: number;
  /** ISO date, used by the "Newest" sort. */
  addedOn: string;
  category: Category;
  /** Some products are for more than one. */
  departments: Department[];
  sizes: string[];
  colors: ProductColor[];
  /** What is left of every colour and size. */
  stock: Stock[];
};

export type Stock = { color: string; size: string; left: number };

/** Only references are saved, so names and prices always come from the catalog. */
export type BagLine = {
  id: number;
  size: string;
  color: string;
  quantity: number;
};

export const deliverySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.email("Enter an email like name@example.com"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,20}$/, "Enter a phone number with 7 to 15 digits")
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 15;
    }, "Enter a phone number with 7 to 15 digits"),
  address: z.string().trim().min(5, "Enter your street and building number"),
  city: z.string().trim().min(2, "Enter your city"),
});

export type DeliveryDetails = z.infer<typeof deliverySchema>;

export const MAX_QUANTITY = 10;

/** What the browser sends to place an order. There are no prices in it: the server looks them up. */
export const orderRequestSchema = z.object({
  /** Made once per checkout, so pressing "Pay" twice places one order. */
  requestId: z.uuid(),
  lines: z
    .array(
      z.object({
        id: z.int().positive(),
        size: z.string().max(10),
        color: z.string().max(20),
        quantity: z.int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1)
    .max(50),
  promo: z.string().max(20).nullable(),
  delivery: deliverySchema,
  /** The Stripe payment that goes with it. Left out for the demo card. */
  payment: z
    .string()
    .regex(/^pi_\w{1,250}$/)
    .optional(),
});
export type OrderRequest = z.infer<typeof orderRequestSchema>;

export type OrderLine = BagLine & { name: string; colorName: string; image: string; price: number };

export type Order = {
  number: string;
  /** ISO date and time. */
  placedAt: string;
  lines: OrderLine[];
  promo: string | null;
  totals: Totals;
  delivery: DeliveryDetails;
  /** Left out for the demo card. */
  paidWith?: "stripe";
};

export const loginSchema = z.object({
  email: z.email("Enter an email like name@example.com"),
  password: z.string().min(1, "Enter your password"),
});
export type Login = z.infer<typeof loginSchema>;

export const MIN_PASSWORD = 8;
const newPassword = z
  .string()
  .min(MIN_PASSWORD, `Use at least ${MIN_PASSWORD} characters`)
  .max(128, "Use 128 characters or fewer");

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80, "Use 80 characters or fewer"),
  email: loginSchema.shape.email,
  password: newPassword,
});
export type SignUp = z.infer<typeof signUpSchema>;

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword,
});
export type PasswordChange = z.infer<typeof passwordChangeSchema>;

export const findOrderSchema = z.object({
  number: z.string().trim().toUpperCase().regex(/^TL-[A-Z0-9]{8}$/, "Enter a number like TL-7K2M9QXA"),
  email: z.email("Enter the email you ordered with"),
});
export type FindOrder = z.infer<typeof findOrderSchema>;

/** Only someone who bought the product can review it, so a review needs their order. */
export const reviewRequestSchema = findOrderSchema.extend({
  rating: z.int("Choose a number of stars").min(1).max(5),
  text: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(500, "Keep it under 500 characters")
    .refine((text) => !/https?:|www\./i.test(text), "Links aren't allowed"),
});
export type ReviewRequest = z.infer<typeof reviewRequestSchema>;

export type Review = { name: string; rating: number; text: string; placedAt: string };
export type Reviews = { count: number; average: number; list: Review[] };
