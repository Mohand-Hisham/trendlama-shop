"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { placeOrder, startPayment } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { cents, getTotals } from "@/lib/pricing";
import { useBag, useBagItems, useMounted } from "@/stores/bag";
import { useCheckout } from "@/stores/checkout";
import { useProducts } from "@/stores/products";
import EmptyState from "./EmptyState";
import Loading from "./Loading";
import OrderSummary from "./OrderSummary";
import PaymentChoice, { type PayWith } from "./PaymentChoice";
import PaymentForm from "./PaymentForm";
import ShippingForm from "./ShippingForm";
import StripeForm from "./StripeForm";

const STEPS = ["Delivery", "Payment"];

type Props = {
  /** The public key of Stripe, when the shop has one. */
  stripeKey: string | null;
};

const Checkout = ({ stripeKey }: Props) => {
  const mounted = useMounted();
  const router = useRouter();
  const wantsPayment = useSearchParams().get("step") === "payment";
  const { promo, clear } = useBag();
  const { items, ready, failed } = useBagItems();
  const { delivery, setDelivery, begin, finish } = useCheckout();
  const [problem, setProblem] = useState("");
  const [payWith, setPayWith] = useState<PayWith>(stripeKey ? "stripe" : "demo");
  const load = useProducts((state) => state.load);
  const { data: session, isPending } = useSession();

  // The session is looked up again when someone comes back to this tab. Waiting for that would
  // take the payment form away, with everything typed in it.
  const [known, setKnown] = useState(false);
  if (!isPending && !known) setKnown(true);

  if (!mounted) return null;
  if (!ready || !known) return <Loading failed={failed} />;
  if (items.length === 0) {
    return (
      <EmptyState title="There is nothing to check out" text="Add something to your bag first." />
    );
  }

  // Payment needs an address, even if someone opens the payment link directly.
  const step = wantsPayment && delivery ? 1 : 0;

  const { total } = getTotals(items, promo);

  const request = () => ({
    requestId: begin(),
    lines: items.map(({ id, size, color, quantity }) => ({ id, size, color, quantity })),
    promo,
    delivery: delivery!,
  });

  // Prices or stock may have changed, so show the latest.
  const refuse = (words: string) => {
    setProblem(words);
    void load(items.map(({ id }) => id));
  };

  /** Prepares a Stripe payment, but only for the total on the button. */
  const prepare = async () => {
    const result = await startPayment(request());
    if ("problem" in result) return refuse(result.problem);
    if (result.amount !== cents(total)) return refuse("The total changed. Check it and pay again.");
    return result.clientSecret;
  };

  /** Places the order. False when the payment that came with it can't be used again. */
  const pay = async (payment?: string) => {
    setProblem("");
    const result = await placeOrder({ ...request(), payment });
    if ("problem" in result) {
      refuse(result.problem);
      return !result.released;
    }
    finish(result.order);
    router.push("/order");
    clear();
    return true;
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
            saved={delivery ?? session?.user}
            isGuest={!session}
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
            {stripeKey && (
              <PaymentChoice
                value={payWith}
                onChange={(way) => {
                  setProblem("");
                  setPayWith(way);
                }}
              />
            )}
            {stripeKey && payWith === "stripe" ? (
              <StripeForm
                stripeKey={stripeKey}
                total={total}
                problem={problem}
                onProblem={setProblem}
                onStart={prepare}
                onPaid={pay}
              />
            ) : (
              <PaymentForm total={total} problem={problem} onPaid={() => pay()} />
            )}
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
