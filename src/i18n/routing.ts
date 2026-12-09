import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // Supported locales. pt-BR is the default (no prefix thanks to `as-needed`).
  locales: ["pt-BR", "en", "es", "fr"],
  defaultLocale: "pt-BR",
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];

export const localeNames: Record<string, string> = {
  "pt-BR": "Português (BR)",
  en: "English",
  es: "Español",
  fr: "Français",
};
