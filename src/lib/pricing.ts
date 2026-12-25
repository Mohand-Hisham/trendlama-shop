export const SHIPPING_FEE = 10;
export const FREE_SHIPPING_FROM = 100;
export const PROMO_CODES: Record<string, number> = { TREND10: 0.1 };

/** What Stripe calls the currency below. */
export const CURRENCY = "usd";

export const cents = (amount: number) => Math.round(amount * 100);

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY }).format(amount);

export const findPromo = (code: string) => {
  const key = code.trim().toUpperCase();
  return key in PROMO_CODES ? key : null;
};

/** Works in cents, so 3 x 29.90 never becomes 89.69999. */
export const getTotals = (
  lines: { price: number; quantity: number }[],
  promo: string | null = null,
) => {
  const subtotal = lines.reduce((sum, line) => sum + cents(line.price) * line.quantity, 0);
  const discount = Math.round(subtotal * (promo ? (PROMO_CODES[promo] ?? 0) : 0));
  const goods = subtotal - discount;
  const shipping = goods === 0 || goods >= cents(FREE_SHIPPING_FROM) ? 0 : cents(SHIPPING_FEE);

  return {
    subtotal: subtotal / 100,
    discount: discount / 100,
    shipping: shipping / 100,
    total: (goods + shipping) / 100,
    untilFreeShipping: Math.max(0, cents(FREE_SHIPPING_FROM) - goods) / 100,
  };
};

export type Totals = ReturnType<typeof getTotals>;
