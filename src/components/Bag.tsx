"use client";

import Image from "next/image";
import Link from "next/link";
import { toast } from "react-toastify";
import { formatPrice } from "@/lib/pricing";
import { useBag, useMounted, withProducts } from "@/stores/bag";
import EmptyState from "./EmptyState";
import OrderSummary from "./OrderSummary";
import QuantityStepper from "./QuantityStepper";

const Bag = () => {
  const mounted = useMounted();
  const { lines, add, remove, setQuantity } = useBag();
  const items = withProducts(lines);

  if (!mounted) return null;
  if (items.length === 0) {
    return (
      <EmptyState
        title="Your bag is empty"
        text="Anything you add is kept here, even if you close the page."
      />
    );
  }

  const removeWithUndo = ({ key, product, ...item }: (typeof items)[number]) => {
    remove(key);
    toast(({ closeToast }) => (
      <div className="flex w-full items-center justify-between gap-4 text-sm text-ink">
        <span>{product.name} removed</span>
        <button
          onClick={() => {
            add({ id: item.id, size: item.size, color: item.color, quantity: item.quantity });
            closeToast();
          }}
          className="py-2 font-medium underline underline-offset-4"
        >
          Undo
        </button>
      </div>
    ));
  };

  return (
    <>
      <h1 className="text-3xl font-medium tracking-tight">Your bag</h1>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <ul className="border-t border-line">
          {items.map((item) => (
            <li key={item.key} className="flex gap-4 border-b border-line py-6 sm:gap-6">
              <Link
                href={`/products/${item.id}?color=${item.color}`}
                className="relative h-32 w-26 shrink-0 bg-cloud sm:h-40 sm:w-32"
              >
                <Image
                  src={item.image.image}
                  alt={`${item.product.name} in ${item.image.name}`}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="flex flex-wrap justify-between gap-x-4">
                  <h2 className="font-medium">
                    <Link href={`/products/${item.id}?color=${item.color}`}>{item.product.name}</Link>
                  </h2>
                  <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
                  <p className="w-full text-mute">
                    {item.image.name}, size {item.size}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <QuantityStepper
                    value={item.quantity}
                    onChange={(quantity) => setQuantity(item.key, quantity)}
                    label={item.product.name}
                  />
                  <button
                    onClick={() => removeWithUndo(item)}
                    aria-label={`Remove ${item.product.name}, size ${item.size}`}
                    className="min-h-11 underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <OrderSummary>
          <Link href="/checkout" className="btn btn-dark mt-6 min-h-14 w-full">
            Check out as a guest
          </Link>
        </OrderSummary>
      </div>
    </>
  );
};

export default Bag;
