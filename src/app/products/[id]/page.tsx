import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import ProductDetail from "@/components/ProductDetail";
import ProductGrid from "@/components/ProductGrid";
import Reviews from "@/components/Reviews";
import { DEPARTMENTS, groupLabel } from "@/lib/labels";
import { shop } from "@/server/shop";

type Props = { params: Promise<{ id: string }> };

// Made ahead of time, then again at most once a minute, or right after an order or a review.
export const revalidate = 60;
export const generateStaticParams = async () =>
  (await (await shop()).allIds()).map((id) => ({ id: String(id) }));

const getProduct = cache(async (id: string) => {
  if (!/^\d{1,9}$/.test(id)) return;
  const [product] = await (await shop()).byIds([Number(id)]);
  return product;
});

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const product = await getProduct((await params).id);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    openGraph: { title: product.name, images: [product.colors[0].image] },
  };
};

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).id);
  if (!product) notFound();

  const open = await shop();
  const [related, reviews] = await Promise.all([open.related(product), open.reviews(product.id)]);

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
        <ProductDetail key={product.id} product={product} reviews={reviews} />
      </Suspense>
      <Reviews key={product.id} product={product.id} reviews={reviews} />
      <section className="pt-20 pb-8">
        <h2 className="mb-6 text-2xl font-medium tracking-tight">You might also like</h2>
        <ProductGrid products={related} columns={4} />
      </section>
    </div>
  );
}
