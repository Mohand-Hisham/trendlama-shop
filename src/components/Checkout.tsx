"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getTotals } from "@/lib/pricing";
import { useBag, useMounted, withProducts } from "@/stores/bag";
import { useCheckout } from "@/stores/checkout";
import EmptyState from "./EmptyState";
import OrderSummary from "./OrderSummary";
import PaymentForm from "./PaymentForm";
import ShippingForm from "./ShippingForm";

const STEPS = ["Delivery", "Payment"];

const Checkout = () => {
  const mounted = useMounted();
  const router = useRouter();
  const wantsPayment = useSearchParams().get("step") === "payment";
  const { lines, promo, clear } = useBag();
  const { delivery, setDelivery, placeOrder } = useCheckout();
  const items = withProducts(lines);

  if (!mounted) return null;
  if (items.length === 0) {
    return (
      <EmptyState title="There is nothing to check out" text="Add something to your bag first." />
    );
  }

  // Payment needs an address, even if someone opens the payment link directly.
  const step = wantsPayment && delivery ? 1 : 0;

  const finish = () => {
    if (!delivery) return;
    placeOrder({ lines, delivery, totals: getTotals(items, promo) });
    router.push("/order");
    clear();
  };

  return (
    <>
      <h1 className="text-3xl font-medium tracking-tight">Checkout</h1>
      <ol className="mt-5 flex gap-6">
        {STEPS.map((label, index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            className="flex items-center gap-2 font-medium text-mute aria-[current]:text-ink"
          >
            <span
              className={`grid size-7 place-items-center rounded-full text-sm text-white ${
                index <= step ? "bg-ink" : "bg-mute"
              }`}
            >
              {index < step ? <Check className="size-4" aria-label="Done" /> : index + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        {step === 0 ? (
          <ShippingForm
            saved={delivery}
            onDone={(details) => {
              setDelivery(details);
              router.push("/checkout?step=payment");
            }}
          />
        ) : (
          <div>
            <div className="flex justify-between gap-4 border-y border-line py-5">
              <div>
                <h2 className="font-medium">Delivering to</h2>
                <p className="mt-1 text-mute">
                  {delivery!.name}, {delivery!.address}, {delivery!.city}
                </p>
              </div>
              <Link href="/checkout" className="py-2 underline underline-offset-4">
                Change
              </Link>
            </div>
            <PaymentForm total={getTotals(items, promo).total} onPaid={finish} />
          </div>
        )}
        <OrderSummary>
          <ul className="mt-6 grid gap-4 border-t border-line pt-6">
            {items.map((item) => (
              <li key={item.key} className="flex gap-4 text-sm">
                <Image
                  src={item.image.image}
                  alt=""
                  width={56}
                  height={70}
                  className="h-[70px] w-14 object-cover"
                />
                <div>
                  <p className="font-medium">{item.product.name}</p>
                  <p className="text-mute">
                    {item.image.name}, size {item.size}, quantity {item.quantity}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </OrderSummary>
      </div>
    </>
  );
};

export default Checkout;
