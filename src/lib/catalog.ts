import { categoryLabel, CATEGORIES, COLORS, DEPARTMENTS } from "@/data/products";
import type { Category, Department, Product } from "@/types";

export const SORTS = [
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
] as const;

export type Sort = (typeof SORTS)[number]["id"];

export type Filters = {
  q: string;
  department: Department | null;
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
  department: DEPARTMENTS.find((d) => d.id === params.get("department"))?.id ?? null,
  category: CATEGORIES.find((c) => c.id === params.get("category"))?.id ?? null,
  sizes: list(params.get("size")),
  colors: list(params.get("color")),
  sort: SORTS.find((s) => s.id === params.get("sort"))?.id ?? "newest",
});

export const writeFilters = ({ q, department, category, sizes, colors, sort }: Filters) => {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (department) params.set("department", department);
  if (category) params.set("category", category);
  if (sizes.length) params.set("size", sizes.join(","));
  if (colors.length) params.set("color", colors.join(","));
  if (sort !== "newest") params.set("sort", sort);
  return params.toString();
};

/** How many products the list shows at first, and adds each time. */
export const PAGE = 24;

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

// Words for who something is for. "men" is also inside "women", so these can't be a text match.
const PEOPLE: Record<string, Department> = {
  men: "men",
  man: "men",
  women: "women",
  woman: "women",
  ladies: "women",
  kid: "kids",
  children: "kids",
  boy: "kids",
  girl: "kids",
};
const SAME: Record<string, string> = { gray: "grey", sneaker: "trainer", pant: "trouser" };

const words = (query: string) =>
  query
    .toLowerCase()
    .replace(/[-'’]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    // "hoodies" should find "Hoodie", and "grey" should find "gray".
    .map((word) => (word.length > 3 && !PEOPLE[word] ? word.replace(/s$/, "") : word))
    .map((word) => SAME[word] ?? word);

export const filterProducts = (products: Product[], filters: Filters) => {
  const query = words(filters.q);

  return products
    .filter((product) => {
      const text = searchText(product);
      return (
        query.every((word) =>
          PEOPLE[word] ? product.departments.includes(PEOPLE[word]) : text.includes(word),
        ) &&
        (!filters.department || product.departments.includes(filters.department)) &&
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

/** Categories, sizes and colours worth offering for the products in view. */
export const availableOptions = (products: Product[]) => ({
  categories: CATEGORIES.filter(({ id }) => products.some(({ category }) => category === id)),
  sizes: sizesOf(products.filter(({ category }) => category !== "shoes")),
  shoeSizes: sizesOf(products.filter(({ category }) => category === "shoes")),
  colors: Object.keys(COLORS).filter((id) =>
    products.some((product) => product.colors.some((color) => color.id === id)),
  ),
});

const LETTERS = ["XS", "S", "M", "L", "XL", "XXL"];
// Letters first, then ages such as "2-3Y", then shoe sizes.
const sizeRank = (size: string) => {
  const index = LETTERS.indexOf(size);
  return index === -1 ? 100 + parseInt(size, 10) : index;
};
const sizesOf = (products: Product[]) =>
  [...new Set(products.flatMap((product) => product.sizes))].sort(
    (a, b) => sizeRank(a) - sizeRank(b),
  );
