"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/types";

const QuantityStepper = ({
  value,
  onChange,
  label,
  max = MAX_QUANTITY,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  /** The most there is of it. */
  max?: number;
}) => (
  <div
    role="group"
    aria-label={`Quantity of ${label}`}
    className="inline-flex items-center rounded-full border border-hairline"
  >
    <button
      aria-label="Decrease quantity"
      disabled={value <= 1}
      onClick={() => onChange(value - 1)}
      className="grid size-11 place-items-center rounded-full hover:bg-neutral-100 disabled:opacity-30"
    >
      <Minus className="size-4" aria-hidden />
    </button>
    <span className="min-w-6 text-center font-medium tabular-nums" aria-live="polite">
      {value}
    </span>
    <button
      aria-label="Increase quantity"
      disabled={value >= max}
      onClick={() => onChange(value + 1)}
      className="grid size-11 place-items-center rounded-full hover:bg-neutral-100 disabled:opacity-30"
    >
      <Plus className="size-4" aria-hidden />
    </button>
  </div>
);

export default QuantityStepper;
