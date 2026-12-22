"use client";

import { type FormEvent, useState } from "react";
import { findPromo, formatPrice, getTotals, PROMO_CODES } from "@/lib/pricing";
import { useBag, useBagItems } from "@/stores/bag";

/** Totals and promo code, shared by the bag and the checkout. */
const OrderSummary = ({ children }: { children?: React.ReactNode }) => {
  const { promo, setPromo } = useBag();
  const { items } = useBagItems();
  const [error, setError] = useState("");
  const totals = getTotals(items, promo);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = findPromo(String(new FormData(event.currentTarget).get("code")));
    setError(code ? "" : "That code isn't valid");
    if (code) setPromo(code);
  };

  return (
    <section aria-labelledby="summary" className="bg-cloud p-6 sm:p-8 lg:sticky lg:top-24">
      <h2 id="summary" className="text-2xl font-medium tracking-tight">
        Summary
      </h2>
      <dl className="mt-6 grid grid-cols-[1fr_auto] gap-y-3">
        <dt>Subtotal</dt>
        <dd className="text-right">{formatPrice(totals.subtotal)}</dd>
        {promo && (
          <>
            <dt>
              {promo} ({PROMO_CODES[promo] * 100}% off)
              <button onClick={() => setPromo(null)} className="ml-2 text-sm underline underline-offset-4">
                Remove
              </button>
            </dt>
            <dd className="text-right text-sale">−{formatPrice(totals.discount)}</dd>
          </>
        )}
        <dt>Shipping</dt>
        <dd className="text-right">{totals.shipping ? formatPrice(totals.shipping) : "Free"}</dd>
        <dt className="mt-2 border-t border-line pt-4 text-lg font-medium">Total</dt>
        <dd className="mt-2 border-t border-line pt-4 text-right text-lg font-medium">
          {formatPrice(totals.total)}
        </dd>
      </dl>
      <p className="mt-3 text-sm text-mute">
        {totals.untilFreeShipping > 0
          ? `Add ${formatPrice(totals.untilFreeShipping)} more for free shipping.`
          : "You get free shipping."}
      </p>
      {!promo && (
        <form onSubmit={apply} className="mt-6">
          <label htmlFor="code" className="text-sm font-medium">
            Promo code
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="code"
              name="code"
              autoComplete="off"
              className="field uppercase"
              aria-invalid={!!error}
              aria-describedby={error ? "code-error" : undefined}
            />
            <button className="btn border border-hairline bg-white px-5 hover:border-ink">Apply</button>
          </div>
          {error && (
            <p id="code-error" role="alert" className="mt-2 text-sm font-medium text-sale">
              {error}
            </p>
          )}
        </form>
      )}
      {children}
    </section>
  );
};

export default OrderSummary;
