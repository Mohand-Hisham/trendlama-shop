import { ProductsType } from "@/types";
import Categories from "./Categories";
import ProductCard from "./ProductCard";
import Link from "next/link";
import Filter from "./Filter";

// TEMPORARY
const products: ProductsType = [
  {
    id: 1,
    name: "Adidas CoreFit T-Shirt",
    shortDescription: "Breathable everyday tee with a relaxed fit.",
    description:
      "A lightweight, breathable tee with a relaxed, true-to-size fit. Soft against the skin, easy to layer and comfortable for daily wear or light workouts.",
    price: 39.9,
    category: "t-shirts",
    sizes: ["s", "m", "l", "xl", "xxl"],
    colors: ["gray", "purple", "green"],
    images: {
      gray: "/products/1g.png",
      purple: "/products/1p.png",
      green: "/products/1gr.png",
    },
  },
  {
    id: 2,
    name: "Puma Ultra Warm Zip",
    shortDescription: "Warm zip-up jacket for cool days.",
    description:
      "A warm zip-up jacket with a soft fleece lining and a full-length zipper. Easy to layer over a tee and comfortable for everyday wear in cooler weather.",
    price: 59.9,
    category: "jackets",
    sizes: ["s", "m", "l", "xl"],
    colors: ["gray", "green"],
    images: { gray: "/products/2g.png", green: "/products/2gr.png" },
  },
  {
    id: 3,
    name: "Nike Air Essentials Pullover",
    shortDescription: "Soft pullover for everyday comfort.",
    description:
      "A soft pullover with a brushed interior and ribbed cuffs. Keeps you warm without bulk, whether you are commuting, training or relaxing.",
    price: 69.9,
    category: "jackets",
    sizes: ["s", "m", "l"],
    colors: ["green", "blue", "black"],
    images: {
      green: "/products/3gr.png",
      blue: "/products/3b.png",
      black: "/products/3bl.png",
    },
  },
  {
    id: 4,
    name: "Nike Dri Flex T-Shirt",
    shortDescription: "Quick-dry training tee.",
    description:
      "A quick-dry training tee that moves with you. The lightweight fabric wicks sweat and keeps you comfortable through workouts and warm days.",
    price: 29.9,
    category: "t-shirts",
    sizes: ["s", "m", "l"],
    colors: ["white", "pink"],
    images: { white: "/products/4w.png", pink: "/products/4p.png" },
  },
  {
    id: 5,
    name: "Under Armour StormFleece",
    shortDescription: "Water-resistant fleece for rainy days.",
    description:
      "A fleece jacket with a water-resistant finish for wet, windy days. The soft lining adds warmth while the fitted cuffs keep the cold out.",
    price: 49.9,
    category: "jackets",
    sizes: ["s", "m", "l"],
    colors: ["red", "orange", "black"],
    images: {
      red: "/products/5r.png",
      orange: "/products/5o.png",
      black: "/products/5bl.png",
    },
  },
  {
    id: 6,
    name: "Nike Air Max 270",
    shortDescription: "Cushioned sneakers for all-day wear.",
    description:
      "Cushioned sneakers with a visible air unit in the heel for a comfortable step. A versatile everyday shoe that pairs with casual outfits.",
    price: 59.9,
    category: "shoes",
    sizes: ["40", "42", "43", "44"],
    colors: ["gray", "white"],
    images: { gray: "/products/6g.png", white: "/products/6w.png" },
  },
  {
    id: 7,
    name: "Nike Ultraboost Pulse ",
    shortDescription: "Responsive running shoes.",
    description:
      "Responsive running shoes with a cushioned midsole and a breathable knit upper. Built for daily runs and long walks.",
    price: 69.9,
    category: "shoes",
    sizes: ["40", "42", "43"],
    colors: ["gray", "pink"],
    images: { gray: "/products/7g.png", pink: "/products/7p.png" },
  },
  {
    id: 8,
    name: "Levi’s Classic Denim",
    shortDescription: "Classic straight-fit denim jacket.",
    description:
      "A classic denim jacket with a straight fit and sturdy stitching. A timeless layer that goes with almost everything.",
    price: 59.9,
    category: "jackets",
    sizes: ["s", "m", "l"],
    colors: ["blue", "green"],
    images: { blue: "/products/8b.png", green: "/products/8gr.png" },
  },
];

const ProductList = ({
  category,
  params,
}: {
  category: string;
  params: "homepage" | "products";
}) => {
  const filteredProducts =
    !category || category === "all"
      ? products
      : products.filter((product) => product.category === category);

  return (
    <div className="w-full">
      <Categories />
      {params === "products" && <Filter />}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-12">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <Link
        href={category ? `/products/?category=${category}` : "/products"}
        className="flex justify-end mt-4 underline text-sm text-gray-500"
      >
        View all products
      </Link>
    </div>
  );
};

export default ProductList;
