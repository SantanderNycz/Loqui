"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LinkButton, Button, buttonClass } from "./ui/button";
import {
  FREE_BOOK_LIMIT,
  PRICING,
  yearlyPerMonth,
  formatPrice,
} from "@/lib/plans";
import { cn } from "@/lib/cn";

export function PlansPreview({
  currentPlan,
}: {
  currentPlan?: "free" | "pro";
}) {
  const t = useTranslations("plans");
  const locale = useLocale();
  const [yearly, setYearly] = useState(true);
  const [notice, setNotice] = useState(false);

  const proPrice = yearly
    ? t("proYearly", { price: formatPrice(PRICING.yearly, locale) })
    : t("proMonthly", { price: formatPrice(PRICING.monthly, locale) });

  return (
    <div>
      {/* Billing toggle */}
      <div
        className="mx-auto mb-8 flex w-fit items-center gap-1 rounded-full border border-border bg-surface p-1"
        role="group"
        aria-label={t("billingMonthly") + " / " + t("billingYearly")}
      >
        <button
          type="button"
          aria-pressed={!yearly}
          onClick={() => setYearly(false)}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm transition-colors",
            !yearly ? "bg-accent text-accent-contrast" : "text-text-muted",
          )}
        >
          {t("billingMonthly")}
        </button>
        <button
          type="button"
          aria-pressed={yearly}
          onClick={() => setYearly(true)}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm transition-colors",
            yearly ? "bg-accent text-accent-contrast" : "text-text-muted",
          )}
        >
          {t("billingYearly")}
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Free */}
        <div className="flex flex-col rounded-3xl border border-border bg-surface p-7">
          <h3 className="font-display text-xl font-bold">{t("freeName")}</h3>
          <p className="mt-1 text-sm text-text-muted">{t("freeTagline")}</p>
          <div className="mt-5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold">{t("freePrice")}</span>
            <span className="text-sm text-text-muted">/ {t("freePeriod")}</span>
          </div>
          <ul className="mt-6 flex-1 space-y-3 text-sm">
            <Feature>{t("freeFeature1", { limit: FREE_BOOK_LIMIT })}</Feature>
            <Feature>{t("freeFeature2")}</Feature>
            <Feature>{t("freeFeature3")}</Feature>
            <Feature>{t("freeFeature4")}</Feature>
          </ul>
          <div className="mt-7">
            {currentPlan === "free" ? (
              <span className={cn(buttonClass("outline", "md"), "w-full")}>
                {t("currentPlan")}
              </span>
            ) : (
              <LinkButton
                href="/register"
                variant="outline"
                className="w-full"
              >
                {t("chooseFree")}
              </LinkButton>
            )}
          </div>
        </div>

        {/* Pro */}
        <div className="relative flex flex-col rounded-3xl border border-accent bg-surface p-7 shadow-[0_0_0_1px_var(--accent)]">
          <span className="absolute -top-3 right-6 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-[#1a1405]">
            {t("mostPopular")}
          </span>
          <h3 className="font-display text-xl font-bold text-accent">
            {t("proName")}
          </h3>
          <p className="mt-1 text-sm text-text-muted">{t("proTagline")}</p>
          <div className="mt-5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold">{proPrice}</span>
          </div>
          {yearly && (
            <p className="mt-1 text-xs text-gold">
              {t("proYearlyNote", {
                perMonth: formatPrice(yearlyPerMonth, locale),
              })}
            </p>
          )}
          <ul className="mt-6 flex-1 space-y-3 text-sm">
            <Feature>{t("proFeature1")}</Feature>
            <Feature>{t("proFeature2")}</Feature>
            <Feature>{t("proFeature3")}</Feature>
            <Feature>{t("proFeature4")}</Feature>
          </ul>
          <div className="mt-7">
            {currentPlan === "pro" ? (
              <span className={cn(buttonClass("primary", "md"), "w-full")}>
                {t("currentPlan")}
              </span>
            ) : (
              <Button
                variant="gold"
                className="w-full"
                onClick={() => setNotice(true)}
              >
                {t("choosePro")}
              </Button>
            )}
            {notice && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-surface-2 p-3 text-xs text-text-muted"
              >
                {t("notReady")}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <svg
        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="m5 10 3.5 3.5L15 7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-text-muted">{children}</span>
    </li>
  );
}
