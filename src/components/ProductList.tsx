"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { categoryLabel, CATEGORIES, products } from "@/data/products";
import {
  availableOptions,
  filterProducts,
  type Filters,
  readFilters,
  type Sort,
  SORTS,
  writeFilters,
} from "@/lib/catalog";
import ProductGrid from "./ProductGrid";

const toggled = (values: string[], value: string) =>
  values.includes(value) ? values.filter((v) => v !== value) : [...values, value];

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

const ProductList = () => {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  const filters = useMemo(() => readFilters(params), [params]);
  const found = useMemo(() => filterProducts(products, filters), [filters]);
  const options = availableOptions(
    products.filter((p) => !filters.category || p.category === filters.category),
  );

  const change = (patch: Partial<Filters>) => {
    const query = writeFilters({ ...filters, ...patch });
    router.push(query ? `/products?${query}` : "/products", { scroll: false });
  };

  const applied = [
    filters.q && { label: `“${filters.q}”`, clear: { q: "" } },
    filters.category && {
      label: categoryLabel(filters.category),
      clear: { category: null, sizes: [] },
    },
    ...filters.sizes.map((size) => ({
      label: `Size ${size}`,
      clear: { sizes: toggled(filters.sizes, size) },
    })),
    ...filters.colors.map((color) => ({
      label: capital(color === "gray" ? "grey" : color),
      clear: { colors: toggled(filters.colors, color) },
    })),
  ].filter((item) => !!item);

  const clearAll = () => change({ q: "", category: null, sizes: [], colors: [] });

  const title = filters.q
    ? `Results for “${filters.q}”`
    : filters.category
      ? categoryLabel(filters.category)
      : "All products";

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
          <p className="mt-1 text-mute" aria-live="polite">
            {found.length} {found.length === 1 ? "product" : "products"}
          </p>
        </div>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="filters"
            className="chip min-h-11 lg:hidden"
          >
            <SlidersHorizontal className="size-4" aria-hidden /> Filters
          </button>
          <label className="relative flex items-center gap-2 text-sm">
            <span className="whitespace-nowrap text-mute max-sm:sr-only">Sort by</span>
            <select
              value={filters.sort}
              onChange={(event) => change({ sort: event.target.value as Sort })}
              className="min-h-11 min-w-0 appearance-none rounded-full border border-hairline bg-white pr-10 pl-4 text-base font-medium sm:text-sm"
            >
              {SORTS.map((sort) => (
                <option key={sort.id} value={sort.id}>
                  {sort.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 size-4" aria-hidden />
          </label>
        </div>
      </div>

      {applied.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Applied filters" role="group">
          {applied.map(({ label, clear }) => (
            <button
              key={label}
              onClick={() => change(clear)}
              aria-label={`Remove ${label}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-neutral-100 pr-3 pl-4 text-sm font-medium hover:bg-neutral-200"
            >
              {label} <X className="size-4" aria-hidden />
            </button>
          ))}
          <button onClick={clearAll} className="min-h-10 px-2 text-sm font-medium underline underline-offset-4">
            Clear all
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[210px_1fr] lg:gap-12">
        <aside
          id="filters"
          aria-label="Filters"
          className={`${open ? "grid" : "hidden"} content-start gap-7 lg:sticky lg:top-24 lg:grid lg:self-start`}
        >
          <FilterGroup title="Category">
            <button
              className="chip"
              aria-pressed={!filters.category}
              onClick={() => change({ category: null, sizes: [] })}
            >
              All
            </button>
            {CATEGORIES.map(({ id, label }) => (
              <button
                key={id}
                className="chip"
                aria-pressed={filters.category === id}
                onClick={() => change({ category: id, sizes: [] })}
              >
                {label}
              </button>
            ))}
          </FilterGroup>
          <FilterGroup title="Size">
            {options.sizes.map((size) => (
              <button
                key={size}
                className="chip min-w-12 justify-center px-3"
                aria-pressed={filters.sizes.includes(size)}
                onClick={() => change({ sizes: toggled(filters.sizes, size) })}
              >
                {size}
              </button>
            ))}
          </FilterGroup>
          <FilterGroup title="Colour">
            {options.colors.map((color) => (
              <button
                key={color}
                className="chip"
                aria-pressed={filters.colors.includes(color)}
                onClick={() => change({ colors: toggled(filters.colors, color) })}
              >
                {capital(color === "gray" ? "grey" : color)}
              </button>
            ))}
          </FilterGroup>
        </aside>

        {found.length > 0 ? (
          <ProductGrid key={filters.colors.join()} products={found} showColors={filters.colors} />
        ) : (
          <div className="bg-cloud px-6 py-20 text-center">
            <h2 className="text-2xl font-medium">Nothing matches that</h2>
            <p className="mx-auto mt-2 max-w-sm text-mute">
              Check the spelling, or remove a filter to see more.
            </p>
            <button onClick={clearAll} className="btn btn-dark mt-6">
              Show all products
            </button>
          </div>
        )}
      </div>
    </>
  );
};

const FilterGroup = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div role="group" aria-label={title}>
    <h2 className="mb-3 font-medium">{title}</h2>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

export default ProductList;
