import Link from "next/link";
import { CATEGORIES, DEPARTMENTS } from "@/lib/labels";

const Footer = () => (
  <footer className="mt-auto border-t border-line text-sm">
    <div className="wrap grid gap-10 py-12 grid-cols-2 sm:grid-cols-[2fr_1fr_1fr_1fr]">
      <div className="max-w-sm max-sm:col-span-2">
        <p className="text-lg font-semibold tracking-tight">TrendLama</p>
        <p className="mt-2 text-mute">
          A demo clothing store. Products and prices are samples, no payment is taken and nothing is
          shipped.
        </p>
      </div>
      <nav aria-label="Shop">
        <p className="font-medium">Shop</p>
        <ul className="mt-2 text-mute">
          {DEPARTMENTS.map(({ id, label }) => (
            <li key={id}>
              <Link href={`/products?department=${id}`} className="inline-block py-1.5 hover:text-ink">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Categories">
        <p className="font-medium">Categories</p>
        <ul className="mt-2 text-mute">
          {CATEGORIES.map(({ id, label }) => (
            <li key={id}>
              <Link href={`/products?category=${id}`} className="inline-block py-1.5 hover:text-ink">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="You">
        <p className="font-medium">You</p>
        <ul className="mt-2 text-mute">
          <li>
            <Link href="/account" className="inline-block py-1.5 hover:text-ink">
              Your account
            </Link>
          </li>
          <li>
            <Link href="/cart" className="inline-block py-1.5 hover:text-ink">
              Bag
            </Link>
          </li>
          <li>
            <Link href="/saved" className="inline-block py-1.5 hover:text-ink">
              Saved items
            </Link>
          </li>
          <li>
            <Link href="/order" className="inline-block py-1.5 hover:text-ink">
              Find your order
            </Link>
          </li>
        </ul>
      </nav>
    </div>
    <p className="wrap border-t border-line py-5 text-mute">
      Designed and built by{" "}
      <a
        href="https://portfolio-puce-tau-26.vercel.app"
        className="text-ink underline underline-offset-4"
      >
        Mohanad Hisham
      </a>
    </p>
  </footer>
);

export default Footer;
