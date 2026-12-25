import type { Appearance, Stripe, StripeElementsOptions } from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js/pure";

let loading: Promise<Stripe | null> | undefined;

/** Gets Stripe the first time someone wants to pay with it, so other pages don't load it. */
export const getStripe = (key: string) =>
  (loading ??= loadStripe(key, {
    // The badge that Stripe floats over the page in test mode.
    developerTools: { assistant: { enabled: false } },
  }).catch(() => {
    // Blocked or offline. Forget it, so the next try starts again.
    loading = undefined;
    return null;
  }));

/** Stripe's fields live in a frame that can't see the fonts of the shop. */
export const fonts: StripeElementsOptions["fonts"] = [
  { cssSrc: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap" },
];

/** Makes Stripe's fields look like <Field>. The frame can't read globals.css, so keep them equal. */
export const appearance: Appearance = {
  theme: "stripe",
  labels: "above",
  variables: {
    fontFamily: "Inter, system-ui, sans-serif",
    fontSizeBase: "16px",
    colorPrimary: "#111111",
    colorBackground: "#ffffff",
    colorText: "#111111",
    colorTextSecondary: "#6b6b6d",
    colorTextPlaceholder: "#888888",
    colorDanger: "#d30005",
    borderRadius: "8px",
    gridRowSpacing: "20px",
    gridColumnSpacing: "20px",
  },
  rules: {
    ".Label": { fontSize: "16px", lineHeight: "24px", fontWeight: "500", marginBottom: "6px" },
    ".Input": {
      border: "1px solid #cacacb",
      boxShadow: "none",
      fontSize: "16px",
      lineHeight: "24px",
      padding: "11px 16px",
    },
    ".Input:focus": { borderColor: "#111111", boxShadow: "0 0 0 1px #111111", outline: "none" },
    ".Input--invalid": { borderColor: "#d30005", boxShadow: "none", color: "#111111" },
    ".Input--invalid:focus": { borderColor: "#d30005", boxShadow: "0 0 0 1px #d30005" },
    ".Error": { fontSize: "14px", lineHeight: "20px", fontWeight: "500", marginTop: "6px" },
  },
};
