import type { Metadata } from "next";
import { Suspense } from "react";
import Checkout from "@/components/Checkout";
import { stripeKey } from "@/server/stripe";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="wrap min-h-[60vh] py-10">
      <Suspense>
        <Checkout stripeKey={stripeKey()} />
      </Suspense>
    </div>
  );
}
