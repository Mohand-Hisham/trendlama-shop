"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { CATEGORIES, COLORS, DEPARTMENTS, groupLabel } from "@/lib/labels";
import {
  type Filters,
  type Found,
  PAGE,
  readFilters,
  type Sort,
  SORTS,
  writeFilters,
} from "@/lib/catalog";
import ProductGrid from "./ProductGrid";

const toggled = (values: string[], value: string) =>
  values.includes(value) ? values.filter((v) => v !== value) : [...values, value];

/** The page finds the products. This shows them and changes the address, which finds them again. */
const ProductList = ({ found }: { found: Found }) => {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  const filters = useMemo(() => readFilters(params), [params]);
  const [busy, startTransition] = useTransition();
  // In the URL, so going back from a product returns to the same place.
  const { products, total, options } = found;

  const categories = CATEGORIES.filter(({ id }) =>
    (filters.department ? [filters.department] : DEPARTMENTS.map((d) => d.id)).some((department) =>
      options.categories[department].includes(id),
    ),
  );

  const change = (patch: Partial<Filters>) => {
    const query = writeFilters({ ...filters, ...patch });
    startTransition(() =>
      router.push(query ? `/products?${query}` : "/products", { scroll: false }),
    );
  };
  const showMore = () => {
    const query = new URLSearchParams(writeFilters(filters));
    query.set("show", String(products.length + PAGE));
    startTransition(() => router.replace(`/products?${query}`, { scroll: false }));
  };
  const chooseDepartment = (department: Filters["department"]) => {
    const keeps =
      !department || !filters.category || options.categories[department].includes(filters.category);
    change({ department, category: keeps ? filters.category : null, sizes: [] });
  };

  const applied = [
    filters.q && { label: `“${filters.q}”`, clear: { q: "" } },
    ...filters.sizes.map((size) => ({
      label: `Size ${size}`,
      clear: { sizes: toggled(filters.sizes, size) },
    })),
    ...filters.colors.map((color) => ({
      label: COLORS[color]?.label ?? color,
      clear: { colors: toggled(filters.colors, color) },
    })),
  ].filter((item) => !!item);

  const clearAll = () => change({ q: "", department: null, category: null, sizes: [], colors: [] });

  const title = filters.q
    ? `Results for “${filters.q}”`
    : groupLabel(filters.category, filters.department ? [filters.department] : []);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
          <p className="mt-1 text-mute" aria-live="polite">
            {total} {total === 1 ? "product" : "products"}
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

      <div className="mt-6 grid gap-2">
        <div role="group" aria-label="Shop for" className="flex flex-wrap gap-2">
          <button
            className="chip"
            aria-pressed={!filters.department}
            onClick={() => chooseDepartment(null)}
          >
            Everyone
          </button>
          {DEPARTMENTS.map(({ id, label }) => (
            <button
              key={id}
              className="chip"
              aria-pressed={filters.department === id}
              onClick={() => chooseDepartment(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Category"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <button
            className="chip shrink-0"
            aria-pressed={!filters.category}
            onClick={() => change({ category: null, sizes: [] })}
          >
            Everything
          </button>
          {categories.map(({ id, label }) => (
            <button
              key={id}
              className="chip shrink-0"
              aria-pressed={filters.category === id}
              onClick={() => change({ category: id, sizes: [] })}
            >
              {label}
            </button>
          ))}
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
          className={`${open ? "grid" : "hidden"} content-start gap-7 lg:sticky lg:top-20 lg:grid lg:max-h-[calc(100dvh-5rem)] lg:self-start lg:overflow-y-auto lg:py-1 lg:pl-0.5 lg:[scrollbar-width:thin]`}
        >
          {[
            { title: "Size", sizes: options.sizes },
            { title: "Shoe size (EU)", sizes: options.shoeSizes },
          ].map(
            ({ title, sizes }) =>
              sizes.length > 0 && (
                <FilterGroup key={title} title={title}>
                  {sizes.map((size) => (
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
              ),
          )}
          <FilterGroup title="Colour">
            {options.colors.map((color) => (
              <button
                key={color}
                className="chip pr-3.5 pl-2.5"
                aria-pressed={filters.colors.includes(color)}
                onClick={() => change({ colors: toggled(filters.colors, color) })}
              >
                <span
                  aria-hidden
                  className="size-5 rounded-full ring-1 ring-hairline"
                  style={{ backgroundColor: COLORS[color].hex }}
                />
                {COLORS[color].label}
              </button>
            ))}
          </FilterGroup>
        </aside>

        {total > 0 ? (
          <div aria-busy={busy} className={busy ? "opacity-60 transition-opacity delay-150" : ""}>
            <ProductGrid
              key={filters.colors.join()}
              products={products}
              showColors={filters.colors}
            />
            {total > products.length && (
              <div className="mt-14 text-center">
                <p className="mb-4 text-mute">
                  You have seen {products.length} of {total}
                </p>
                <button onClick={showMore} disabled={busy} className="btn btn-dark">
                  Show more
                </button>
              </div>
            )}
          </div>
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
