"use client";

import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button, buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { BookRecord } from "@/lib/types";
import { BookCover } from "./book-cover";

const SPACING = 136; // horizontal px between neighbouring covers
const COVER_W = 210;
const COVER_H = 320;
const MAX_VISIBLE = 3;

export function BookCarousel({
  books,
  onDeleted,
}: {
  books: BookRecord[];
  onDeleted: (id: string) => void;
}) {
  const t = useTranslations("library");
  const tc = useTranslations("common");
  const router = useRouter();

  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0); // live drag offset in px (0 when idle)
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const dragState = useRef<{ startX: number; moved: boolean } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const clamp = useCallback(
    (i: number) => Math.max(0, Math.min(books.length - 1, i)),
    [books.length],
  );

  // Fractional position for fluid dragging.
  const pos = active - drag / SPACING;

  function onPointerDown(e: ReactPointerEvent) {
    dragState.current = { startX: e.clientX, moved: false };
    stageRef.current?.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: ReactPointerEvent) {
    if (!dragState.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 4) dragState.current.moved = true;
    setDrag(dx);
  }
  function endDrag(e: ReactPointerEvent) {
    if (!dragState.current) return;
    const dx = e.clientX - dragState.current.startX;
    stageRef.current?.releasePointerCapture?.(e.pointerId);
    dragState.current = null;
    setActive((a) => clamp(a - Math.round(dx / SPACING)));
    setDrag(0);
  }

  function onWheel(e: React.WheelEvent) {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 8) return;
    setActive((a) => clamp(a + (delta > 0 ? 1 : -1)));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActive((a) => clamp(a + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActive((a) => clamp(a - 1));
    } else if (e.key === "Enter") {
      router.push(`/reader/${books[active].id}`);
    }
  }

  async function remove(id: string) {
    setDeleting(true);
    const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
    if (res.ok) {
      onDeleted(id);
      setConfirming(null);
      setActive((a) => clamp(a > 0 ? a - 1 : 0));
    }
    setDeleting(false);
  }

  const current = books[clamp(active)];

  return (
    <div className="select-none">
      {/* Stage */}
      <div
        ref={stageRef}
        role="listbox"
        aria-label={t("title")}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={onWheel}
        onKeyDown={onKeyDown}
        className="relative mx-auto flex h-[380px] max-w-full touch-pan-y items-center justify-center overflow-hidden outline-none"
        style={{ perspective: "1600px", cursor: drag ? "grabbing" : "grab" }}
      >
        {books.map((book, i) => {
          const offset = i - pos;
          const abs = Math.abs(offset);
          const hidden = abs > MAX_VISIBLE + 0.5;
          const isActive = i === active;
          const clampedRot = Math.max(-1, Math.min(1, offset));
          return (
            <button
              key={book.id}
              role="option"
              aria-selected={isActive}
              aria-label={book.title}
              tabIndex={-1}
              onClick={() => {
                if (dragState.current?.moved) return;
                if (i === active) router.push(`/reader/${book.id}`);
                else setActive(i);
              }}
              className="absolute left-1/2 top-1/2 origin-center rounded-[14px] focus:outline-none"
              style={{
                width: COVER_W,
                height: COVER_H,
                transform: `translate(-50%, -50%) translateX(${offset * SPACING}px) translateZ(${-abs * 160}px) rotateY(${clampedRot * -34 - (offset - clampedRot) * 4}deg) scale(${isActive ? 1 : 0.9})`,
                opacity: hidden ? 0 : 1 - Math.min(abs, MAX_VISIBLE) * 0.16,
                zIndex: 100 - Math.round(abs),
                transition: drag
                  ? "none"
                  : "transform 0.5s cubic-bezier(0.22,1,0.36,1), opacity 0.4s ease",
                pointerEvents: hidden ? "none" : "auto",
                cursor: isActive ? "pointer" : "pointer",
              }}
            >
              <BookCover book={book} interactive />
              {!isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[14px] bg-black/40"
                  style={{ transition: "opacity 0.4s ease" }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Details + controls */}
      <div className="mx-auto mt-6 max-w-xl text-center">
        <div className="flex items-center justify-center gap-4">
          <IconArrow
            dir="left"
            label={t("title")}
            disabled={active <= 0}
            onClick={() => setActive((a) => clamp(a - 1))}
          />
          <div className="min-w-0 flex-1">
            <h3
              className="truncate text-xl font-semibold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {current?.title}
            </h3>
            <p className="mt-0.5 text-sm text-text-muted">
              {current?.author ? `${current.author} · ` : ""}
              {t("chapters", { count: current?.chapterCount ?? 0 })}
            </p>
          </div>
          <IconArrow
            dir="right"
            label={t("title")}
            disabled={active >= books.length - 1}
            onClick={() => setActive((a) => clamp(a + 1))}
          />
        </div>

        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            onClick={() => router.push(`/reader/${current.id}`)}
            className={buttonClass("primary", "md")}
          >
            {t("openReader")}
          </button>
          <button
            onClick={() => setConfirming(current.id)}
            aria-label={t("deleteConfirmTitle")}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-text-muted hover:bg-surface-2 hover:text-red-400"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Dots */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
          {books.map((b, i) => (
            <button
              key={b.id}
              aria-label={b.title}
              onClick={() => setActive(i)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === active
                  ? "w-6 bg-accent"
                  : "w-1.5 bg-border hover:bg-text-muted",
              )}
            />
          ))}
        </div>
      </div>

      {/* Delete confirm */}
      {confirming && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => !deleting && setConfirming(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="font-display text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
              {t("deleteConfirmTitle")}
            </h4>
            <p className="mt-2 text-sm text-text-muted">
              {t("deleteConfirmBody")}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirming(null)} disabled={deleting}>
                {tc("cancel")}
              </Button>
              <Button
                variant="gold"
                onClick={() => remove(confirming)}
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

function IconArrow({
  dir,
  label,
  disabled,
  onClick,
}: {
  dir: "left" | "right";
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text transition-colors hover:border-accent hover:text-accent disabled:opacity-30 disabled:hover:border-border disabled:hover:text-text"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
