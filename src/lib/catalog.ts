import { CATEGORIES, COLORS, DEPARTMENTS } from "@/lib/labels";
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

/** Everything the search looks at. MongoDB keeps a copy of it on each product. */
export const searchText = (product: Omit<Product, "stock">) =>
  [
    product.name,
    product.shortDescription,
    // The id, not the label: "skirt" should not find every pair of trousers.
    product.category,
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

/** Splits a search into words to look for and people to shop for. */
export const readQuery = (query: string) => {
  const words = query
    .toLowerCase()
    .replace(/[-'’]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    // "hoodies" should find "Hoodie", and "grey" should find "gray".
    .map((word) => (word.length > 3 && !PEOPLE[word] ? word.replace(/s$/, "") : word))
    .map((word) => SAME[word] ?? word);
  return {
    words: words.filter((word) => !PEOPLE[word]),
    people: words.filter((word) => PEOPLE[word]).map((word) => PEOPLE[word]),
  };
};

export const filterProducts = (products: Product[], filters: Filters) => {
  const { words, people } = readQuery(filters.q);

  return products
    .filter((product) => {
      const text = searchText(product);
      return (
        words.every((word) => text.includes(word)) &&
        people.every((id) => product.departments.includes(id)) &&
        (!filters.department || product.departments.includes(filters.department)) &&
        (!filters.category || product.category === filters.category) &&
        (!filters.sizes.length || filters.sizes.some((size) => product.sizes.includes(size))) &&
        (!filters.colors.length ||
          product.colors.some((color) => filters.colors.includes(color.id)))
      );
    })
    .sort((a, b) => {
      if (filters.sort === "price-asc") return a.price - b.price || a.id - b.id;
      if (filters.sort === "price-desc") return b.price - a.price || a.id - b.id;
      return b.addedOn.localeCompare(a.addedOn) || a.id - b.id;
    });
};

/** Filters worth offering: only what the products in view really have. */
export type Options = {
  /** The categories each department has. */
  categories: Record<Department, Category[]>;
  sizes: string[];
  shoeSizes: string[];
  colors: string[];
};

export type Found = { products: Product[]; total: number; options: Options };

export const ONE_SIZE = "One size";

const LETTERS = ["XS", "S", "M", "L", "XL", "XXL"];
// Letters first, then months ("3-6M"), years ("2-3Y") and shoe sizes, and "One size" at the end.
const sizeRank = (size: string) => {
  const index = LETTERS.indexOf(size);
  if (index !== -1) return index;
  if (size === ONE_SIZE) return 200;
  return (/\dM$/.test(size) ? 50 : 100) + parseInt(size, 10);
};
export const sortSizes = (sizes: string[]) =>
  [...new Set(sizes)].sort((a, b) => sizeRank(a) - sizeRank(b));
/** In the order the filters show them. */
export const sortColors = (ids: string[]) => Object.keys(COLORS).filter((id) => ids.includes(id));
export const sortCategories = (ids: Category[]) =>
  CATEGORIES.map(({ id }) => id).filter((id) => ids.includes(id));

export const optionsFor = (products: Product[], { department, category }: Filters): Options => {
  const inView = products.filter(
    (product) =>
      (!department || product.departments.includes(department)) &&
      (!category || product.category === category),
  );
  const sizes = (shoes: boolean) =>
    sortSizes(
      inView.filter((product) => (product.category === "shoes") === shoes).flatMap((p) => p.sizes),
    );
  return {
    categories: Object.fromEntries(
      DEPARTMENTS.map(({ id }) => [
        id,
        sortCategories(
          products.filter((p) => p.departments.includes(id)).map(({ category }) => category),
        ),
      ]),
    ) as Options["categories"],
    sizes: sizes(false),
    shoeSizes: sizes(true),
    colors: sortColors(inView.flatMap((product) => product.colors.map(({ id }) => id))),
  };
};

/** What is left of one colour and size. */
export const leftOf = (product: Product, color: string, size: string) =>
  product.stock.find((item) => item.color === color && item.size === size)?.left ?? 0;
