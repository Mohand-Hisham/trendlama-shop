import { beforeEach, describe, expect, it } from "vitest";
import { cardSchema, formatCardNumber, formatExpiry, isCardNumber, isExpired, testCard } from "@/lib/card";
import { findPromo, getTotals } from "@/lib/pricing";
import { lineKey, migrateBag, useBag, withProducts } from "@/stores/bag";
import { deliverySchema, MAX_QUANTITY } from "@/types";
import { stockedProducts } from "@/server/stock";

describe("totals", () => {
  it("adds shipping below the free shipping limit", () => {
    expect(getTotals([{ price: 29.9, quantity: 3 }])).toEqual({
      subtotal: 89.7,
      discount: 0,
      shipping: 10,
      total: 99.7,
      untilFreeShipping: 10.3,
    });
  });

  it("takes the discount off the total, then checks free shipping", () => {
    expect(getTotals([{ price: 59.9, quantity: 2 }], "TREND10")).toMatchObject({
      discount: 11.98,
      shipping: 0,
      total: 107.82,
    });
    expect(getTotals([{ price: 50, quantity: 2 }], "TREND10")).toMatchObject({ shipping: 10, total: 100 });
  });

  it("costs nothing when the bag is empty", () => {
    expect(getTotals([]).total).toBe(0);
  });

  it("accepts codes in any case and refuses unknown ones", () => {
    expect(findPromo(" trend10 ")).toBe("TREND10");
    expect(findPromo("toString")).toBeNull();
  });
});

describe("bag", () => {
  const line = { id: 1, size: "M", color: "gray", quantity: 2 };
  beforeEach(() => useBag.getState().clear());

  it("merges the same product, size and colour, and keeps others apart", () => {
    const { add } = useBag.getState();
    add(line);
    add(line);
    add({ ...line, size: "L" });
    expect(useBag.getState().lines.map((l) => l.quantity)).toEqual([4, 2]);
  });

  it("keeps quantities between 1 and the maximum", () => {
    const { add, setQuantity } = useBag.getState();
    add({ ...line, quantity: 99 });
    expect(useBag.getState().lines[0].quantity).toBe(MAX_QUANTITY);
    setQuantity(lineKey(line), 0);
    expect(useBag.getState().lines[0].quantity).toBe(1);
  });

  it("upgrades a bag saved by the old version", () => {
    const { lines } = migrateBag({
      cart: [
        { id: 1, price: 59.9, selectedSize: "m", selectedColor: "purple", quantity: 2 },
        { id: "x", selectedSize: "m", selectedColor: "gray", quantity: 1 },
      ],
    });
    expect(lines).toEqual([{ id: 1, size: "M", color: "purple", quantity: 2 }]);
    expect(migrateBag(null).lines).toEqual([]);
  });

  it("shows today's price and stock, and skips what is no longer sold", () => {
    const [product] = stockedProducts();
    const [first, second] = product.stock;
    const now = { ...product, price: 12, stock: [{ ...first, left: 3 }, { ...second, left: 50 }] };
    const of = ({ color, size }: typeof first) => ({ id: product.id, color, size, quantity: 5 });
    const lines = [of(first), of(second), { ...of(first), size: "XXXL" }, { ...of(first), id: 9999 }];
    const items = withProducts(lines, { [product.id]: now });
    expect(items.map(({ price, max }) => [price, max])).toEqual([
      [12, 3],
      [12, MAX_QUANTITY],
    ]);
  });
});

describe("forms", () => {
  it("checks card numbers and expiry dates", () => {
    expect(isCardNumber("4242 4242 4242 4242")).toBe(true);
    expect(isCardNumber("4242 4242 4242 4241")).toBe(false);
    expect(isExpired("11/26", new Date(2026, 10, 30))).toBe(false);
    expect(isExpired("11/26", new Date(2026, 11, 1))).toBe(true);
    expect(cardSchema.safeParse(testCard()).success).toBe(true);
    expect(cardSchema.safeParse({ ...testCard(), expiry: "1/3" }).success).toBe(false);
  });

  it("formats card details while typing", () => {
    expect(formatCardNumber("42424242x4242")).toBe("4242 4242 4242");
    expect(formatExpiry("1230")).toBe("12/30");
  });

  it("accepts Egyptian and international phone numbers", () => {
    const base = { name: "Test Shopper", email: "a@b.co", address: "12 Nile St", city: "Cairo" };
    const ok = (phone: string) => deliverySchema.safeParse({ ...base, phone }).success;
    expect(ok("01012345678")).toBe(true);
    expect(ok("+20 101 234 5678")).toBe(true);
    expect(ok("12-3")).toBe(false);
    expect(ok("call me")).toBe(false);
  });
});
