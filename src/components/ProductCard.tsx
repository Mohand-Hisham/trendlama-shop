"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { leftOf } from "@/lib/catalog";
import { groupLabel } from "@/lib/labels";
import { formatPrice } from "@/lib/pricing";
import type { Product } from "@/types";
import { useBag } from "@/stores/bag";
import { addedToBag } from "./addedToBag";
import SaveButton from "./SaveButton";
import Swatches from "./Swatches";

const ProductCard = ({ product, showColors }: { product: Product; showColors: string[] }) => {
  const [color, setColor] = useState(
    () => product.colors.find(({ id }) => showColors.includes(id)) ?? product.colors[0],
  );
  const [choosing, setChoosing] = useState(false);
  const add = useBag((state) => state.add);
  const sizes = product.sizes.filter((size) => leftOf(product, color.id, size));

  const quickAdd = (size: string) => {
    add({ id: product.id, size, color: color.id, quantity: 1 });
    addedToBag(product, color, size);
    setChoosing(false);
  };

  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-cloud">
        <Link href={`/products/${product.id}?color=${color.id}`}>
          <Image
            src={color.image}
            alt={`${product.name} in ${color.name}`}
            fill
            sizes="(min-width: 1024px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <SaveButton product={product} className="absolute top-1 right-1 sm:top-2 sm:right-2" />
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <Swatches
          label={`Colours for ${product.name}`}
          colors={product.colors}
          selected={color.id}
          onSelect={setColor}
        />
        <h3 className="mt-2 font-medium">
          <Link href={`/products/${product.id}?color=${color.id}`}>{product.name}</Link>
        </h3>
        <p className="text-sm text-mute">{groupLabel(product.category, product.departments)}</p>
        <p className="mt-1.5 font-medium">{formatPrice(product.price)}</p>
        <div className="mt-3">
          {choosing ? (
            <div role="group" aria-label={`Add ${product.name} in size`} className="flex flex-wrap gap-1.5">
              {sizes.map((size, index) => (
                <button
                  key={size}
                  autoFocus={index === 0}
                  onClick={() => quickAdd(size)}
                  className="grid h-11 min-w-11 place-items-center rounded-lg border border-hairline px-2 text-sm font-medium hover:border-ink hover:bg-ink hover:text-white"
                >
                  {size}
                </button>
              ))}
            </div>
          ) : (
            <button
              onClick={() => (product.sizes.length === 1 ? quickAdd(sizes[0]) : setChoosing(true))}
              disabled={!sizes.length}
              aria-label={sizes.length ? `Quick add ${product.name}` : undefined}
              className="btn btn-soft min-h-11 px-5 text-sm"
            >
              {sizes.length ? "Quick add" : "Sold out"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
