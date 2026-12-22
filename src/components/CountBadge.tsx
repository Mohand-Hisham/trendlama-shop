"use client";

import { useBag, useMounted } from "@/stores/bag";
import { useSaved } from "@/stores/saved";

const CountBadge = ({ of }: { of: "bag" | "saved" }) => {
  const mounted = useMounted();
  const bag = useBag((state) => state.lines.reduce((sum, line) => sum + line.quantity, 0));
  const saved = useSaved((state) => state.ids.length);
  const count = of === "bag" ? bag : saved;

  if (!mounted || count === 0) return null;
  return (
    <span className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-xs font-semibold">
      {count}
      <span className="sr-only">{count === 1 ? " item" : " items"}</span>
    </span>
  );
};

export default CountBadge;
