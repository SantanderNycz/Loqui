"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button, buttonClass } from "@/components/ui/button";
import type { BookRecord } from "@/lib/types";
import { cn } from "@/lib/cn";

export function BookCard({
  book,
  onDeleted,
}: {
  book: BookRecord;
  onDeleted: (id: string) => void;
}) {
  const t = useTranslations("library");
  const tc = useTranslations("common");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const percent =
    book.chapterCount > 0
      ? Math.min(100, Math.round((book.currentChapter / book.chapterCount) * 100))
      : 0;

  async function remove() {
    setDeleting(true);
    const res = await fetch(`/api/books/${book.id}`, { method: "DELETE" });
    if (res.ok) onDeleted(book.id);
    else setDeleting(false);
  }

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent/50">
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center rounded-md bg-surface-2 px-2 py-0.5 font-display text-xs font-bold uppercase text-accent">
          {book.format}
        </span>
        <button
          type="button"
          aria-label={t("deleteConfirmTitle")}
          onClick={() => setConfirming(true)}
          className="rounded-full p-1.5 text-text-muted hover:bg-surface-2 hover:text-red-400"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <h3 className="mt-3 line-clamp-2 text-base font-semibold">{book.title}</h3>
      {book.author && (
        <p className="mt-0.5 text-sm text-text-muted">{book.author}</p>
      )}
      <p className="mt-1 text-xs text-text-muted">
        {t("chapters", { count: book.chapterCount })}
      </p>

      {percent > 0 && (
        <div className="mt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-text-muted">
            {t("progress", { percent })}
          </p>
        </div>
      )}

      <div className="mt-auto pt-5">
        <Link
          href={`/reader/${book.id}`}
          className={cn(buttonClass("primary", "sm"), "w-full")}
        >
          {t("openReader")}
        </Link>
      </div>

      {confirming && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`del-${book.id}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => !deleting && setConfirming(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 id={`del-${book.id}`} className="font-display text-lg font-bold">
              {t("deleteConfirmTitle")}
            </h4>
            <p className="mt-2 text-sm text-text-muted">
              {t("deleteConfirmBody")}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => setConfirming(false)}
                disabled={deleting}
              >
                {tc("cancel")}
              </Button>
              <Button
                variant="gold"
                onClick={remove}
                disabled={deleting}
                className="!bg-red-500 !text-white hover:!bg-red-600"
              >
                {tc("delete")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
