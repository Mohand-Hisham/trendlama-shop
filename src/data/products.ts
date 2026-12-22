import type { Category, Department, Product } from "@/types";
import { range } from "./range";

export const DEPARTMENTS: { id: Department; label: string; owner: string }[] = [
  { id: "women", label: "Women", owner: "Women’s" },
  { id: "men", label: "Men", owner: "Men’s" },
  { id: "kids", label: "Kids", owner: "Kids’" },
];

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "t-shirts", label: "T-shirts" },
  { id: "hoodies", label: "Hoodies and sweats" },
  { id: "jackets", label: "Jackets and coats" },
  { id: "trousers", label: "Trousers and jeans" },
  { id: "dresses", label: "Dresses" },
  { id: "shoes", label: "Shoes" },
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

const image = (file: string) => `/products/${file}.webp`;

const originals: Product[] = [
  {
    id: 1,
    name: "CoreFit Boxy Tee",
    shortDescription: "Breathable everyday tee with a relaxed fit.",
    description:
      "A lightweight tee with a boxy, dropped-shoulder cut. Soft against the skin, easy to layer and comfortable enough to wear all day.",
    details: ["Boxy fit, dropped shoulders", "Ribbed crew neck", "Machine wash cold"],
    price: 39.9,
    addedOn: "2026-05-04",
    category: "t-shirts",
    departments: ["women", "men"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { id: "gray", name: "Washed Grey", hex: "#6b6a70", image: image("1g") },
      { id: "purple", name: "Dusk Purple", hex: "#5a5382", image: image("1p") },
      { id: "green", name: "Sage", hex: "#66735f", image: image("1gr") },
    ],
  },
  {
    id: 2,
    name: "Plaid Flannel Hoodie",
    shortDescription: "Brushed plaid hoodie for cool days.",
    description:
      "A soft plaid pullover with a front pocket and a drawcord hood. Wear it on its own or under a jacket when the weather turns.",
    details: ["Regular fit", "Kangaroo pocket and drawcord hood", "Machine wash cold"],
    price: 59.9,
    addedOn: "2026-03-18",
    category: "hoodies",
    departments: ["women", "men"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { id: "gray", name: "Stone Plaid", hex: "#8d8d88", image: image("2g") },
      { id: "green", name: "Moss Plaid", hex: "#7d9370", image: image("2gr") },
    ],
  },
  {
    id: 3,
    name: "Colour Block Hoodie",
    shortDescription: "Three-tone pullover with a chest print.",
    description:
      "A colour-blocked pullover with a brushed interior and ribbed cuffs. Warm without bulk, whether you are commuting, training or relaxing.",
    details: ["Relaxed fit", "Brushed inside, ribbed cuffs", "Wash inside out"],
    price: 69.9,
    addedOn: "2026-06-22",
    category: "hoodies",
    departments: ["women", "men"],
    sizes: ["S", "M", "L"],
    colors: [
      { id: "green", name: "Pine", hex: "#1f5a45", image: image("3gr") },
      { id: "blue", name: "Navy", hex: "#3d4f6b", image: image("3b") },
      { id: "black", name: "Black", hex: "#2b2b2e", image: image("3bl") },
    ],
  },
  {
    id: 4,
    name: "Longline Summer Tee",
    shortDescription: "Light, loose tee for warm days.",
    description:
      "A longer, looser tee in a light fabric that moves with you. Made for warm days, with room to breathe.",
    details: ["Oversized, longer length", "Lightweight fabric", "Machine wash cold"],
    price: 29.9,
    addedOn: "2026-06-01",
    category: "t-shirts",
    departments: ["women", "men"],
    sizes: ["S", "M", "L"],
    colors: [
      { id: "white", name: "Cream", hex: "#e5dcc3", image: image("4w") },
      { id: "pink", name: "Coral", hex: "#f6a183", image: image("4p") },
    ],
  },
  {
    id: 5,
    name: "Heavyweight Hoodie",
    shortDescription: "Thick, plain hoodie in strong colours.",
    description:
      "A plain hoodie in a thick fabric that keeps its shape. Double-layer hood, deep front pocket and fitted cuffs that keep the cold out.",
    details: ["Regular fit", "Double-layer hood", "Wash with similar colours"],
    price: 49.9,
    addedOn: "2026-02-10",
    category: "hoodies",
    departments: ["women", "men"],
    sizes: ["S", "M", "L"],
    colors: [
      { id: "red", name: "Signal Red", hex: "#e8262b", image: image("5r") },
      { id: "orange", name: "Orange", hex: "#f37316", image: image("5o") },
      { id: "black", name: "Charcoal", hex: "#45484d", image: image("5bl") },
    ],
  },
  {
    id: 6,
    name: "Nike Air Force 1 Low",
    shortDescription: "The court classic in mixed panels.",
    description:
      "The low-top court shoe with a cushioned sole and mixed-material panels. An everyday pair that goes with almost anything.",
    details: ["Fits true to size", "Cushioned rubber sole", "Wipe clean"],
    price: 59.9,
    addedOn: "2026-04-15",
    category: "shoes",
    departments: ["men"],
    sizes: ["40", "42", "43", "44"],
    colors: [
      { id: "gray", name: "Grey and Sky", hex: "#8f8d86", image: image("6g") },
      { id: "green", name: "Pine and Ice", hex: "#12504a", image: image("6w") },
    ],
  },
  {
    id: 7,
    name: "Nike Tanjun",
    shortDescription: "Light mesh trainers for every day.",
    description:
      "Light trainers with a breathable mesh upper and a soft foam sole. Comfortable for long walks and short runs.",
    details: ["Fits true to size", "Breathable mesh upper", "Hand wash"],
    price: 69.9,
    addedOn: "2026-05-20",
    category: "shoes",
    departments: ["women", "men"],
    sizes: ["40", "42", "43"],
    colors: [
      { id: "gray", name: "Cloud Grey", hex: "#bdbdb9", image: image("7g") },
      { id: "pink", name: "Rose", hex: "#e59a97", image: image("7p") },
    ],
  },
  {
    id: 8,
    name: "Denim Overshirt",
    shortDescription: "Washed denim layer with a chest pocket.",
    description:
      "A washed denim overshirt with a straight fit and sturdy stitching. Button it up, or wear it open over a tee.",
    details: ["Straight fit", "Button front, chest pocket", "Wash dark colours separately"],
    price: 59.9,
    addedOn: "2026-01-25",
    category: "jackets",
    departments: ["women", "men"],
    sizes: ["S", "M", "L"],
    colors: [
      { id: "blue", name: "Washed Blue", hex: "#5d7fa9", image: image("8b") },
      { id: "green", name: "Washed Teal", hex: "#5f7f7d", image: image("8gr") },
    ],
  },
];

const CLOTHES: Record<Department, string[]> = {
  women: ["XS", "S", "M", "L", "XL"],
  men: ["S", "M", "L", "XL", "XXL"],
  kids: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
};
const SHOES: Record<Department, string[]> = {
  women: ["36", "37", "38", "39", "40", "41"],
  men: ["40", "41", "42", "43", "44", "45"],
  kids: ["24", "26", "28", "30", "32", "34"],
};

const ABOUT: Record<Category, string[]> = {
  "t-shirts": [
    "Easy to layer and easy to wash.",
    "Wear it on its own, or under a jacket when it gets cooler.",
    "Soft from the first wear.",
  ],
  hoodies: [
    "Warm enough for the evening and light enough for the bus home.",
    "Easy to throw on over a tee.",
    "The kind of layer that ends up on the back of every chair.",
  ],
  jackets: [
    "Room underneath for a hoodie.",
    "Made for wind, short showers and long walks.",
    "One layer that finishes the outfit.",
  ],
  trousers: [
    "Comfortable from breakfast to late.",
    "They hold their shape after a day of sitting.",
    "Goes with trainers and with smarter shoes.",
  ],
  dresses: [
    "One piece and you are dressed.",
    "Add trainers for the day or heels for the evening.",
    "Light enough to dance in.",
  ],
  shoes: [
    "Comfortable from the first day.",
    "Goes with more than you would expect.",
    "Made to be worn often.",
  ],
};

const ABOUT_KIDS: Record<Category, string[]> = {
  "t-shirts": ["Soft on the skin and easy to wash.", "Made for climbing, painting and naps.", "Sure to be picked first."],
  hoodies: ["Warm without getting in the way of play.", "Easy to pull on in a hurry.", "Ready for the park and for the sofa."],
  jackets: ["Room underneath for a jumper.", "Made for puddles, wind and running about.", "Easy to close with small hands."],
  trousers: ["Stretchy enough to run, jump and sit on the floor.", "They stand up to a busy playground.", "Soft at the waist and easy to pull up."],
  dresses: ["Good for parties and for the playground.", "Easy to move and spin in.", "Wear it with tights when it gets cold."],
  shoes: ["Easy to put on without help.", "Light, with a sole that grips.", "Made for running everywhere."],
};

const CARE: Record<Category, string[]> = {
  "t-shirts": ["Fits true to size", "Machine wash cold", "Do not tumble dry"],
  hoodies: ["Fits true to size, with room for a tee", "Machine wash cold, inside out", "Do not bleach"],
  jackets: ["Fits true to size, with room for a layer", "Close zips and buttons before washing", "Hang to dry"],
  trousers: ["Fits true to size", "Machine wash cold, inside out", "Iron on low"],
  dresses: ["Fits true to size", "Gentle wash cold", "Hang to dry"],
  shoes: ["Fits true to size", "Wipe clean with a damp cloth", "Air dry, away from heat"],
};

/** The one place products are defined. Lists, product pages and the bag all read from here. */
export const products: Product[] = [
  ...originals,
  ...range.map(({ for: department, note, colors, ...item }): Product => ({
    ...item,
    departments: [department],
    shortDescription: note,
    description: `${note} ${(department === "kids" ? ABOUT_KIDS : ABOUT)[item.category][item.id % 3]}`,
    details: CARE[item.category],
    sizes: (item.category === "shoes" ? SHOES : CLOTHES)[department],
    colors: colors.map(([id, name, hex]) => ({ id, name, hex, image: image(`${item.id}-${id}`) })),
  })),
];

export const getProduct = (id: number | string) =>
  products.find((product) => product.id === Number(id));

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

/** Close matches first: same kind of product for the same people, then anything else for them. */
export const relatedTo = (product: Product, count = 4) => {
  const score = (other: Product) =>
    2 * Number(other.departments.some((id) => product.departments.includes(id))) +
    Number(other.category === product.category);
  return products
    .filter(({ id }) => id !== product.id)
    .sort(
      (a, b) =>
        score(b) - score(a) || Math.abs(a.id - product.id) - Math.abs(b.id - product.id),
    )
    .slice(0, count);
};
