"use client";

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import type { Stripe, StripeError } from "@stripe/stripe-js";
import { type FormEvent, useEffect, useState } from "react";
import { cents, CURRENCY } from "@/lib/pricing";
import { appearance, fonts, getStripe } from "@/lib/stripe";
import { useCheckout } from "@/stores/checkout";
import PayButton from "./PayButton";

const TEST_CARD = "4242 4242 4242 4242";
const NO_STRIPE = "We can't reach Stripe. Check your connection and try again.";
const UNPAID = "The payment didn't go through. Try again.";

/** Stripe explains card problems well. The rest is meant for developers. */
const explain = ({ type, message }: StripeError) => {
  if (type === "api_connection_error") return NO_STRIPE;
  return ((type === "card_error" || type === "validation_error") && message) || UNPAID;
};

type FormProps = {
  total: number;
  problem: string;
  onProblem: (problem: string) => void;
  /** Prepares the payment and gives its secret, or nothing when that went wrong. */
  onStart: () => Promise<string | void>;
  /** Places the order. False when the payment can't be used again. */
  onPaid: (payment: string) => Promise<boolean>;
};

const StripeForm = ({ stripeKey, ...form }: FormProps & { stripeKey: string }) => {
  const [stripe, setStripe] = useState<Stripe | null>();

  useEffect(() => {
    let gone = false;
    void getStripe(stripeKey).then((loaded) => !gone && setStripe(loaded));
    return () => {
      gone = true;
    };
  }, [stripeKey]);

  if (!stripe)
    return (
      <p role="status" className="mt-8 bg-cloud p-6 text-mute">
        {stripe === null
          ? "We can't reach Stripe. Reload the page to try again, or use the demo card."
          : "One moment…"}
      </p>
    );
  return (
    <Elements
      stripe={stripe}
      options={{
        mode: "payment",
        amount: cents(form.total),
        currency: CURRENCY,
        captureMethod: "manual",
        allowedPaymentMethodTypes: ["card"],
        locale: "en",
        appearance,
        fonts,
      }}
    >
      <CardForm {...form} />
    </Elements>
  );
};

/** The card fields are Stripe's own, so card details never reach the shop. */
const CardForm = ({ total, problem, onProblem, onStart, onPaid }: FormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [state, setState] = useState<"loading" | "ready" | "failed" | "busy">("loading");
  const [copied, setCopied] = useState(false);
  const setSecret = useCheckout((state) => state.setSecret);

  const attempt = async () => {
    if (!stripe || !elements) return;
    // A payment that already went through is never made twice.
    let { secret } = useCheckout.getState();
    let canUse = false;
    if (secret) {
      const { paymentIntent, error } = await stripe.retrievePaymentIntent(secret);
      if (error) return onProblem(NO_STRIPE);
      const { id, status, amount } = paymentIntent;
      if (status === "requires_capture" || status === "succeeded") return finish(id);
      canUse = status === "requires_payment_method" && amount === cents(total);
    }

    // Checks the fields. Stripe shows what is wrong next to each one.
    const { error: incomplete } = await elements.submit();
    if (incomplete) {
      if (incomplete.type !== "validation_error") onProblem(explain(incomplete));
      return;
    }
    if (!canUse) {
      secret = (await onStart()) ?? "";
      setSecret(secret);
    }
    if (!secret) return;

    const { paymentIntent, error } = await stripe.confirmPayment({
      elements,
      clientSecret: secret,
      confirmParams: { return_url: window.location.href },
      redirect: "if_required",
    });
    if (error) onProblem(explain(error));
    else if (paymentIntent.status === "requires_capture") await finish(paymentIntent.id);
    else onProblem(UNPAID);
  };

  const finish = async (payment: string) => {
    if (!(await onPaid(payment))) setSecret("");
  };

  const pay = async (event: FormEvent) => {
    event.preventDefault();
    if (state !== "ready") return;
    setState("busy");
    onProblem("");
    try {
      await attempt();
    } catch {
      onProblem(NO_STRIPE);
    }
    setState("ready");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TEST_CARD);
      setCopied(true);
    } catch {
      // Not allowed here. The number is on the page to type over.
    }
  };

  return (
    <form noValidate onSubmit={pay} className="mt-6 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sun/30 p-4">
        <p>
          Stripe is in test mode. Don&apos;t enter a real card.
          <span className="block">
            Use <span className="font-medium whitespace-nowrap">{TEST_CARD}</span> with any future
            date and made-up details.
          </span>
        </p>
        <button
          type="button"
          onClick={copy}
          className="btn min-h-11 bg-white px-5 text-sm hover:bg-neutral-100"
        >
          <span role="status">{copied ? "Copied" : "Copy the test card"}</span>
        </button>
      </div>
      <h2 className="text-xl font-medium">Card details</h2>
      {state === "failed" ? (
        <p role="alert" className="font-medium text-sale">
          Stripe&apos;s card fields didn&apos;t load. Reload the page, or use the demo card.
        </p>
      ) : (
        <div className="min-h-60">
          <PaymentElement
            options={{ layout: "tabs", wallets: { link: "never" } }}
            onReady={() => setState("ready")}
            onLoadError={() => setState("failed")}
          />
        </div>
      )}
      <PayButton total={total} problem={problem} busy={state === "busy"} waiting={state !== "ready"} />
    </form>
  );
};

export default StripeForm;
