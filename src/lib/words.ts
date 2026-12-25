const WORDS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "The email or password isn't right.",
  USER_ALREADY_EXISTS: "There is already an account with this email. Log in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "There is already an account with this email. Log in instead.",
  INVALID_PASSWORD: "That isn't your current password.",
  SESSION_EXPIRED: "For your safety, log out and in again first.",
  SESSION_NOT_FRESH: "For your safety, log out and in again first.",
  // These come back in the address after a visit to Google.
  account_not_linked:
    "You already have an account with this email. Log in with your password, then connect Google on your account page.",
  "email_doesn't_match": "That Google account has a different email. Choose the one you use here.",
  account_already_linked_to_different_user: "That Google account is used by another account here.",
  access_denied: "You closed Google before finishing. Try again when you're ready.",
};

export const STRIPE_OFF = "Stripe isn't available right now. Pay with the demo card instead.";

/** What went wrong, in words for shoppers. */
export const sayProblem = (code?: string, status?: number) => {
  if (status === 429) return "That was a lot of tries. Wait a few minutes and try again.";
  return (code && WORDS[code]) || "Something went wrong. Try again in a moment.";
};

/** Where to go after logging in. Only pages of this shop, never another site. */
export const safeNext = (next?: string | string[] | null) => {
  if (typeof next !== "string" || !next.startsWith("/")) return "/account";
  try {
    const url = new URL(next, "https://shop.invalid");
    return url.host === "shop.invalid" ? url.pathname + url.search : "/account";
  } catch {
    return "/account";
  }
};
