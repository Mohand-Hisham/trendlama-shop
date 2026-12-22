import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filterProducts, optionsFor, readFilters, writeFilters } from "@/lib/catalog";
import { CATEGORIES, COLORS, DEPARTMENTS, groupLabel } from "@/lib/labels";
import { createMemoryShop } from "@/server/memory";
import { stockedProducts } from "@/server/stock";
import type { Product } from "@/types";

const products = stockedProducts();

const find = (query: string) => filterProducts(products, readFilters(new URLSearchParams(query)));
const ids = (query: string) => find(query).map((p) => p.id);
const every = (query: string, test: (product: Product) => boolean) => {
  const found = find(query);
  expect(found.length, query).toBeGreaterThan(0);
  expect(found.filter((p) => !test(p)).map((p) => p.name), query).toEqual([]);
};

describe("products", () => {
  it("has a photo on disk for every colour, and no photo left over", () => {
    const used = products.flatMap((p) => p.colors.map((color) => color.image));
    for (const image of used) expect(existsSync(`public${image}`), image).toBe(true);
    expect(new Set(used).size).toBe(used.length);
    expect([...readdirSync("public/products"), ...readdirSync("public/range")]).toHaveLength(used.length);
  });

  it("has unique ids and names within a department", () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    for (const { id } of DEPARTMENTS) {
      const names = products.filter((p) => p.departments.includes(id)).map((p) => p.name);
      expect(names.filter((name, i) => names.indexOf(name) !== i), id).toEqual([]);
    }
  });

  it("is complete", () => {
    for (const p of products) {
      expect(p.sizes.length, p.name).toBeGreaterThan(p.category === "accessories" ? 0 : 1);
      expect(p.price, p.name).toBeGreaterThan(0);
      expect(p.departments.length, p.name).toBeGreaterThan(0);
      expect(Date.parse(p.addedOn), p.name).not.toBeNaN();
      for (const color of p.colors) {
        expect(color.id in COLORS, `${p.name} ${color.id}`).toBe(true);
        expect(color.hex, p.name).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it("fills every department and category", () => {
    for (const { id } of DEPARTMENTS)
      expect(find(`department=${id}`).length, id).toBeGreaterThan(20);
    for (const { id } of CATEGORIES) expect(find(`category=${id}`).length, id).toBeGreaterThan(15);
  });

  it("suggests similar products for the same people", async () => {
    const shop = createMemoryShop();
    for (const p of products) {
      const related = await shop.related(p);
      expect(related).toHaveLength(4);
      // The same kind first. Other kinds only fill up what is missing.
      const same = products.filter(
        (o) => o.id !== p.id && o.category === p.category && o.departments.some((id) => p.departments.includes(id)),
      );
      expect(related.filter((o) => o.category === p.category), p.name).toHaveLength(Math.min(4, same.length));
      for (const other of related) {
        expect(other.id).not.toBe(p.id);
        expect(other.departments.some((id) => p.departments.includes(id)), p.name).toBe(true);
      }
    }
  });

  it("names groups", () => {
    expect(groupLabel("dresses", ["women"])).toBe("Women’s dresses and jumpsuits");
    expect(groupLabel("shoes", ["kids"])).toBe("Kids’ shoes");
    expect(groupLabel("hoodies", ["women", "men"])).toBe("Hoodies and knitwear");
    expect(groupLabel(null, ["men"])).toBe("Men");
    expect(groupLabel(null, [])).toBe("All products");
  });
});

describe("search and filters", () => {
  it("searches names, categories and colours, in any case", () => {
    expect(ids("q=HOODIE")).toEqual(ids("q=hoodies"));
    expect(ids("q=HOODIE")).toEqual(expect.arrayContaining([2, 3, 5]));
    expect(ids("q=nike+pink")).toEqual([7]);
    expect(ids("q=t-shirt")).toEqual(ids("q=tshirts"));
    expect(ids("q=gray")).toEqual(ids("q=grey"));
    expect(ids("q=sneakers")).toEqual(ids("q=trainers"));
    expect(ids("q=sofa")).toEqual([]);
    every("q=skirt", (p) => p.name.includes("Skirt") || p.shortDescription.includes("skirt"));
  });

  it("keeps men and women apart in search", () => {
    every("q=mens+shoes", (p) => p.departments.includes("men") && p.category === "shoes");
    every("q=women's+hoodie", (p) => p.departments.includes("women"));
    every("q=kids+bear", (p) => p.departments.includes("kids"));
    expect(ids("q=men")).not.toEqual(ids("q=women"));
  });

  it("combines filters", () => {
    every(
      "department=men&category=hoodies&color=green&size=XL",
      (p) =>
        p.departments.includes("men") &&
        p.category === "hoodies" &&
        p.colors.some((color) => color.id === "green") &&
        p.sizes.includes("XL"),
    );
    every("category=shoes&size=44", (p) => p.sizes.includes("44"));
    every("size=XS,XXL", (p) => p.sizes.includes("XS") || p.sizes.includes("XXL"));
    expect(find("department=men&category=dresses")).toEqual([]);
  });

  it("sorts by price and date", () => {
    const up = find("sort=price-asc").map((p) => p.price);
    expect(up).toEqual([...up].sort((a, b) => a - b));
    expect(find("sort=price-desc").map((p) => p.price)).toEqual([...up].reverse());
    const dates = find("").map((p) => p.addedOn);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("ignores unknown values in the URL", () => {
    expect(find("category=gloves&department=cats&sort=banana")).toHaveLength(products.length);
  });

  it("round-trips filters through the URL", () => {
    const query =
      "q=tee&department=women&category=t-shirts&size=S%2CM&color=pink&sort=price-asc";
    expect(writeFilters(readFilters(new URLSearchParams(query)))).toBe(query);
  });

  it("offers only what the products in view have, in reading order", () => {
    const all = optionsFor(products, readFilters(new URLSearchParams()));
    expect(all.sizes.slice(0, 8)).toEqual(["XS", "S", "M", "L", "XL", "XXL", "0-3M", "3-6M"]);
    expect(all.sizes.slice(-2)).toEqual(["8-9Y", "One size"]);
    expect(all.shoeSizes[0]).toBe("24");
    expect(all.shoeSizes.at(-1)).toBe("45");
    expect(all.categories.men).not.toContain("dresses");
    const shoes = optionsFor(products, readFilters(new URLSearchParams("category=shoes")));
    expect(shoes.sizes).toEqual([]);
    expect(shoes.categories).toEqual(all.categories);
  });
});
