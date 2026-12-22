import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import { availableOptions, filterProducts, readFilters, writeFilters } from "@/lib/catalog";

const find = (query: string) =>
  filterProducts(products, readFilters(new URLSearchParams(query))).map((p) => p.id);

describe("catalog", () => {
  it("has a photo on disk for every colour, and unique ids", () => {
    for (const color of products.flatMap((p) => p.colors)) {
      expect(existsSync(`public${color.image}`), color.image).toBe(true);
    }
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  });

  it("searches names, categories and colours, in any case", () => {
    expect(find("q=HOODIE")).toEqual([3, 2, 5]);
    expect(find("q=hoodies")).toEqual([3, 2, 5]);
    expect(find("q=nike+pink")).toEqual([7]);
    expect(find("q=t-shirt").sort()).toEqual([1, 4]);
    expect(find("q=tshirts").sort()).toEqual([1, 4]);
    expect(find("q=gray").length).toBeGreaterThan(0);
    expect(find("q=sofa")).toEqual([]);
  });

  it("combines filters", () => {
    expect(find("category=hoodies&color=green")).toEqual([3, 2]);
    expect(find("category=shoes&size=44")).toEqual([6]);
    expect(find("size=XS,XL").sort()).toEqual([1, 2]);
  });

  it("sorts by price and date", () => {
    const price = (id: number) => products.find((p) => p.id === id)!.price;
    const up = find("sort=price-asc").map(price);
    expect(up).toEqual([...up].sort((a, b) => a - b));
    expect(find("sort=price-desc").map(price)).toEqual([...up].reverse());
    expect(find("")[0]).toBe(3);
  });

  it("ignores unknown values in the URL", () => {
    expect(find("category=gloves&sort=banana")).toHaveLength(products.length);
  });

  it("round-trips filters through the URL", () => {
    const query = "q=tee&category=t-shirts&size=S%2CM&color=pink&sort=price-asc";
    expect(writeFilters(readFilters(new URLSearchParams(query)))).toBe(query);
  });

  it("orders sizes the way people read them", () => {
    expect(availableOptions(products).sizes).toEqual(["XS", "S", "M", "L", "XL", "40", "42", "43", "44"]);
  });
});
