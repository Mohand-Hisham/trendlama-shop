"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { leftOf } from "@/lib/catalog";
import { getColor, groupLabel } from "@/lib/labels";
import { formatPrice, FREE_SHIPPING_FROM, SHIPPING_FEE } from "@/lib/pricing";
import { useBag } from "@/stores/bag";
import { MAX_QUANTITY, type Product, type Reviews } from "@/types";
import { addedToBag } from "./addedToBag";
import QuantityStepper from "./QuantityStepper";
import SaveButton from "./SaveButton";
import Stars from "./Stars";

const ProductDetail = ({ product, reviews }: { product: Product; reviews: Reviews }) => {
  const router = useRouter();
  const params = useSearchParams();
  const color = getColor(product, params.get("color"));
  const [size, setSize] = useState<string | null>(
    product.sizes.length === 1 ? product.sizes[0] : null,
  );
  const [quantity, setQuantity] = useState(1);
  const [needsSize, setNeedsSize] = useState(false);
  const sizes = useRef<HTMLDivElement>(null);
  const add = useBag((state) => state.add);

  const left = (option: string) => leftOf(product, color.id, option);
  const gone = product.sizes.every((option) => !left(option));
  // The size stays chosen when the colour changes, unless that colour ran out of it.
  const chosen = size && left(size) ? size : null;
  const max = chosen ? Math.min(MAX_QUANTITY, left(chosen)) : MAX_QUANTITY;
  const amount = Math.min(quantity, max);

  const addToBag = () => {
    if (!chosen) {
      setNeedsSize(true);
      sizes.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
      return false;
    }
    add({ id: product.id, size: chosen, color: color.id, quantity: amount });
    return true;
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div className="flex flex-col-reverse gap-2 sm:flex-row lg:sticky lg:top-24 lg:self-start">
        {product.colors.length > 1 && (
          <div role="group" aria-label="Photos by colour" className="flex gap-2 sm:flex-col">
            {product.colors.map((option) => (
            <button
              key={option.id}
              aria-label={`Show ${option.name}`}
              aria-pressed={option.id === color.id}
              onClick={() =>
                router.replace(`/products/${product.id}?color=${option.id}`, { scroll: false })
              }
              className="relative h-20 w-16 bg-cloud ring-ink aria-pressed:ring-2"
            >
              <Image src={option.image} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
        )}
        <div className="relative aspect-[4/5] flex-1 bg-cloud">
          <Image
            src={color.image}
            alt={`${product.name} in ${color.name}`}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>

      <div className="max-w-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-medium tracking-tight">{product.name}</h1>
            <p className="mt-1 text-mute">{groupLabel(product.category, product.departments)}</p>
          </div>
          <SaveButton product={product} className="bg-neutral-100 hover:bg-neutral-200" />
        </div>
        {reviews.count > 0 && (
          <a href="#reviews" className="mt-3 inline-flex items-center gap-2 py-1 text-sm">
            <Stars rating={reviews.average} />
            <span className="underline underline-offset-4">
              {reviews.count} {reviews.count === 1 ? "review" : "reviews"}
            </span>
          </a>
        )}
        <p className="mt-4 text-2xl font-medium">{formatPrice(product.price)}</p>
        <p className="mt-5 leading-relaxed">{product.description}</p>
        <p className="mt-6">
          <span className="font-medium">Colour:</span> {color.name}
        </p>

        <div
          ref={sizes}
          role="group"
          aria-labelledby="size-label"
          aria-describedby={needsSize ? "size-error" : undefined}
          className="mt-6"
        >
          <p id="size-label" className="font-medium">
            Size {product.category === "shoes" && <span className="font-normal text-mute">(EU)</span>}
          </p>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
            {product.sizes.map((option) => (
              <button
                key={option}
                aria-pressed={chosen === option}
                disabled={!left(option)}
                aria-label={left(option) ? undefined : `${option}, sold out`}
                onClick={() => {
                  setSize(option);
                  setNeedsSize(false);
                }}
                className={`min-h-12 rounded-lg border font-medium hover:border-ink disabled:border-line disabled:text-mute disabled:line-through aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white ${
                  needsSize ? "border-sale" : "border-hairline"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          {needsSize && (
            <p id="size-error" role="alert" className="mt-2 text-sm font-medium text-sale">
              Choose a size first
            </p>
          )}
          <p role="status" className="mt-2 text-sm font-medium empty:hidden">
            {gone
              ? `${color.name} is sold out in every size`
              : chosen && left(chosen) <= 5
                ? `Only ${left(chosen)} left in ${chosen}`
                : ""}
          </p>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <span className="font-medium">Quantity</span>
          <QuantityStepper value={amount} onChange={setQuantity} label={product.name} max={max} />
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <button
            disabled={gone}
            onClick={() => addToBag() && addedToBag(product, color, chosen!)}
            className="btn btn-dark min-h-14"
          >
            Add to bag
          </button>
          <button
            disabled={gone}
            onClick={() => addToBag() && router.push("/checkout")}
            className="btn btn-soft min-h-14"
          >
            Buy now
          </button>
        </div>

        <div className="mt-8 border-t border-line">
          <Disclosure title="Fit and care" open>
            <ul className="list-disc space-y-1 pl-5">
              {product.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </Disclosure>
          <Disclosure title="Shipping and returns">
            <p>
              Shipping is {formatPrice(SHIPPING_FEE)}, and free on orders of{" "}
              {formatPrice(FREE_SHIPPING_FROM)} or more. This is a demo store, so orders are not
              shipped.
            </p>
          </Disclosure>
        </div>
      </div>
    </div>
  );
};

const Disclosure = ({
  title,
  open,
  children,
}: {
  title: string;
  open?: boolean;
  children: React.ReactNode;
}) => (
  <details open={open} className="group border-b border-line">
    <summary className="flex min-h-16 list-none items-center justify-between font-medium">
      {title}
      <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
    </summary>
    <div className="pb-6 leading-relaxed text-mute">{children}</div>
  </details>
);

export default ProductDetail;
