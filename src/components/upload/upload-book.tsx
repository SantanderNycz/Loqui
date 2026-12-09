"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { MAX_UPLOAD_MB } from "@/lib/plans";
import { parseFile, sanitizeParsedBook, ParseError } from "@/lib/parse";
import type { ParsedBook, BookRecord } from "@/lib/types";
import { cn } from "@/lib/cn";

type Status = "idle" | "parsing" | "ready" | "saving";

export function UploadBook({
  onSaved,
  onLimit,
  onCancel,
}: {
  onSaved: (book: BookRecord) => void;
  onLimit: () => void;
  onCancel: () => void;
}) {
  const t = useTranslations("upload");
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [parsed, setParsed] = useState<ParsedBook | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setStatus("parsing");
    setProgress(0);
    try {
      const result = await parseFile(file, setProgress);
      const clean = sanitizeParsedBook(result);
      if (!clean.chapters.length) throw new ParseError("empty");
      setParsed(clean);
      setTitle(clean.title);
      setStatus("ready");
    } catch (err) {
      setStatus("idle");
      setParsed(null);
      if (err instanceof ParseError) {
        if (err.code === "type") setError(t("errorType"));
        else if (err.code === "size")
          setError(t("errorSize", { size: MAX_UPLOAD_MB }));
        else if (err.code === "empty") setError(t("errorEmpty"));
        else setError(t("errorParse"));
      } else {
        setError(t("errorParse"));
      }
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  async function save() {
    if (!parsed) return;
    setStatus("saving");
    setError(null);
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || parsed.title,
          author: parsed.author,
          format: parsed.format,
          chapters: parsed.chapters,
        }),
      });

      if (res.status === 403) {
        onLimit();
        return;
      }
      if (!res.ok) throw new Error("save failed");

      const data = (await res.json()) as { id: string };
      onSaved({
        id: data.id,
        title: title.trim() || parsed.title,
        author: parsed.author ?? null,
        format: parsed.format,
        chapterCount: parsed.chapters.length,
        currentChapter: 0,
        currentSentence: 0,
        createdAt: new Date().toISOString(),
      });
    } catch {
      setStatus("ready");
      setError(t("errorParse"));
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h2 className="font-display text-lg font-bold">{t("title")}</h2>

      {status === "idle" || status === "parsing" ? (
        <div className="mt-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={t("dropzone")}
            aria-busy={status === "parsing"}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition-colors",
              dragging
                ? "border-accent bg-accent/5"
                : "border-border hover:border-accent/60",
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".txt,.epub,.pdf,text/plain,application/epub+zip,application/pdf"
              className="sr-only"
              onChange={onInputChange}
            />
            {status === "parsing" ? (
              <>
                <Spinner />
                <p className="text-sm text-text-muted">
                  {parsed === null && progress > 0
                    ? t("parsingPdf", { percent: progress })
                    : t("parsing")}
                </p>
              </>
            ) : (
              <>
                <UploadIcon />
                <p className="font-medium">{t("dropzone")}</p>
                <p className="text-xs text-text-muted">
                  {t("accepted", { size: MAX_UPLOAD_MB })}
                </p>
              </>
            )}
          </div>
        </div>
      ) : null}

      {status === "ready" || status === "saving" ? (
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="book-title" className="mb-1.5 block text-sm font-medium">
              {t("titleLabel")}
            </label>
            <input
              id="book-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("titlePlaceholder")}
              className="h-11 w-full rounded-xl border border-border bg-bg px-3.5"
            />
          </div>
          <p className="text-sm text-accent">
            {t("detected", { count: parsed?.chapters.length ?? 0 })}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={save} disabled={status === "saving"}>
              {status === "saving" ? t("saving") : t("save")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setParsed(null);
                setStatus("idle");
              }}
              disabled={status === "saving"}
            >
              {t("choose")}
            </Button>
          </div>
        </div>
      ) : null}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <div className="mt-5 border-t border-border pt-4 text-right">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          ✕
        </Button>
      </div>
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-accent">
      <path d="M12 16V4m0 0L8 8m4-4 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="h-7 w-7 animate-spin text-accent" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.2" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
