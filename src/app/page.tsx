import Image from "next/image";
import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import { readFilters } from "@/lib/catalog";
import { CATEGORIES, DEPARTMENTS } from "@/lib/labels";
import { products } from "@/data/products";
import { shop } from "@/server/shop";

// One product photo for each department and category tile.
const FOR = { women: "Tropical Shift Dress", men: "Two-Tone Gilet", kids: "Dino Time Tee" };
const COVERS = {
  "t-shirts": "Rugby Stripe Tee",
  hoodies: "Bold Hoodie",
  jackets: "Biker Jacket",
  trousers: "Flared Jeans",
  dresses: "Palm Leaf Dress",
  shoes: "Platform Heels",
};
const cover = (name: string) => products.find((product) => product.name === name)!.colors[0].image;

export const revalidate = 60;

export default async function HomePage() {
  const { products: newest, total } = await (await shop()).find(
    readFilters(new URLSearchParams()),
    4,
  );

  return (
    <>
      <section className="overflow-hidden bg-sun">
        <div className="wrap relative grid items-center gap-2 py-10 md:grid-cols-[1.1fr_1fr] md:py-14">
          <div className="relative z-10">
            <h1 className="font-display text-[clamp(4rem,10.5vw,9.25rem)] leading-[0.95] uppercase">
              Show your style
            </h1>
            <p className="mt-5 max-w-sm text-lg">
              Clothes and shoes for women, men and kids that you will still want to wear next year.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn-dark">
                Shop everything
              </Link>
              <Link
                href="/products?category=shoes"
                className="btn bg-white hover:bg-neutral-100"
              >
                Shop shoes
              </Link>
            </div>
          </div>
          <Image
            src="/hero.webp"
            alt="Yellow high-top trainer with a navy sole"
            width={706}
            height={576}
            priority
            sizes="(min-width: 768px) 50vw, 90vw"
            className="mx-auto w-[min(92%,30rem)] md:-ml-[12%] md:w-[112%] md:max-w-none"
          />
        </div>
      </section>

      <ul className="wrap grid gap-x-8 gap-y-2 border-b border-line py-5 text-sm sm:grid-cols-3">
        <li>
          <strong className="font-semibold">Free shipping</strong> on orders over $100
        </li>
        <li className="sm:text-center">
          <strong className="font-semibold">Guest checkout</strong>, no account needed
        </li>
        <li className="sm:text-right">
          <strong className="font-semibold">10% off</strong> with the code TREND10
        </li>
      </ul>

      <section className="wrap pt-12 md:pt-16" aria-label="Shop for">
        <div className="grid gap-2 sm:grid-cols-3">
          {DEPARTMENTS.map(({ id, label }) => (
            <Link
              key={id}
              href={`/products?department=${id}`}
              className="group relative aspect-[5/3] overflow-hidden bg-cloud sm:aspect-[4/5]"
            >
              <Image
                src={cover(FOR[id])}
                alt=""
                fill
                sizes="(min-width: 640px) 33vw, 100vw"
                className="object-contain object-right transition-transform duration-300 group-hover:scale-105 sm:object-top sm:pb-[clamp(3.5rem,8vw,7rem)]"
              />
              <span className="absolute bottom-3 left-4 font-display text-[clamp(3.5rem,8vw,7rem)] leading-none uppercase sm:bottom-4 sm:left-5">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap py-12 md:py-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-medium tracking-tight">New in</h2>
          <Link href="/products" className="font-medium underline underline-offset-4">
            See all {total}
          </Link>
        </div>
        <ProductGrid products={newest} columns={4} />
      </section>

      <section className="wrap pb-16">
        <h2 className="mb-6 text-3xl font-medium tracking-tight">Shop by category</h2>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          {CATEGORIES.map(({ id, label }) => {
            return (
              <Link
                key={id}
                href={`/products?category=${id}`}
                className="group relative aspect-square overflow-hidden bg-cloud"
              >
                <Image
                  src={cover(COVERS[id])}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-3 left-3 rounded-full bg-white px-5 py-2.5 font-medium sm:bottom-5 sm:left-5">
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
