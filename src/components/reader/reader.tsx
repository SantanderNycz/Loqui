"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { BookWithChapters } from "@/lib/types";
import { useTTS } from "./use-tts";

const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2];

export function Reader({
  book,
  lang,
}: {
  book: BookWithChapters;
  lang: string;
}) {
  const t = useTranslations("reader");
  const tNav = useTranslations("nav");
  const [showChapters, setShowChapters] = useState(false);
  const activeRef = useRef<HTMLButtonElement | null>(null);

  const tts = useTTS({
    chapters: book.chapters,
    bookId: book.id,
    initialChapter: book.currentChapter,
    initialSentence: book.currentSentence,
    lang,
  });

  const current = book.chapters[tts.chapter];

  // Keep the active sentence in view while playing.
  useEffect(() => {
    if (tts.state === "playing") {
      activeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [tts.sentence, tts.chapter, tts.state]);

  if (!tts.supported) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <p className="rounded-2xl border border-gold/40 bg-surface p-6 text-center text-text-muted">
          {t("notSupported")}
        </p>
      </div>
    );
  }

  const statusLabel =
    tts.state === "playing"
      ? t("play")
      : tts.state === "paused"
        ? t("pause")
        : t("stop");

  return (
    <div className="mx-auto max-w-6xl px-4 pb-40 pt-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href="/library"
            className="text-sm text-text-muted hover:text-text"
          >
            ← {tNav("library")}
          </Link>
          <h1
            className="mt-1 truncate text-2xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {book.title}
          </h1>
          {book.author && (
            <p className="text-sm text-text-muted">{book.author}</p>
          )}
        </div>
        <button
          onClick={() => setShowChapters((v) => !v)}
          aria-expanded={showChapters}
          className="rounded-full border border-border bg-surface px-4 py-2 text-sm hover:border-accent lg:hidden"
        >
          {showChapters ? t("hideChapters") : t("showChapters")}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Chapter list */}
        <aside
          className={cn(
            "lg:block",
            showChapters ? "block" : "hidden",
          )}
          aria-label={t("chapters")}
        >
          <div className="sticky top-20 max-h-[70vh] overflow-y-auto rounded-2xl border border-border bg-surface p-2">
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
              {t("chapters")}
            </p>
            <ul className="space-y-0.5">
              {book.chapters.map((ch, i) => (
                <li key={i}>
                  <button
                    onClick={() => {
                      tts.jumpTo(i, 0);
                      setShowChapters(false);
                    }}
                    className={cn(
                      "w-full truncate rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      i === tts.chapter
                        ? "bg-accent/15 font-medium text-accent"
                        : "text-text-muted hover:bg-surface-2 hover:text-text",
                    )}
                  >
                    <span className="mr-1.5 text-xs opacity-60">{i + 1}.</span>
                    {ch.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Reading pane */}
        <article className="min-w-0">
          <h2 className="mb-4 text-lg font-semibold text-accent">
            {current?.title ?? t("chapter", { number: tts.chapter + 1 })}
          </h2>
          <p className="mb-6 text-sm text-text-muted">{t("clickToStart")}</p>
          <div className="space-y-1 text-lg leading-relaxed">
            {current?.sentences.map((s, i) => {
              const active = i === tts.sentence;
              return (
                <button
                  key={i}
                  ref={active ? activeRef : undefined}
                  onClick={() => tts.jumpTo(tts.chapter, i)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "cursor-pointer rounded px-0.5 text-left transition-colors hover:bg-surface-2",
                    active && "tts-active",
                  )}
                >
                  {s}{" "}
                </button>
              );
            })}
          </div>
        </article>
      </div>

      {/* aria-live status for screen readers */}
      <p aria-live="polite" className="sr-only">
        {t("nowPlaying")}: {statusLabel} — {current?.title}
      </p>

      {/* Controls */}
      <ReaderControls t={t} tts={tts} />
    </div>
  );
}

function ReaderControls({
  t,
  tts,
}: {
  t: ReturnType<typeof useTranslations>;
  tts: ReturnType<typeof useTTS>;
}) {
  const playing = tts.state === "playing";
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
        <div className="flex items-center gap-1.5">
          <IconButton label={t("prev")} onClick={tts.prev}>
            <path d="M18 6 8 12l10 6V6ZM6 6v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </IconButton>

          <button
            onClick={() => (playing ? tts.pause() : tts.play())}
            aria-label={playing ? t("pause") : t("play")}
            className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-contrast shadow hover:bg-accent-strong"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {playing ? (
                <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
              ) : (
                <path d="M8 5v14l11-7z" />
              )}
            </svg>
          </button>

          <IconButton label={t("stop")} onClick={tts.stop}>
            <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" />
          </IconButton>

          <IconButton label={t("next")} onClick={tts.next}>
            <path d="M6 6l10 6L6 18V6ZM18 6v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </IconButton>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-text-muted">{t("speed")}</span>
          <select
            value={tts.rate}
            onChange={(e) => tts.setRate(Number(e.target.value))}
            className="h-9 rounded-lg border border-border bg-surface px-2 text-sm"
          >
            {RATES.map((r) => (
              <option key={r} value={r}>
                {r}×
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-text-muted">{t("voice")}</span>
          <select
            value={tts.voiceId ?? ""}
            onChange={(e) => tts.setVoice(e.target.value)}
            disabled={tts.voices.length === 0}
            className="h-9 max-w-[180px] truncate rounded-lg border border-border bg-surface px-2 text-sm"
          >
            {tts.voices.length === 0 ? (
              <option value="">—</option>
            ) : (
              tts.voices.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.lang})
                </option>
              ))
            )}
          </select>
        </label>
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-text hover:bg-surface-2"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
