"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/pricing";
import { useMounted, withProducts } from "@/stores/bag";
import { useCheckout } from "@/stores/checkout";
import EmptyState from "./EmptyState";

const OrderPlaced = () => {
  const mounted = useMounted();
  const order = useCheckout((state) => state.order);

  if (!mounted) return null;
  if (!order) {
    return <EmptyState title="No recent order" text="Orders show here right after you place them." />;
  }

  const { delivery, totals } = order;
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl font-medium tracking-tight">
        Thank you, {delivery.name.split(" ")[0]}
      </h1>
      <p className="mt-3 text-lg">
        Your order <strong className="font-semibold">{order.number}</strong> is placed. This is a
        demo, so no card was charged and no email was sent to {delivery.email}.
      </p>
      <ul className="mt-8 border-t border-line">
        {withProducts(order.lines).map((item) => (
          <li key={item.key} className="flex items-center gap-4 border-b border-line py-4">
            <Image
              src={item.image.image}
              alt=""
              width={64}
              height={80}
              className="h-20 w-16 object-cover"
            />
            <div className="flex-1">
              <p className="font-medium">{item.product.name}</p>
              <p className="text-mute">
                {item.image.name}, size {item.size}, quantity {item.quantity}
              </p>
            </div>
            <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-6 grid grid-cols-[1fr_auto] gap-y-2">
        {totals.discount > 0 && (
          <>
            <dt>Discount</dt>
            <dd className="text-right text-sale">−{formatPrice(totals.discount)}</dd>
          </>
        )}
        <dt>Shipping</dt>
        <dd className="text-right">{totals.shipping ? formatPrice(totals.shipping) : "Free"}</dd>
        <dt className="text-lg font-medium">Total</dt>
        <dd className="text-right text-lg font-medium">{formatPrice(totals.total)}</dd>
      </dl>
      <p className="mt-6 text-mute">
        Delivering to {delivery.address}, {delivery.city}
      </p>
      <Link href="/products" className="btn btn-dark mt-8">
        Keep shopping
      </Link>
    </div>
  );
};

export default OrderPlaced;
