import { z } from "zod";

const digits = (value: string) => value.replace(/\D/g, "");

export const formatCardNumber = (value: string) =>
  digits(value)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

export const formatExpiry = (value: string) => {
  const clean = digits(value).slice(0, 4);
  return clean.length > 2 ? `${clean.slice(0, 2)}/${clean.slice(2)}` : clean;
};

/** Luhn checksum: catches a mistyped digit before a payment provider would. */
export const isCardNumber = (value: string) => {
  const clean = digits(value);
  if (clean.length < 13 || clean.length > 19) return false;
  let sum = 0;
  [...clean].reverse().forEach((char, index) => {
    let n = Number(char);
    if (index % 2 === 1) n = n > 4 ? n * 2 - 9 : n * 2;
    sum += n;
  });
  return sum % 10 === 0;
};

export const isExpired = (value: string, now = new Date()) => {
  const [month, year] = value.split("/").map(Number);
  return new Date(2000 + year, month, 1) <= now;
};

export const cardSchema = z.object({
  holder: z.string().trim().min(2, "Enter the name on the card"),
  number: z.string().refine(isCardNumber, "Check the card number"),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use MM/YY")
    .refine((value) => !isExpired(value), "This card has expired"),
  cvc: z.string().regex(/^\d{3,4}$/, "Enter 3 or 4 digits"),
});

export type CardDetails = z.infer<typeof cardSchema>;

/** Stripe's public test card. It never charges anything. */
export const testCard = (): CardDetails => ({
  holder: "Test Shopper",
  number: "4242 4242 4242 4242",
  expiry: `12/${String((new Date().getFullYear() + 3) % 100).padStart(2, "0")}`,
  cvc: "123",
});
