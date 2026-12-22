import type { Category, Department, Product } from "@/types";
import { ONE_SIZE, sortSizes } from "@/lib/catalog";
import { range } from "./range";

const image = (file: string) => `/products/${file}.webp`;

type Item = Omit<Product, "stock">;

const originals: Item[] = [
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
    category: "shirts",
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
const MONTHS = ["0-3M", "3-6M", "6-12M", "12-18M"];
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
  shirts: [
    "Wear it buttoned up, or open over a tee.",
    "Looks good tucked in and just as good loose.",
    "Easy to iron, and forgiving if you do not.",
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
  accessories: [
    "The small thing that finishes the outfit.",
    "Also a present that is hard to get wrong.",
    "Made for every day, not only for best.",
  ],
};

const ABOUT_KIDS: Record<Category, string[]> = {
  "t-shirts": ["Soft on the skin and easy to wash.", "Made for climbing, painting and naps.", "Sure to be picked first."],
  shirts: ["Smart enough for a party, soft enough to keep on.", "Easy buttons and room to move.", "Looks good with jeans and with shorts."],
  hoodies: ["Warm without getting in the way of play.", "Easy to pull on in a hurry.", "Ready for the park and for the sofa."],
  jackets: ["Room underneath for a jumper.", "Made for puddles, wind and running about.", "Easy to close with small hands."],
  trousers: ["Stretchy enough to run, jump and sit on the floor.", "They stand up to a busy playground.", "Soft at the waist and easy to pull up."],
  dresses: ["Good for parties and for the playground.", "Easy to move and spin in.", "Wear it with tights when it gets cold."],
  shoes: ["Easy to put on without help.", "Light, with a sole that grips.", "Made for running everywhere."],
  accessories: ["Small size, big help.", "Ready for school and for the weekend.", "Made to be carried everywhere."],
};

const CARE: Record<Category, string[]> = {
  "t-shirts": ["Fits true to size", "Machine wash cold", "Do not tumble dry"],
  shirts: ["Fits true to size", "Machine wash cold", "Iron while slightly damp"],
  hoodies: ["Fits true to size, with room for a tee", "Machine wash cold, inside out", "Do not bleach"],
  jackets: ["Fits true to size, with room for a layer", "Close zips and buttons before washing", "Hang to dry"],
  trousers: ["Fits true to size", "Machine wash cold, inside out", "Iron on low"],
  dresses: ["Fits true to size", "Gentle wash cold", "Hang to dry"],
  accessories: ["One size", "Spot clean only", "Keep dry when you store it"],
  shoes: ["Fits true to size", "Wipe clean with a damp cloth", "Air dry, away from heat"],
};

/** Every size that the departments it is for have, once. */
const sizesFor = (category: Category, departments: Department[]) => {
  if (category === "accessories") return [ONE_SIZE];
  const table = category === "shoes" ? SHOES : CLOTHES;
  return sortSizes(departments.flatMap((department) => table[department]));
};

/**
 * The range the shop starts with. `npm run db:seed` writes it to MongoDB, and the shop
 * reads this copy itself when no database is connected.
 */
export const products: Item[] = [
  ...originals,
  ...range.map(({ for: departments, note, colors, sizes, ...item }): Item => ({
    ...item,
    departments,
    shortDescription: note,
    description: `${note} ${(departments[0] === "kids" ? ABOUT_KIDS : ABOUT)[item.category][item.id % 3]}`,
    details: CARE[item.category],
    sizes: sizes === "baby" ? MONTHS : sizesFor(item.category, departments),
    colors: colors.map(([id, name, hex]) => ({ id, name, hex, image: `/range/${item.id}-${id}.webp` })),
  })),
];
