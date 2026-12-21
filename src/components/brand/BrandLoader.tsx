import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

interface BrandLoaderProps {
  /** Visible, accessible status text. */
  label?: string;
  className?: string;
  /** Height utility for the container (defaults to full viewport). */
  heightClassName?: string;
  /** Compact variant for inline panels/cards. */
  compact?: boolean;
}

/**
 * Branded loading state: official HEMORELAY emblem inside a clean white tile
 * with a heartbeat pulse and expanding ring. Uses transform/opacity only and
 * is automatically calmed for visitors who prefer reduced motion.
 */
export function BrandLoader({
  label = "Loading HEMORELAY",
  className,
  heightClassName = "min-h-screen",
  compact = false,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 px-4 py-16",
        compact ? "py-10" : heightClassName,
        className
      )}
    >
      <span
        className={cn(
          "brand-plate relative flex items-center justify-center rounded-2xl border border-slate-200 shadow-sm",
          compact ? "h-14 w-14 p-2" : "h-16 w-16 p-2.5"
        )}
      >
        <span
          className="animate-ring absolute inset-0 rounded-2xl border-2 border-rose-500/40"
          aria-hidden="true"
        />
        <Logo
          variant="emblem"
          decorative
          priority
          className="animate-heartbeat h-full w-auto"
        />
      </span>
      <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-600">
        <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-rose-600" aria-hidden="true" />
        {label}
        <span
          className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-rose-600 [animation-delay:300ms]"
          aria-hidden="true"
        />
      </span>
    </div>
  );
}
