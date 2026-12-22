"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  type CardDetails,
  cardSchema,
  formatCardNumber,
  formatExpiry,
  testCard,
} from "@/lib/card";
import { formatPrice } from "@/lib/pricing";
import Field from "./Field";

type Props = { total: number; problem: string; onPaid: () => Promise<void> };

const PaymentForm = ({ total, problem, onPaid }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CardDetails>({ resolver: zodResolver(cardSchema) });

  // Stands in for a payment provider. The card never leaves this form.
  const pay = async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    await onPaid();
  };

  return (
    <form noValidate onSubmit={handleSubmit(pay)} className="mt-8 grid gap-5 sm:grid-cols-2">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sun/30 p-4 sm:col-span-2">
        <p>This is a demo store. Don&apos;t enter a real card.</p>
        <button
          type="button"
          onClick={() => reset(testCard())}
          className="btn min-h-11 bg-white px-5 text-sm hover:bg-neutral-100"
        >
          Fill in a test card
        </button>
      </div>
      <h2 className="text-xl font-medium sm:col-span-2">Card details</h2>
      <Field
        id="number"
        label="Card number"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="0000 0000 0000 0000"
        className="sm:col-span-2"
        error={errors.number?.message}
        {...register("number", {
          onChange: (event) => (event.target.value = formatCardNumber(event.target.value)),
        })}
      />
      <Field
        id="expiry"
        label="Expiry date"
        inputMode="numeric"
        autoComplete="cc-exp"
        placeholder="MM/YY"
        error={errors.expiry?.message}
        {...register("expiry", {
          onChange: (event) => (event.target.value = formatExpiry(event.target.value)),
        })}
      />
      <Field
        id="cvc"
        label="Security code"
        inputMode="numeric"
        autoComplete="cc-csc"
        placeholder="CVC"
        maxLength={4}
        error={errors.cvc?.message}
        {...register("cvc")}
      />
      <Field
        id="holder"
        label="Name on card"
        autoComplete="cc-name"
        className="sm:col-span-2"
        error={errors.holder?.message}
        {...register("holder")}
      />
      {problem && (
        <p role="alert" className="font-medium text-sale sm:col-span-2">
          {problem}{" "}
          <Link href="/cart" className="text-ink underline underline-offset-4">
            Go to your bag
          </Link>
        </p>
      )}
      <button disabled={isSubmitting} className="btn btn-dark min-h-14 sm:col-span-2">
        {isSubmitting ? "Placing your order…" : `Pay ${formatPrice(total)}`}
      </button>
    </form>
  );
};

export default PaymentForm;
