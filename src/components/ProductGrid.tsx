import type { Product } from "@/types";
import ProductCard from "./ProductCard";

type Props = {
  products: Product[];
  columns?: 3 | 4;
  /** Colours the shopper filtered by. Cards open on the first one they have. */
  showColors?: string[];
};

const ProductGrid = ({ products, columns = 3, showColors = [] }: Props) => (
  <ul
    className={`grid grid-cols-2 gap-x-2 gap-y-10 ${
      columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
    }`}
  >
    {products.map((product) => (
      <li key={product.id}>
        <ProductCard product={product} showColors={showColors} />
      </li>
    ))}
  </ul>
);

export default ProductGrid;
