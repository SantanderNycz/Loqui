import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { LinkButton } from "@/components/ui/button";
import { PlansPreview } from "@/components/plans-preview";
import { Reveal } from "@/components/reveal";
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
              "radial-gradient(55% 45% at 72% 10%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%)",
          }}
        />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="text-center lg:text-left">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-gold">
              {t("heroEyebrow")}
            </p>
            <h1
              className="text-balance text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("heroTitle")}
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-text-muted lg:mx-0">
              {t("heroSubtitle")}
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <LinkButton href="/register" size="lg" variant="primary">
                {t("heroCtaPrimary")}
              </LinkButton>
              <LinkButton href="/pricing" size="lg" variant="outline">
                {t("heroCtaSecondary")}
              </LinkButton>
            </div>
          </div>

          {/* Decorative floating covers */}
          <div
            aria-hidden="true"
            className="relative mx-auto hidden h-[360px] w-full max-w-sm lg:block"
          >
            <HeroCover
              title="Odyssey"
              className="left-6 top-4 h-[300px] w-[200px] rotate-[-8deg]"
              rot="-8deg"
              from="#123a33"
              to="#07201c"
              delay="0s"
            />
            <HeroCover
              title="Saga"
              className="right-4 top-12 h-[280px] w-[188px] rotate-[7deg]"
              rot="7deg"
              from="#0e3a26"
              to="#061a10"
              delay="1.2s"
            />
            <HeroCover
              title="Lumen"
              className="left-1/2 top-24 h-[260px] w-[176px] -translate-x-1/2 rotate-[1deg]"
              rot="1deg"
              from="#223a16"
              to="#0e2109"
              delay="0.6s"
            />
          </div>
        </div>
      </section>

      {/* Formats */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal>
          <SectionHeading
            title={t("formatsTitle")}
            subtitle={t("formatsSubtitle")}
          />
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {(
            [
              { key: "txt", label: "TXT" },
              { key: "epub", label: "EPUB" },
              { key: "pdf", label: "PDF" },
            ] as const
          ).map((f, i) => (
            <Reveal key={f.key} delay={i * 90}>
              <div className="group h-full rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/60 hover:shadow-xl">
                <span className="inline-flex items-center rounded-lg bg-surface-2 px-2.5 py-1 font-display text-sm font-bold text-accent">
                  {f.label}
                </span>
                <p className="mt-3 text-sm text-text-muted">{tf(f.key)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal>
          <SectionHeading title={t("stepsTitle")} subtitle={t("stepsSubtitle")} />
        </Reveal>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n, i) => (
            <Reveal as="li" key={n} delay={i * 110}>
              <div className="relative h-full rounded-2xl border border-border bg-surface p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-display text-xl font-semibold text-accent-contrast">
                  {n}
                </span>
                <h3 className="mt-4 text-lg font-semibold">
                  {t(`step${n}Title`)}
                </h3>
                <p className="mt-2 text-sm text-text-muted">
                  {t(`step${n}Body`)}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal>
          <SectionHeading title={t("featuresTitle")} />
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n, i) => (
            <Reveal key={n} delay={(i % 2) * 90}>
              <div
                className={cn(
                  "h-full rounded-2xl border border-border bg-surface p-6",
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
            </Reveal>
          ))}
        </div>
      </section>

      {/* Plans */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal>
          <SectionHeading title={t("plansTitle")} subtitle={t("plansSubtitle")} />
        </Reveal>
        <Reveal className="mt-8">
          <PlansPreview />
        </Reveal>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-16 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 opacity-70"
              style={{
                background:
                  "radial-gradient(50% 80% at 50% 120%, color-mix(in srgb, var(--gold) 16%, transparent), transparent 70%)",
              }}
            />
            <h2
              className="mx-auto max-w-2xl text-4xl font-medium tracking-tight sm:text-5xl"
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
        </Reveal>
      </section>
    </>
  );
}

function HeroCover({
  title,
  className,
  rot,
  from,
  to,
  delay,
}: {
  title: string;
  className: string;
  rot: string;
  from: string;
  to: string;
  delay: string;
}) {
  return (
    <div
      className={cn(
        "float-slow absolute overflow-hidden rounded-2xl border border-white/10 shadow-2xl",
        className,
      )}
      style={
        {
          background: `linear-gradient(150deg, ${from}, ${to})`,
          "--rot": rot,
          animationDelay: delay,
        } as React.CSSProperties
      }
    >
      <div className="absolute inset-y-0 left-0 w-2 bg-black/30" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 80% 0%, rgba(255,255,255,0.12), transparent 55%)",
        }}
      />
      <div className="absolute bottom-5 left-5 right-4">
        <div className="mb-2 h-px w-8 bg-gold" />
        <p
          className="text-2xl text-white"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </p>
      </div>
    </div>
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
        className="text-3xl font-medium tracking-tight sm:text-4xl"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-text-muted">{subtitle}</p>}
    </div>
  );
}
