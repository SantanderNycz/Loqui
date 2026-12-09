import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";

export function Footer() {
  const t = useTranslations();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-border bg-surface/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-sm text-text-muted">{t("footer.tagline")}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/" className="text-text-muted hover:text-text">
            {t("nav.home")}
          </Link>
          <Link href="/library" className="text-text-muted hover:text-text">
            {t("nav.library")}
          </Link>
          <Link href="/pricing" className="text-text-muted hover:text-text">
            {t("nav.pricing")}
          </Link>
        </nav>
      </div>
      <div className="border-t border-border/60 px-4 py-4 text-center text-xs text-text-muted sm:px-6">
        © {year} Loqui · {t("footer.madeWith")}
      </div>
    </footer>
  );
}
