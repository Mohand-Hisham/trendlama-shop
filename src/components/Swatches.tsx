"use client";

import type { ProductColor } from "@/types";

const Swatches = ({
  label,
  colors,
  selected,
  onSelect,
}: {
  label: string;
  colors: ProductColor[];
  selected: string;
  onSelect: (color: ProductColor) => void;
}) => (
  <div role="group" aria-label={label} className="-ml-2 flex">
    {colors.map((color) => (
      <button
        key={color.id}
        aria-label={color.name}
        aria-pressed={selected === color.id}
        title={color.name}
        onClick={() => onSelect(color)}
        className="group/swatch grid size-9 place-items-center"
      >
        <span
          className="size-5 rounded-full border-2 border-white ring-1 ring-hairline group-aria-pressed/swatch:ring-2 group-aria-pressed/swatch:ring-ink"
          style={{ backgroundColor: color.hex }}
        />
      </button>
    ))}
  </div>
);

export default Swatches;
