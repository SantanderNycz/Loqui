import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Reader } from "@/components/reader/reader";
import type { BookWithChapters, Chapter, BookFormat } from "@/lib/types";

// Map UI locale → a BCP-47 tag likely to match an installed voice.
const CONTENT_LANG: Record<string, string> = {
  "pt-BR": "pt-BR",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
};

export default async function ReaderPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const user = await getCurrentUser();
  if (!user) redirect({ href: "/login", locale });

  const record = await prisma.book.findFirst({
    where: { id, userId: user!.id },
  });
  if (!record) notFound();

  let chapters: Chapter[] = [];
  try {
    chapters = JSON.parse(record.chapters) as Chapter[];
  } catch {
    chapters = [];
  }
  if (!chapters.length) notFound();

  const book: BookWithChapters = {
    id: record.id,
    title: record.title,
    author: record.author,
    format: record.format as BookFormat,
    chapterCount: record.chapterCount,
    currentChapter: record.currentChapter,
    currentSentence: record.currentSentence,
    createdAt: record.createdAt.toISOString(),
    chapters,
  };

  return <Reader book={book} lang={CONTENT_LANG[locale] ?? locale} />;
}
