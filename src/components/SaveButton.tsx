"use client";

import { Heart } from "lucide-react";
import { useMounted } from "@/stores/bag";
import { useSaved } from "@/stores/saved";
import type { Product } from "@/types";

const SaveButton = ({ product, className = "" }: { product: Product; className?: string }) => {
  const mounted = useMounted();
  const { ids, toggle } = useSaved();
  const saved = mounted && ids.includes(product.id);

  return (
    <button
      aria-label={`Save ${product.name}`}
      aria-pressed={saved}
      onClick={() => toggle(product.id)}
      className={`icon-btn hover:bg-white ${className}`}
    >
      <Heart className={`size-5 ${saved ? "fill-ink" : ""}`} aria-hidden />
    </button>
  );
};

export default SaveButton;
