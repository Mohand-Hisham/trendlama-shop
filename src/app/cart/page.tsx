import type { Metadata } from "next";
import Bag from "@/components/Bag";

export const metadata: Metadata = { title: "Your bag" };

export default function CartPage() {
  return (
    <div className="wrap min-h-[60vh] py-10">
      <Bag />
    </div>
  );
}
