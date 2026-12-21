"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Droplet, Info, ShieldCheck } from "lucide-react";
import { BLOOD_GROUPS } from "@/data/bangladesh";
import { cn } from "@/lib/utils";

/**
 * Red-cell compatibility map: which recipient groups a donor group can donate to.
 * Mirrors the educational table on the Donation Guide page.
 */
const CAN_DONATE_TO: Record<string, string[]> = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

/**
 * Interactive blood-group compatibility widget for the Donation Guide.
 * Pick a donor group and compatible recipient groups highlight with a short
 * staggered pop; incompatible groups dim. No animation loop runs.
 */
export function CompatibilityWidget() {
  const [donor, setDonor] = useState<string>("O-");

  const compatible = useMemo(() => new Set(CAN_DONATE_TO[donor] ?? []), [donor]);
  const count = compatible.size;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700">
            Interactive check
          </p>
          <h3 className="mt-0.5 text-base font-bold text-slate-900">
            Which recipients can receive this donor&apos;s red cells?
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800 ring-1 ring-inset ring-rose-600/20">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Red cells only
        </span>
      </div>

      <fieldset className="mt-5">
        <legend className="text-xs font-semibold text-slate-600">1. Select the donor blood group</legend>
        <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {BLOOD_GROUPS.map((group) => {
            const selected = donor === group;
            return (
              <button
                key={group}
                type="button"
                aria-pressed={selected}
                onClick={() => setDonor(group)}
                className={cn(
                  "press inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-bold transition",
                  selected
                    ? "border-rose-600 bg-rose-700 text-white shadow-sm"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800"
                )}
              >
                <Droplet
                  className={cn("h-3 w-3", selected ? "fill-current" : "text-rose-600")}
                  aria-hidden="true"
                />
                {group}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5">
        <p className="text-xs font-semibold text-slate-600">
          2. Compatible recipient groups <span className="font-normal text-slate-400">(highlighted)</span>
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2" aria-live="polite">
          {BLOOD_GROUPS.map((recipient, idx) => {
            const ok = compatible.has(recipient);
            return (
              <span
                key={`${donor}-${recipient}`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                  ok
                    ? "animate-badge-pop border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                )}
                style={ok ? { animationDelay: `${idx * 35}ms` } : undefined}
              >
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                {recipient}
                {ok && <span className="sr-only">compatible</span>}
              </span>
            );
          })}
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
          <span>
            <strong className="text-slate-900">
              {donor} donor can give red cells to {count} of 8 groups
              {donor === "O-" ? " — the universal red-cell donor." : donor === "AB+" ? " — only AB+ recipients." : "."}
            </strong>{" "}
            Plasma and platelet compatibility differ, and hospitals always cross-match before
            transfusion.
          </span>
        </p>
      </div>
    </div>
  );
}
