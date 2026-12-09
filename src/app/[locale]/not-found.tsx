import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  const t = useTranslations("errors");
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="font-display text-6xl font-bold text-accent">404</p>
      <h1 className="mt-4 text-2xl font-bold">{t("notFound")}</h1>
      <p className="mt-3 text-text-muted">{t("notFoundBody")}</p>
      <LinkButton href="/" className="mt-8">
        {t("goHome")}
      </LinkButton>
    </section>
  );
}
