import { z } from "zod";

export type Department = "women" | "men" | "kids";

export type Category = "t-shirts" | "hoodies" | "jackets" | "trousers" | "dresses" | "shoes";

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
};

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
