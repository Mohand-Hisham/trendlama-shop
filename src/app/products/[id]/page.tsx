import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetail from "@/components/ProductDetail";
import ProductGrid from "@/components/ProductGrid";
import { categoryLabel, getProduct, products } from "@/data/products";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ id }) => ({ id: String(id) }));

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const product = getProduct((await params).id);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    openGraph: { title: product.name, images: [product.colors[0].image] },
  };
};

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).id);
  if (!product) notFound();

  const related = products
    .filter((other) => other.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);

  return (
    <div className="wrap py-6 md:py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-mute">
        <Link href="/products" className="inline-block py-2 hover:text-ink">
          All products
        </Link>
        {" / "}
        <Link
          href={`/products?category=${product.category}`}
          className="inline-block py-2 hover:text-ink"
        >
          {categoryLabel(product.category)}
        </Link>
      </nav>
      <Suspense fallback={<h1 className="text-3xl font-medium">{product.name}</h1>}>
        <ProductDetail key={product.id} product={product} />
      </Suspense>
      <section className="pt-20 pb-8">
        <h2 className="mb-6 text-2xl font-medium tracking-tight">You might also like</h2>
        <ProductGrid products={related} columns={4} />
      </section>
    </div>
  );
}
