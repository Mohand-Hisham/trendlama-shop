"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { findOrder } from "@/lib/api";
import { formatPrice } from "@/lib/pricing";
import { lineKey, useMounted } from "@/stores/bag";
import { useCheckout } from "@/stores/checkout";
import { type FindOrder, findOrderSchema, type Order } from "@/types";
import Field from "./Field";

/** The order that was just placed, or a form to find an older one. */
const OrderPlaced = () => {
  const mounted = useMounted();
  const placed = useCheckout((state) => state.order);
  const [found, setFound] = useState<Order | null>(null);
  const [searching, setSearching] = useState(false);

  if (!mounted) return null;
  if (found) return <OrderDetails order={found} onSearch={() => setFound(null)} />;
  if (placed && !searching)
    return <OrderDetails order={placed} isNew onSearch={() => setSearching(true)} />;
  return <FindForm onFound={setFound} />;
};

const FindForm = ({ onFound }: { onFound: (order: Order) => void }) => {
  const [problem, setProblem] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FindOrder>({ resolver: zodResolver(findOrderSchema) });

  const find = async (wanted: FindOrder) => {
    setProblem("");
    const result = await findOrder(wanted);
    if ("problem" in result) setProblem(result.problem);
    else onFound(result.order);
  };

  return (
    <form noValidate onSubmit={handleSubmit(find)} className="mx-auto grid max-w-md gap-5">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">Find your order</h1>
        <p className="mt-2 text-mute">
          The number is on the page you saw after paying. Demo orders are kept for 30 days.
        </p>
      </div>
      <Field
        id="number"
        label="Order number"
        placeholder="TL-7K2M9QXA"
        autoComplete="off"
        error={errors.number?.message}
        {...register("number")}
      />
      <Field
        id="email"
        type="email"
        label="Email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      {problem && (
        <p role="alert" className="font-medium text-sale">
          {problem}
        </p>
      )}
      <button disabled={isSubmitting} className="btn btn-dark min-h-14">
        {isSubmitting ? "Looking…" : "Find it"}
      </button>
    </form>
  );
};

const OrderDetails = ({
  order,
  isNew,
  onSearch,
}: {
  order: Order;
  isNew?: boolean;
  onSearch: () => void;
}) => {
  const { delivery, totals } = order;
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl font-medium tracking-tight">
        {isNew ? `Thank you, ${delivery.name.split(" ")[0]}` : `Order ${order.number}`}
      </h1>
      {isNew ? (
        <p className="mt-3 text-lg">
          Your order <strong className="font-semibold">{order.number}</strong> is placed. This is a
          demo, so no card was charged and no email was sent to {delivery.email}. Keep the number to
          find the order again or to review what you bought.
        </p>
      ) : (
        <p className="mt-3 text-lg text-mute">
          Placed on{" "}
          {new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(new Date(order.placedAt))}
        </p>
      )}
      <ul className="mt-8 border-t border-line">
        {order.lines.map((line) => (
          <li key={lineKey(line)} className="flex items-center gap-4 border-b border-line py-4">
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
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/products" className="btn btn-dark">
          Keep shopping
        </Link>
        <button onClick={onSearch} className="btn btn-soft">
          Find another order
        </button>
      </div>
    </div>
  );
};

export default OrderPlaced;
