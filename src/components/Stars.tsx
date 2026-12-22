import { Star } from "lucide-react";

/** Five stars, filled up to the rating. */
const Stars = ({ rating }: { rating: number }) => (
  <span role="img" aria-label={`${rating} out of 5`} className="relative inline-flex">
    {[false, true].map((filled) => (
      <span
        key={String(filled)}
        aria-hidden
        className={filled ? "absolute inset-y-0 left-0 flex overflow-hidden" : "flex"}
        style={filled ? { width: `${rating * 20}%` } : undefined}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`size-4.5 shrink-0 ${filled ? "fill-ink text-ink" : "text-hairline"}`}
          />
        ))}
      </span>
    ))}
  </span>
);

export default Stars;
