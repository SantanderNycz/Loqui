import Image from "next/image";
import { cn } from "@/lib/cn";
import mark from "@/assets/logo-transp.png";

/**
 * Loqui logo: the green-and-gold Loki-style emblem (from src/assets) plus the
 * wordmark set in the display serif (EB Garamond).
 */
export function Logo({
  className,
  showWordmark = true,
  size = 34,
}: {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src={mark}
        alt="Loqui"
        priority
        style={{ height: size, width: "auto" }}
        className="select-none drop-shadow-[0_2px_8px_rgba(212,175,55,0.15)]"
      />
      {showWordmark && (
        <span
          className="text-[1.6rem] font-semibold leading-none tracking-wide"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Loqui
        </span>
      )}
    </span>
  );
}
