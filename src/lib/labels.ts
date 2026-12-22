import type { Category, Department, Product } from "@/types";

export const DEPARTMENTS: { id: Department; label: string; owner: string }[] = [
  { id: "women", label: "Women", owner: "Women’s" },
  { id: "men", label: "Men", owner: "Men’s" },
  { id: "kids", label: "Kids", owner: "Kids’" },
];

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "t-shirts", label: "T-shirts" },
  { id: "shirts", label: "Shirts and blouses" },
  { id: "hoodies", label: "Hoodies and knitwear" },
  { id: "jackets", label: "Jackets and coats" },
  { id: "trousers", label: "Trousers and skirts" },
  { id: "dresses", label: "Dresses and jumpsuits" },
  { id: "shoes", label: "Shoes" },
  { id: "accessories", label: "Accessories" },
];

/** The dot shown next to each colour filter. */
export const COLORS: Record<string, { label: string; hex: string }> = {
  black: { label: "Black", hex: "#1f1f22" },
  gray: { label: "Grey", hex: "#97999d" },
  white: { label: "White", hex: "#ffffff" },
  beige: { label: "Beige", hex: "#dccdb2" },
  brown: { label: "Brown", hex: "#7a4f33" },
  red: { label: "Red", hex: "#c9252f" },
  orange: { label: "Orange", hex: "#f07f2e" },
  yellow: { label: "Yellow", hex: "#f2c230" },
  green: { label: "Green", hex: "#3c7a57" },
  blue: { label: "Blue", hex: "#2f5fb3" },
  purple: { label: "Purple", hex: "#7c5aa6" },
  pink: { label: "Pink", hex: "#ee8fb0" },
};

export const getColor = (product: Product, colorId?: string | null) =>
  product.colors.find((color) => color.id === colorId) ?? product.colors[0];

export const categoryLabel = (id: Category) =>
  CATEGORIES.find((category) => category.id === id)?.label ?? id;

/** "Women’s dresses", or just "T-shirts" when it is for everyone. */
export const groupLabel = (category: Category | null, departments: Department[]) => {
  const owner =
    departments.length === 1 && DEPARTMENTS.find(({ id }) => id === departments[0]);
  if (!category) return owner ? owner.label : "All products";
  const label = categoryLabel(category);
  return owner ? `${owner.owner} ${label.toLowerCase()}` : label;
};

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
