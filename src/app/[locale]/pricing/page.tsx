import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth";
import { PlansPreview } from "@/components/plans-preview";
import type { PlanId } from "@/lib/plans";

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const user = await getCurrentUser();

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h1
          className="text-3xl font-bold tracking-tight sm:text-4xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {t("plansTitle")}
        </h1>
        <p className="mt-3 text-text-muted">{t("plansSubtitle")}</p>
      </div>
      <div className="mt-10">
        <PlansPreview currentPlan={user?.plan as PlanId | undefined} />
      </div>
    </section>
  );
}
