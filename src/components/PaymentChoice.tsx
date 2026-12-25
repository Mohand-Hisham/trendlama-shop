const WAYS = [
  { id: "stripe", label: "Card with Stripe" },
  { id: "demo", label: "Demo card" },
] as const;

export type PayWith = (typeof WAYS)[number]["id"];

type Props = { value: PayWith; onChange: (way: PayWith) => void };

const PaymentChoice = ({ value, onChange }: Props) => (
  <fieldset className="mt-8">
    <legend className="text-xl font-medium">How do you want to pay?</legend>
    <div className="mt-4 flex flex-wrap gap-2">
      {WAYS.map(({ id, label }) => (
        <label
          key={id}
          className="chip relative min-h-11 cursor-pointer px-5 text-base has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
        >
          <input
            type="radio"
            name="pay-with"
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
    </div>
  </fieldset>
);

export default PaymentChoice;
