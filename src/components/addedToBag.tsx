import Image from "next/image";
import Link from "next/link";
import { toast } from "react-toastify";
import type { Product, ProductColor } from "@/types";

export const addedToBag = (product: Product, color: ProductColor, size: string) =>
  toast(
    <div className="flex w-full items-center gap-3 text-sm text-ink">
      <Image src={color.image} alt="" width={48} height={60} className="bg-cloud" />
      <div className="flex-1">
        <p className="font-medium">Added to your bag</p>
        <p className="text-mute">
          {product.name}, {color.name}, {size}
        </p>
      </div>
      <Link href="/cart" className="py-2 font-medium underline underline-offset-4">
        View bag
      </Link>
    </div>,
  );
