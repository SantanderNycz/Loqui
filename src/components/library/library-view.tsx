"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button, LinkButton } from "@/components/ui/button";
import { UploadBook } from "@/components/upload/upload-book";
import { BookCarousel } from "./book-carousel";
import type { BookRecord } from "@/lib/types";

export function LibraryView({
  initialBooks,
  plan,
  limit,
}: {
  initialBooks: BookRecord[];
  plan: "free" | "pro";
  limit: number;
}) {
  const t = useTranslations("library");
  const tp = useTranslations("plans");
  const tc = useTranslations("common");
  const [books, setBooks] = useState<BookRecord[]>(initialBooks);
  const [showUpload, setShowUpload] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const atLimit = plan === "free" && books.length >= limit;

  function onAddClick() {
    if (atLimit) setShowUpgrade(true);
    else setShowUpload(true);
  }

  return (
    <section className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-24 -z-10 h-[420px]"
        style={{
          background:
            "radial-gradient(50% 60% at 50% 40%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)",
        }}
      />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="text-3xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {t("title")}
          </h1>
          <p className="mt-2 text-text-muted">{t("subtitle")}</p>
          {plan === "free" && (
            <p className="mt-2 text-sm text-gold">
              {t("usage", { used: books.length, limit })}
            </p>
          )}
        </div>
        <Button onClick={onAddClick}>+ {t("addBook")}</Button>
      </div>

      {showUpload && (
        <div className="mt-8">
          <UploadBook
            onSaved={(book) => {
              setBooks((prev) => [book, ...prev]);
              setShowUpload(false);
            }}
            onLimit={() => {
              setShowUpload(false);
              setShowUpgrade(true);
            }}
            onCancel={() => setShowUpload(false)}
          />
        </div>
      )}

      {books.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-border bg-surface/50 p-12 text-center">
          <p className="text-lg font-medium">{t("empty")}</p>
          <p className="mt-2 text-text-muted">{t("emptyCta")}</p>
          {!showUpload && (
            <Button className="mt-6" onClick={onAddClick}>
              + {t("addBook")}
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-6">
          <BookCarousel
            books={books}
            onDeleted={(id) =>
              setBooks((prev) => prev.filter((b) => b.id !== id))
            }
          />
        </div>
      )}

      {showUpgrade && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upgrade-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowUpgrade(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-gold/40 bg-surface p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="inline-flex rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">
              {tp("proName")}
            </span>
            <h2
              id="upgrade-title"
              className="mt-3 font-display text-xl font-bold"
            >
              {tp("upgradeTitle")}
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              {tp("upgradeBody", { limit })}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowUpgrade(false)}>
                {tc("cancel")}
              </Button>
              <LinkButton href="/pricing" variant="gold">
                {tp("upgradeButton")}
              </LinkButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
