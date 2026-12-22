import type { Category, Product } from "@/types";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "t-shirts", label: "T-shirts" },
  { id: "hoodies", label: "Hoodies" },
  { id: "jackets", label: "Jackets" },
  { id: "shoes", label: "Shoes" },
];

const image = (file: string) => `/products/${file}.webp`;

/** The one place products are defined. Lists, product pages and the bag all read from here. */
export const products: Product[] = [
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
    sizes: ["S", "M", "L"],
    colors: [
      { id: "blue", name: "Washed Blue", hex: "#5d7fa9", image: image("8b") },
      { id: "green", name: "Washed Teal", hex: "#5f7f7d", image: image("8gr") },
    ],
  },
];

export const getProduct = (id: number | string) =>
  products.find((product) => product.id === Number(id));

export const getColor = (product: Product, colorId?: string | null) =>
  product.colors.find((color) => color.id === colorId) ?? product.colors[0];

export const categoryLabel = (id: Category) =>
  CATEGORIES.find((category) => category.id === id)?.label ?? id;
