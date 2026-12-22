"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { type DeliveryDetails, deliverySchema } from "@/types";
import Field from "./Field";

const ShippingForm = ({
  saved,
  onDone,
}: {
  saved: DeliveryDetails | null;
  onDone: (details: DeliveryDetails) => void;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DeliveryDetails>({
    resolver: zodResolver(deliverySchema),
    defaultValues: saved ?? undefined,
  });

  return (
    <form noValidate onSubmit={handleSubmit(onDone)} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 className="text-xl font-medium">Where should it go?</h2>
        <p className="mt-1 text-mute">
          This is a demo, so made-up details are fine. Orders are deleted after 30 days.
        </p>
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
