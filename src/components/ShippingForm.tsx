"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { type DeliveryDetails, deliverySchema } from "@/types";
import Field from "./Field";

const ShippingForm = ({
  saved,
  isGuest,
  onDone,
}: {
  /** What is known already: the details from before, or the name and email of the account. */
  saved?: Partial<DeliveryDetails>;
  isGuest: boolean;
  onDone: (details: DeliveryDetails) => void;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DeliveryDetails>({
    resolver: zodResolver(deliverySchema),
    defaultValues: saved && {
      name: saved.name,
      email: saved.email,
      phone: saved.phone,
      address: saved.address,
      city: saved.city,
    },
  });

  return (
    <form noValidate onSubmit={handleSubmit(onDone)} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 className="text-xl font-medium">Where should it go?</h2>
        <p className="mt-1 text-mute">
          This is a demo, so made-up details are fine. Orders are deleted after 30 days.
        </p>
        {isGuest && (
          <p className="mt-3">
            <Link
              href="/login?next=/checkout"
              className="inline-block py-1 font-medium underline underline-offset-4"
            >
              Log in
            </Link>{" "}
            to keep this order in your account, or go on as a guest.
          </p>
        )}
      </div>
      <Field
        id="name"
        label="Full name"
        autoComplete="name"
        className="sm:col-span-2"
        error={errors.name?.message}
        {...register("name")}
      />
      <Field
        id="email"
        type="email"
        label="Email"
        hint="For your receipt"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <Field
        id="phone"
        type="tel"
        label="Phone"
        hint="In case the courier can't find you"
        autoComplete="tel"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <Field
        id="address"
        label="Street address"
        autoComplete="street-address"
        className="sm:col-span-2"
        error={errors.address?.message}
        {...register("address")}
      />
      <Field
        id="city"
        label="City"
        autoComplete="address-level2"
        error={errors.city?.message}
        {...register("city")}
      />
      <button className="btn btn-dark min-h-14 sm:col-span-2">Continue to payment</button>
    </form>
  );
};

export default ShippingForm;
