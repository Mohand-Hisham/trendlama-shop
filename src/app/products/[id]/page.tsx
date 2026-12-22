import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetail from "@/components/ProductDetail";
import ProductGrid from "@/components/ProductGrid";
import { DEPARTMENTS, getProduct, groupLabel, products, relatedTo } from "@/data/products";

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

  // Unisex products belong to no single department, so their links leave it out.
  const [department] = product.departments.length === 1 ? product.departments : [];

  return (
    <div className="wrap py-6 md:py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-mute">
        <Link href="/products" className="inline-block py-2 hover:text-ink">
          All products
        </Link>
        {" / "}
        {department && (
          <>
            <Link
              href={`/products?department=${department}`}
              className="inline-block py-2 hover:text-ink"
            >
              {DEPARTMENTS.find(({ id }) => id === department)!.label}
            </Link>
            {" / "}
          </>
        )}
        <Link
          href={`/products?${department ? `department=${department}&` : ""}category=${product.category}`}
          className="inline-block py-2 hover:text-ink"
        >
          {groupLabel(product.category, product.departments)}
        </Link>
      </nav>
      <Suspense fallback={<h1 className="text-3xl font-medium">{product.name}</h1>}>
        <ProductDetail key={product.id} product={product} />
      </Suspense>
      <section className="pt-20 pb-8">
        <h2 className="mb-6 text-2xl font-medium tracking-tight">You might also like</h2>
        <ProductGrid products={relatedTo(product)} columns={4} />
      </section>
    </div>
  );
}
