import { cn } from "@/lib/cn";

/**
 * Loqui wordmark. The mark is a stylised leaf-horn (a nod to the grass-green +
 * gold, Loki-inspired identity). Wordmark is set in the display font (Orkney).
 */
export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M16 2C9 7 6 13 6 19a10 10 0 0 0 20 0c0-6-3-12-10-17Z"
          fill="var(--accent)"
          opacity="0.9"
        />
        <path
          d="M16 2C9 7 6 13 6 19c0 1 .1 2 .3 3C10 16 13 9 16 2Z"
          fill="var(--gold)"
        />
        <path
          d="M16 11c-3 3-4.5 6.5-4.5 9.5A4.5 4.5 0 0 0 16 25"
          stroke="var(--accent-contrast)"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.55"
          fill="none"
        />
      </svg>
      {showWordmark && (
        <span
          className="font-display text-xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Loqui
        </span>
      )}
    </span>
  );
}
