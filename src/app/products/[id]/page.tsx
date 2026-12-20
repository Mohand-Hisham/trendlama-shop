import ProductInteraction from "@/components/ProductInteraction";
import { ProductType } from "@/types";
import Image from "next/image";

// TEMPORARY - Products data
const allProducts: ProductType[] = [
  {
    id: 1,
    name: "Adidas CoreFit T-Shirt",
    shortDescription: "Breathable everyday tee with a relaxed fit.",
    description:
      "A lightweight, breathable tee with a relaxed, true-to-size fit. Soft against the skin, easy to layer and comfortable for daily wear or light workouts.",
    price: 59.9,
    category: "t-shirts",
    sizes: ["xs", "s", "m", "l", "xl"],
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
    name: "Nike Ultraboost Pulse",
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
    name: "Levi's Classic Denim",
    shortDescription: "Classic straight-fit denim jacket.",
    description:
      "A classic denim jacket with a straight fit and sturdy stitching. A timeless layer that goes with almost everything.",
    price: 59.9,
    category: "dresses",
    sizes: ["s", "m", "l"],
    colors: ["blue", "green"],
    images: { blue: "/products/8b.png", green: "/products/8gr.png" },
  },
];

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  // TODO: get the product from db
  const { id } = await params;
  const product = allProducts.find((p) => p.id === parseInt(id));
  return {
    title: product?.name || "Product",
    description: product?.description || "",
  };
};

// required for `output: 'export'` on a dynamic route
export const generateStaticParams = async () => {
  // TODO: fetch all product ids from your data source
  return allProducts.map((product) => ({ id: product.id.toString() }));
};

const ProductPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ color?: string; size?: string }>;
}) => {
  const { size, color } = await searchParams;
  const { id } = await params;

  const product = allProducts.find((p) => p.id === parseInt(id));

  if (!product) {
    return <div className="text-center mt-12">Product not found</div>;
  }

  const selectedSize = size || (product.sizes[0] as string);
  const selectedColor = color || (product.colors[0] as string);
  return (
    <div className="flex flex-col gap-4 lg:flex-row md:gap-12 mt-12">
      {/* IMAGE */}
      <div className="w-full lg:w-5/12 relative aspect-[2/3]">
        <Image
          src={product.images[selectedColor]}
          alt={product.name}
          fill
          className="object-contain rounded-md"
        />
      </div>
      {/* DETAILS */}
      <div className="w-full lg:w-7/12 flex flex-col gap-4">
        <h1 className="text-2xl font-medium">{product.name}</h1>
        <p className="text-gray-500">{product.description}</p>
        <h2 className="text-2xl font-semibold">${product.price.toFixed(2)}</h2>
        <ProductInteraction
          product={product}
          selectedSize={selectedSize}
          selectedColor={selectedColor}
        />
        {/* CARD INFO */}
        <div className="flex items-center gap-2 mt-4">
          <Image
            src="/klarna.png"
            alt="klarna"
            width={50}
            height={25}
            className="rounded-md"
          />
          <Image
            src="/cards.png"
            alt="cards"
            width={50}
            height={25}
            className="rounded-md"
          />
          <Image
            src="/stripe.png"
            alt="stripe"
            width={50}
            height={25}
            className="rounded-md"
          />
        </div>
        <p className="text-gray-500 text-xs">
          By clicking Pay Now, you agree to our{" "}
          <span className="underline hover:text-black">Terms & Conditions</span>{" "}
          and <span className="underline hover:text-black">Privacy Policy</span>
          . You authorize us to charge your selected payment method for the
          total amount shown. All sales are subject to our return and{" "}
          <span className="underline hover:text-black">Refund Policies</span>.
        </p>
      </div>
    </div>
  );
};

export default ProductPage;
