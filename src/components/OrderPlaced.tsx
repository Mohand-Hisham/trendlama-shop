"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { findOrder } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { formatDate } from "@/lib/labels";
import { useMounted } from "@/stores/bag";
import { useCheckout } from "@/stores/checkout";
import { type FindOrder, findOrderSchema, type Order } from "@/types";
import Field from "./Field";
import OrderLines from "./OrderLines";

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
  const { delivery } = order;
  const { data: session } = useSession();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl font-medium tracking-tight">
        {isNew ? `Thank you, ${delivery.name.split(" ")[0]}` : `Order ${order.number}`}
      </h1>
      {isNew ? (
        <p className="mt-3 text-lg">
          Your order <strong className="font-semibold">{order.number}</strong> is placed.{" "}
          {order.paidWith === "stripe"
            ? "Stripe took the payment in test mode, so no real money moved"
            : "This is a demo, so no card was charged"}{" "}
          and no email was sent to {delivery.email}. Keep the number to
          find the order again or to review what you bought.
          {session && " You can also find it in your account."}
        </p>
      ) : (
        <p className="mt-3 text-lg text-mute">
          Placed on {formatDate(order.placedAt)}
        </p>
      )}
      <div className="mt-8">
        <OrderLines order={order} />
      </div>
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
