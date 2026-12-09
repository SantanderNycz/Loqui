// Central plan & pricing configuration. Change values here only.

/** How many books a free-plan user may store. The 4th triggers the upgrade gate. */
export const FREE_BOOK_LIMIT = 3;

/** Max accepted upload size (applies to the raw file, client + server). */
export const MAX_UPLOAD_MB = 25;

/** Hard cap on stored characters per book, as a safety limit against abuse. */
export const MAX_BOOK_CHARS = 5_000_000;

export const PRICING = {
  currency: "EUR" as const,
  /** Monthly price, in the currency above. */
  monthly: 4.99,
  /** Yearly price, in the currency above. */
  yearly: 39.99,
};

/** Equivalent monthly cost of the yearly plan, for marketing copy. */
export const yearlyPerMonth = PRICING.yearly / 12;

export type PlanId = "free" | "pro";

export function formatPrice(amount: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: PRICING.currency,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
