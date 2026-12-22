import type { Metadata } from "next";
import SavedItems from "@/components/SavedItems";

export const metadata: Metadata = { title: "Saved items" };

export default function SavedPage() {
  return (
    <div className="wrap min-h-[60vh] py-10">
      <SavedItems />
    </div>
  );
}
