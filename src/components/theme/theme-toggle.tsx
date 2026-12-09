"use client";

import { useTranslations } from "next-intl";

export function ThemeToggle() {
  const t = useTranslations("nav");

  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("loqui-theme", isDark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("theme")}
      title={t("theme")}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-text-muted hover:bg-surface-2 hover:text-text transition-colors"
    >
      {/* Icon swaps via the `dark` class, so it always matches the live theme
          with no client state and no hydration mismatch. */}
      <svg
        className="hidden dark:block"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4.5" fill="var(--gold)" />
        <g stroke="var(--gold)" strokeWidth="1.6" strokeLinecap="round">
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />
        </g>
      </svg>
      <svg
        className="block dark:hidden"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5Z"
          fill="var(--accent-strong)"
        />
      </svg>
    </button>
  );
}
