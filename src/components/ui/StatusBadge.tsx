import React from "react";
import type { DonationStatus } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<DonationStatus, { label: string; className: string; dot: string }> = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-800 ring-amber-600/20",
    dot: "bg-amber-500",
  },
  inprogress: {
    label: "In Progress",
    className: "bg-sky-50 text-sky-800 ring-sky-600/20",
    dot: "bg-sky-500",
  },
  done: {
    label: "Done",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    dot: "bg-emerald-500",
  },
  canceled: {
    label: "Canceled",
    className: "bg-slate-100 text-slate-700 ring-slate-500/20",
    dot: "bg-slate-400",
  },
};

export function StatusBadge({ status, className }: { status: DonationStatus; className?: string }) {
  const config = STATUS_STYLE[status] ?? STATUS_STYLE.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
        config.className,
        className
      )}
    >
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        {status === "inprogress" && (
          <span className={cn("animate-ring absolute inset-0 rounded-full", config.dot)} />
        )}
        <span
          className={cn(
            "relative h-1.5 w-1.5 rounded-full",
            config.dot,
            status === "inprogress" && "animate-soft-pulse"
          )}
        />
      </span>
      {config.label}
    </span>
  );
}
