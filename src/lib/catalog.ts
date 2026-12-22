import { categoryLabel, CATEGORIES } from "@/data/products";
import type { Category, Product } from "@/types";

export const SORTS = [
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
] as const;

export type Sort = (typeof SORTS)[number]["id"];

export type Filters = {
  q: string;
  category: Category | null;
  sizes: string[];
  colors: string[];
  sort: Sort;
};

type Params = { get(name: string): string | null };

const list = (value: string | null) => (value ? value.split(",").filter(Boolean) : []);

/** Reads filters from the URL and drops anything it does not recognise. */
export const readFilters = (params: Params): Filters => ({
  q: (params.get("q") ?? "").trim(),
  category: CATEGORIES.find((c) => c.id === params.get("category"))?.id ?? null,
  sizes: list(params.get("size")),
  colors: list(params.get("color")),
  sort: SORTS.find((s) => s.id === params.get("sort"))?.id ?? "newest",
});

export const writeFilters = ({ q, category, sizes, colors, sort }: Filters) => {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (sizes.length) params.set("size", sizes.join(","));
  if (colors.length) params.set("color", colors.join(","));
  if (sort !== "newest") params.set("sort", sort);
  return params.toString();
};

const searchText = (product: Product) =>
  [
    product.name,
    product.shortDescription,
    categoryLabel(product.category),
    ...product.colors.flatMap((color) => [color.id, color.name]),
  ]
    .join(" ")
    .toLowerCase()
    .replace(/-/g, "");

const words = (query: string) =>
  query
    .toLowerCase()
    .replace(/-/g, "")
    .split(/\s+/)
    .filter(Boolean)
    // "hoodies" should find "Hoodie", and "grey" should find "gray".
    .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word))
    .map((word) => (word === "gray" ? "grey" : word));

export const filterProducts = (products: Product[], filters: Filters) => {
  const query = words(filters.q);

  return products
    .filter((product) => {
      const text = searchText(product);
      return (
        query.every((word) => text.includes(word)) &&
        (!filters.category || product.category === filters.category) &&
        (!filters.sizes.length || filters.sizes.some((size) => product.sizes.includes(size))) &&
        (!filters.colors.length ||
          product.colors.some((color) => filters.colors.includes(color.id)))
      );
    })
    .sort((a, b) => {
      if (filters.sort === "price-asc") return a.price - b.price;
      if (filters.sort === "price-desc") return b.price - a.price;
      return b.addedOn.localeCompare(a.addedOn);
    });
};

/** Sizes and colours worth offering for the products in view. */
export const availableOptions = (products: Product[]) => ({
  sizes: [...new Set(products.flatMap((product) => product.sizes))].sort(
    (a, b) => sizeRank(a) - sizeRank(b),
  ),
  colors: [...new Set(products.flatMap((product) => product.colors.map((c) => c.id)))].sort(),
});

const LETTERS = ["XS", "S", "M", "L", "XL"];
const sizeRank = (size: string) => {
  const index = LETTERS.indexOf(size);
  return index === -1 ? 100 + Number(size) : index;
};
