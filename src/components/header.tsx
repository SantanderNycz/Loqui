"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme/theme-toggle";
import { LocaleSwitcher } from "./locale-switcher";
import { buttonClass } from "./ui/button";
import { cn } from "@/lib/cn";

export interface HeaderUser {
  name: string | null;
  email: string;
}

export function Header({ user }: { user: HeaderUser | null }) {
  const t = useTranslations("nav");
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const navLinks = [
    { href: "/", label: t("home") },
    ...(user ? [{ href: "/library", label: t("library") }] : []),
    { href: "/pricing", label: t("pricing") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Loqui" className="shrink-0">
          <Logo />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {navLinks.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm transition-colors",
                  active
                    ? "text-accent"
                    : "text-text-muted hover:text-text",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LocaleSwitcher />
          <ThemeToggle />
          {user ? (
            <button
              onClick={logout}
              disabled={loggingOut}
              className={buttonClass("outline", "sm")}
            >
              {t("logout")}
            </button>
          ) : (
            <>
              <Link href="/login" className={buttonClass("ghost", "sm")}>
                {t("login")}
              </Link>
              <Link href="/register" className={buttonClass("primary", "sm")}>
                {t("register")}
              </Link>
            </>
          )}
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-text hover:bg-surface-2"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {open ? (
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-surface md:hidden">
          <nav
            aria-label="Mobile"
            className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4"
          >
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-text-muted hover:bg-surface-2 hover:text-text"
              >
                {l.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-border" />
            <div className="px-1">
              <LocaleSwitcher />
            </div>
            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <button
                  onClick={logout}
                  disabled={loggingOut}
                  className={buttonClass("outline", "md")}
                >
                  {t("logout")}
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className={buttonClass("outline", "md")}
                  >
                    {t("login")}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className={buttonClass("primary", "md")}
                  >
                    {t("register")}
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
