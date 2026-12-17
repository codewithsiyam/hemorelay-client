"use client";

import React from "react";
import { CalendarCheck2, Clock } from "lucide-react";

export function EligibilityCooldownCard({
  lastDonationDate,
  nextEligibleDate,
}: {
  lastDonationDate?: string | null;
  nextEligibleDate?: string | null;
}) {
  if (!lastDonationDate || !nextEligibleDate) {
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <CalendarCheck2 className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Donor Eligibility Status
          </p>
          <p className="mt-0.5 text-sm font-bold text-emerald-950">
            Eligible to Donate Now (No recent cooldown recorded)
          </p>
          <p className="text-xs text-emerald-700">
            Standard whole-blood donation interval is 90 days between donations.
          </p>
        </div>
      </div>
    );
  }

  const next = new Date(nextEligibleDate);
  const now = new Date();
  const diffDays = Math.ceil((next.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const isEligible = diffDays <= 0;

  return (
    <div
      className={
        isEligible
          ? "flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
          : "flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5"
      }
    >
      <span
        className={
          isEligible
            ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white"
            : "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white"
        }
      >
        {isEligible ? <CalendarCheck2 className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
          90-Day Donation Cooldown Tracker
        </p>
        <p className="mt-0.5 text-sm font-bold text-slate-900">
          {isEligible
            ? "You are eligible to donate again!"
            : `${diffDays} days remaining until next eligible donation`}
        </p>
        <p className="text-xs text-slate-600">
          Last completed donation: {new Date(lastDonationDate).toLocaleDateString()} · Next eligible:{" "}
          {next.toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}
