import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { LinkButton } from "@/components/ui/button";
import { PlansPreview } from "@/components/plans-preview";
import { cn } from "@/lib/cn";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Landing />;
}

function Landing() {
  const t = useTranslations("landing");
  const tf = useTranslations("formats");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 70%)",
          }}
        />
        <div className="mx-auto max-w-4xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-28">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-gold">
            {t("heroEyebrow")}
          </p>
          <h1
            className="mx-auto max-w-3xl text-balance text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {t("heroTitle")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-text-muted">
            {t("heroSubtitle")}
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <LinkButton href="/register" size="lg" variant="primary">
              {t("heroCtaPrimary")}
            </LinkButton>
            <LinkButton href="/pricing" size="lg" variant="outline">
              {t("heroCtaSecondary")}
            </LinkButton>
          </div>
        </div>
      </section>

      {/* Formats */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading title={t("formatsTitle")} subtitle={t("formatsSubtitle")} />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {(
            [
              { key: "txt", label: "TXT" },
              { key: "epub", label: "EPUB" },
              { key: "pdf", label: "PDF" },
            ] as const
          ).map((f) => (
            <div
              key={f.key}
              className="rounded-2xl border border-border bg-surface p-6 transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="inline-flex items-center rounded-lg bg-surface-2 px-2.5 py-1 font-display text-sm font-bold text-accent">
                {f.label}
              </span>
              <p className="mt-3 text-sm text-text-muted">{tf(f.key)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading title={t("stepsTitle")} subtitle={t("stepsSubtitle")} />
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <li
              key={n}
              className="relative rounded-2xl border border-border bg-surface p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-display text-lg font-bold text-accent-contrast">
                {n}
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                {t(`step${n}Title`)}
              </h3>
              <p className="mt-2 text-sm text-text-muted">{t(`step${n}Body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading title={t("featuresTitle")} />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className={cn(
                "rounded-2xl border border-border bg-surface p-6",
                "transition-colors hover:border-accent/60",
              )}
            >
              <h3 className="text-lg font-semibold text-accent">
                {t(`feature${n}Title`)}
              </h3>
              <p className="mt-2 text-sm text-text-muted">
                {t(`feature${n}Body`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Plans */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading title={t("plansTitle")} subtitle={t("plansSubtitle")} />
        <div className="mt-8">
          <PlansPreview />
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-14 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-70"
            style={{
              background:
                "radial-gradient(50% 80% at 50% 120%, color-mix(in srgb, var(--gold) 16%, transparent), transparent 70%)",
            }}
          />
          <h2
            className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {t("finalCtaTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-text-muted">
            {t("finalCtaBody")}
          </p>
          <div className="mt-8">
            <LinkButton href="/register" size="lg" variant="gold">
              {t("finalCtaButton")}
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2
        className="text-2xl font-bold tracking-tight sm:text-3xl"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-text-muted">{subtitle}</p>}
    </div>
  );
}
