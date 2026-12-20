"use client";

import React from "react";
import { CalendarCheck2, Clock } from "lucide-react";

const TOTAL_COOLDOWN_DAYS = 120;

function formatDhakaDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date(iso));
}

export function EligibilityCooldownCard({
  lastDonationDate,
  nextEligibleDate,
}: {
  lastDonationDate?: string | null;
  nextEligibleDate?: string | null;
}) {
  if (!lastDonationDate || !nextEligibleDate) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <CalendarCheck2 className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              120-Day Recovery &amp; Availability Tracker
            </p>
            <p className="mt-0.5 text-sm font-bold text-emerald-950">
              Minimum waiting period completed. Please pass a blood bank health screening before
              donating again.
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              No previous donation recorded. Standard whole-blood waiting interval in Bangladesh is
              120 days (4 months).
            </p>
          </div>
        </div>
      </div>
    );
  }

  const next = new Date(nextEligibleDate);
  const now = new Date();
  const diffDays = Math.max(0, Math.ceil((next.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  const isEligible = diffDays === 0;
  const elapsedDays = Math.max(
    0,
    Math.min(TOTAL_COOLDOWN_DAYS, TOTAL_COOLDOWN_DAYS - diffDays)
  );
  const progressPct = Math.round((elapsedDays / TOTAL_COOLDOWN_DAYS) * 100);

  return (
    <div
      className={
        isEligible
          ? "rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
          : "rounded-2xl border border-amber-200 bg-amber-50 p-5"
      }
    >
      <div className="flex items-start gap-4">
        <span
          className={
            isEligible
              ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white"
              : "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white"
          }
        >
          {isEligible ? <CalendarCheck2 className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
        </span>
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              120-Day Recovery &amp; Availability Tracker
            </p>
            <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
              {progressPct}% Complete
            </span>
          </div>

          <p className="mt-1 text-sm font-bold text-slate-900">
            {isEligible
              ? "Minimum waiting period completed. Please pass a blood bank health screening before donating again."
              : `${diffDays} days remaining`}
          </p>

          <p className="mt-1 text-xs text-slate-700">
            Last Donation Date: <strong>{formatDhakaDate(lastDonationDate)}</strong> · Your next
            estimated donation date: <strong>{formatDhakaDate(nextEligibleDate)}</strong>
          </p>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/80">
            <div
              className={
                isEligible
                  ? "h-full rounded-full bg-emerald-600 transition-all"
                  : "h-full rounded-full bg-amber-500 transition-all"
              }
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Estimated minimum waiting-period indicator only — not a medical clearance or guarantee
            of eligibility.
          </p>
        </div>
      </div>
    </div>
  );
}
