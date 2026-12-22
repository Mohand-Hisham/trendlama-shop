"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";

const SearchBar = () => {
  const router = useRouter();
  const query = useSearchParams().get("q") ?? "";

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q")).trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <form
      role="search"
      onSubmit={search}
      className="flex h-11 min-w-0 items-center rounded-full bg-neutral-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-ink"
    >
      <input
        // Re-mounts when the URL changes, so the box always shows the current search.
        key={query}
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Search"
        aria-label="Search products"
        className="w-full min-w-0 bg-transparent pl-4 text-base outline-none sm:w-40 lg:w-48"
      />
      <button aria-label="Search" className="grid size-11 shrink-0 place-items-center rounded-full">
        <Search className="size-5" aria-hidden />
      </button>
    </form>
  );
};

export default SearchBar;
