import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FREE_BOOK_LIMIT } from "@/lib/plans";
import { LibraryView } from "@/components/library/library-view";
import type { BookRecord } from "@/lib/types";

export default async function LibraryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await getCurrentUser();
  if (!user) redirect({ href: "/login", locale });

  const books = await prisma.book.findMany({
    where: { userId: user!.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      author: true,
      format: true,
      chapterCount: true,
      currentChapter: true,
      currentSentence: true,
      createdAt: true,
    },
  });

  const initialBooks: BookRecord[] = books.map((b) => ({
    id: b.id,
    title: b.title,
    author: b.author,
    format: b.format as BookRecord["format"],
    chapterCount: b.chapterCount,
    currentChapter: b.currentChapter,
    currentSentence: b.currentSentence,
    createdAt: b.createdAt.toISOString(),
  }));

  return (
    <LibraryView
      initialBooks={initialBooks}
      plan={(user!.plan as "free" | "pro") ?? "free"}
      limit={FREE_BOOK_LIMIT}
    />
  );
}
