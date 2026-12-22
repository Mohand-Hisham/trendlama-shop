import { Heart, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import AccountLink from "./AccountLink";
import CategoryLinks from "./CategoryLinks";
import CountBadge from "./CountBadge";
import SearchBar from "./SearchBar";

const Navbar = () => (
  <header className="sticky top-0 z-30 border-b border-line bg-white">
    <div className="wrap flex h-16 items-center gap-2 lg:gap-8">
      <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="TrendLama home">
        <Image src="/logo.png" alt="" width={36} height={36} className="size-9 object-contain" />
        <span className="hidden text-xl font-semibold tracking-tight min-[400px]:block">
          TrendLama
        </span>
      </Link>
      <nav aria-label="Departments" className="mx-auto hidden lg:block">
        <Suspense>
          <CategoryLinks />
        </Suspense>
      </nav>
      <div className="ml-auto flex min-w-0 items-center lg:ml-0">
        <Suspense>
          <SearchBar />
        </Suspense>
        <AccountLink />
        <Link href="/saved" className="icon-btn shrink-0" aria-label="Saved items">
          <Heart className="size-5" aria-hidden />
          <CountBadge of="saved" />
        </Link>
        <Link href="/cart" className="icon-btn shrink-0" aria-label="Your bag">
          <ShoppingBag className="size-5" aria-hidden />
          <CountBadge of="bag" />
        </Link>
      </div>
    </div>
    <nav aria-label="Departments" className="wrap overflow-x-auto pb-2 lg:hidden">
      <Suspense>
        <CategoryLinks />
      </Suspense>
    </nav>
  </header>
);

export default Navbar;
