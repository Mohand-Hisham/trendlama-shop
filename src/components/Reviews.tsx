"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { sendReview } from "@/lib/api";
import { useCheckout } from "@/stores/checkout";
import { type ReviewRequest, reviewRequestSchema, type Reviews as AllReviews } from "@/types";
import Field from "./Field";
import Stars from "./Stars";

const day = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(date),
  );

const Reviews = ({ product, reviews }: { product: number; reviews: AllReviews }) => {
  const [writing, setWriting] = useState(false);
  const [sent, setSent] = useState<AllReviews["list"]>([]);
  // The page may already have been made again with the new review in it.
  const list = [
    ...sent.filter((mine) => !reviews.list.some((other) => other.placedAt === mine.placedAt)),
    ...reviews.list,
  ];

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24 pt-20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <h2 id="reviews-title" className="text-2xl font-medium tracking-tight">
            Reviews
          </h2>
          <p className="mt-1 flex items-center gap-2 text-mute">
            {reviews.count > 0 ? (
              <>
                <Stars rating={reviews.average} /> {reviews.average} from {reviews.count}{" "}
                {reviews.count === 1 ? "review" : "reviews"}
              </>
            ) : list.length ? (
              "Thank you for the first review."
            ) : (
              "Nobody has reviewed this yet."
            )}
          </p>
        </div>
        {!writing && !sent.length && (
          <button onClick={() => setWriting(true)} className="btn btn-soft">
            Write a review
          </button>
        )}
      </div>
      {writing && (
        <ReviewForm
          product={product}
          onSent={(review) => {
            setSent([review]);
            setWriting(false);
          }}
        />
      )}
      <ul>
        {list.map((review) => (
          <li key={review.placedAt} className="border-b border-line py-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars rating={review.rating} />
              <span className="font-medium">{review.name}</span>
              <span className="text-sm text-mute">{day(review.placedAt)}</span>
            </div>
            <p className="mt-2 max-w-2xl leading-relaxed break-words">{review.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

const ReviewForm = ({
  product,
  onSent,
}: {
  product: number;
  onSent: (review: AllReviews["list"][number]) => void;
}) => {
  const order = useCheckout((state) => state.order);
  const mine = order?.lines.some(({ id }) => id === product) ? order : null;
  const [problem, setProblem] = useState("");
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitted, isSubmitting },
  } = useForm<ReviewRequest>({
    resolver: zodResolver(reviewRequestSchema),
    defaultValues: { number: mine?.number, email: mine?.delivery.email },
  });
  const rating = watch("rating") ?? 0;

  const send = async (review: ReviewRequest) => {
    setProblem("");
    const result = await sendReview(product, review);
    if ("problem" in result) setProblem(result.problem);
    else onSent(result.review);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(send)}
      className="grid max-w-2xl gap-5 border-b border-line py-8 sm:grid-cols-2"
    >
      <p className="text-mute sm:col-span-2">
        Reviews are only from people who ordered the product, so we need your order number. We show
        your first name.
      </p>
      <fieldset className="sm:col-span-2" aria-describedby={errors.rating && "rating-note"}>
        <legend className="mb-1.5 font-medium">Stars</legend>
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              className="grid size-11 cursor-pointer place-items-center rounded-full has-focus-visible:ring-2 has-focus-visible:ring-ink"
            >
              <input
                type="radio"
                value={star}
                className="sr-only"
                name="rating"
                // register() would give the form the text "4" instead of the number.
                onChange={() => setValue("rating", star, { shouldValidate: isSubmitted })}
              />
              <span className="sr-only">
                {star} {star === 1 ? "star" : "stars"}
              </span>
              <Star
                aria-hidden
                className={`size-7 ${star <= rating ? "fill-ink text-ink" : "text-mute"}`}
              />
            </label>
          ))}
        </div>
        {errors.rating && (
          <p id="rating-note" className="mt-1.5 text-sm font-medium text-sale">
            Choose a number of stars
          </p>
        )}
      </fieldset>
      <div className="sm:col-span-2">
        <label htmlFor="text" className="mb-1.5 block font-medium">
          Your review
        </label>
        <textarea
          id="text"
          rows={4}
          maxLength={500}
          className="field h-auto py-3"
          aria-invalid={!!errors.text}
          aria-describedby={errors.text && "text-note"}
          {...register("text")}
        />
        {errors.text && (
          <p id="text-note" className="mt-1.5 text-sm font-medium text-sale">
            {errors.text.message}
          </p>
        )}
      </div>
      <Field
        id="number"
        label="Order number"
        placeholder="TL-7K2M9QXA"
        autoComplete="off"
        error={errors.number?.message}
        {...register("number")}
      />
      <Field
        id="email"
        type="email"
        label="Email"
        hint="Not shown"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      {problem && (
        <p role="alert" className="font-medium text-sale sm:col-span-2">
          {problem}
        </p>
      )}
      <button disabled={isSubmitting} className="btn btn-dark sm:justify-self-start">
        {isSubmitting ? "Sending…" : "Send review"}
      </button>
    </form>
  );
};

export default Reviews;
