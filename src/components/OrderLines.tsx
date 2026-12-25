import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/pricing";
import type { Order } from "@/types";

/** What was ordered, what it cost and where it goes. */
const OrderLines = ({ order: { lines, totals, delivery, paidWith } }: { order: Order }) => (
  <>
    <ul className="border-t border-line">
      {lines.map((line) => (
        <li key={`${line.id}-${line.size}-${line.color}`} className="flex items-center gap-4 border-b border-line py-4">
          <Image
            src={line.image}
            alt=""
            width={64}
            height={80}
            className="h-20 w-16 object-cover"
          />
          <div className="flex-1">
            <p className="font-medium">
              <Link href={`/products/${line.id}?color=${line.color}`}>{line.name}</Link>
            </p>
            <p className="text-mute">
              {line.colorName}, size {line.size}, quantity {line.quantity}
            </p>
          </div>
          <p className="font-medium">{formatPrice(line.price * line.quantity)}</p>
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
      {paidWith === "stripe" && <span className="block">Paid with Stripe in test mode</span>}
    </p>
  </>
);

export default OrderLines;
