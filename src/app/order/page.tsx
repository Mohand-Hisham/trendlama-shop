import type { Metadata } from "next";
import OrderPlaced from "@/components/OrderPlaced";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default function OrderPage() {
  return (
    <div className="wrap min-h-[60vh] py-12">
      <OrderPlaced />
    </div>
  );
}
