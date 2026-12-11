import { cn } from "@/lib/cn";
import type { BookRecord } from "@/lib/types";

// On-brand cover gradients (deep green / teal / gold tones). Chosen by title hash
// so every book gets a stable, distinct cover without needing artwork.
const THEMES = [
  { from: "#0e3a26", to: "#061a10", accent: "#d4af37" },
  { from: "#123a33", to: "#07201c", accent: "#e4c766" },
  { from: "#1a3b1e", to: "#0a1f0e", accent: "#cdb24a" },
  { from: "#0c3330", to: "#05201e", accent: "#9fd8b0" },
  { from: "#223a16", to: "#0e2109", accent: "#d4af37" },
  { from: "#0f2f3a", to: "#07181f", accent: "#7fc8a0" },
];

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function BookCover({
  book,
  className,
  interactive = false,
}: {
  book: BookRecord;
  className?: string;
  interactive?: boolean;
}) {
  const theme = THEMES[hash(book.title) % THEMES.length];
  const percent =
    book.chapterCount > 0
      ? Math.min(100, Math.round((book.currentChapter / book.chapterCount) * 100))
      : 0;

  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col overflow-hidden rounded-[14px] border border-white/10 shadow-2xl",
        className,
      )}
      style={{
        background: `linear-gradient(150deg, ${theme.from}, ${theme.to})`,
      }}
    >
      {/* Spine */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[10px]"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.45), rgba(255,255,255,0.06) 60%, rgba(0,0,0,0.25))",
          boxShadow: `inset -1px 0 0 ${theme.accent}55`,
        }}
      />
      {/* Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 80% 0%, rgba(255,255,255,0.10), transparent 55%)",
        }}
      />

      <div className="relative flex h-full flex-col p-5 pl-6">
        <span
          className="w-fit rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ color: theme.accent, background: "rgba(0,0,0,0.25)" }}
        >
          {book.format}
        </span>

        <div className="mt-auto">
          <div
            aria-hidden="true"
            className="mb-3 h-px w-10"
            style={{ background: theme.accent }}
          />
          <h3
            className={cn(
              "font-display leading-tight text-white",
              interactive ? "text-[1.6rem]" : "text-xl",
            )}
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="line-clamp-4">{book.title}</span>
          </h3>
          {book.author && (
            <p className="mt-1.5 text-xs italic text-white/70">{book.author}</p>
          )}
          {percent > 0 && (
            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-black/30">
              <div
                className="h-full rounded-full"
                style={{ width: `${percent}%`, background: theme.accent }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
