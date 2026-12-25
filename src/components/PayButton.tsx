import Link from "next/link";
import { formatPrice } from "@/lib/pricing";

type Props = {
  total: number;
  problem: string;
  busy: boolean;
  /** Not ready to be pressed yet. */
  waiting?: boolean;
};

/** The end of every way to pay: what went wrong, and the button with the total. */
const PayButton = ({ total, problem, busy, waiting }: Props) => (
  <>
    {problem && (
      <p role="alert" className="font-medium text-sale col-span-full">
        {problem}{" "}
        <Link href="/cart" className="text-ink underline underline-offset-4">
          Go to your bag
        </Link>
      </p>
    )}
    <button disabled={busy || waiting} className="btn btn-dark min-h-14 col-span-full">
      {busy ? "Placing your order…" : `Pay ${formatPrice(total)}`}
    </button>
  </>
);

export default PayButton;
