import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getSession } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (await getSession()) redirect({ href: "/library", locale });

  const t = await getTranslations("auth");

  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-border bg-surface p-7 sm:p-9">
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {t("registerTitle")}
        </h1>
        <p className="mt-2 mb-7 text-sm text-text-muted">
          {t("registerSubtitle")}
        </p>
        <AuthForm mode="register" />
      </div>
    </section>
  );
}
