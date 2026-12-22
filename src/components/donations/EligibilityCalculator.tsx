"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  HeartPulse,
  Info,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { addDaysToDateString, cn, todayDhaka } from "@/lib/utils";

const COOLDOWN_DAYS = 120;

const HEALTH_FLAGS = [
  { key: "fever", label: "Fever, flu or active infection", full: "Fever, flu, or active infection right now" },
  { key: "pregnancy", label: "Pregnant or breastfeeding", full: "Pregnant, recently gave birth, or breastfeeding" },
  {
    key: "recentProcedure",
    label: "Surgery, tattoo, transfusion (6 mo)",
    full: "Surgery, tattoo, piercing, or transfusion in the last 6 months",
  },
  {
    key: "chronic",
    label: "Uncontrolled chronic condition",
    full: "Chronic condition or medicine that a clinician has not cleared",
  },
] as const;

type FlagKey = (typeof HEALTH_FLAGS)[number]["key"];

type Verdict = {
  tone: "eligible" | "check" | "defer";
  title: string;
  summary: string;
  details: string[];
  nextDate: string | null;
};

const TONE_STYLE: Record<
  Verdict["tone"],
  { panel: string; badge: string; dot: string; svg: string; chip: string }
> = {
  eligible: {
    panel: "bg-gradient-to-br from-emerald-50 via-white to-emerald-50/70",
    badge: "bg-emerald-600 text-white shadow-emerald-600/25",
    dot: "bg-emerald-600",
    svg: "text-emerald-700",
    chip: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  check: {
    panel: "bg-gradient-to-br from-amber-50 via-white to-amber-50/70",
    badge: "bg-amber-500 text-white shadow-amber-500/25",
    dot: "bg-amber-500",
    svg: "text-amber-600",
    chip: "border-amber-200 bg-amber-50 text-amber-900",
  },
  defer: {
    panel: "bg-gradient-to-br from-rose-50 via-white to-rose-50/70",
    badge: "bg-rose-700 text-white shadow-rose-700/25",
    dot: "bg-rose-700",
    svg: "text-rose-700",
    chip: "border-rose-200 bg-rose-50 text-rose-900",
  },
};

function computeVerdict(input: {
  age: number;
  weight: number;
  lastDonation: string;
  flags: Record<FlagKey, boolean>;
}): Verdict {
  const { age, weight, lastDonation, flags } = input;
  const today = todayDhaka();
  const earlyReasons: string[] = [];
  const checkReasons: string[] = [];

  if (!Number.isFinite(age) || age <= 0) earlyReasons.push("Enter your age.");
  else if (age < 18) earlyReasons.push("Donors are usually at least 18 years old.");
  else if (age > 65) checkReasons.push("Donors over 65 usually need extra clearance from the centre doctor.");

  if (!Number.isFinite(weight) || weight <= 0) earlyReasons.push("Enter your weight in kilograms.");
  else if (weight < 50) earlyReasons.push("Donors usually need to weigh at least 50 kg.");

  let nextByCooldown: string | null = null;
  if (lastDonation) {
    if (lastDonation > today) {
      checkReasons.push("The last donation date is in the future — please correct it.");
    } else {
      const eligibleAgain = addDaysToDateString(lastDonation, COOLDOWN_DAYS);
      if (eligibleAgain > today) {
        nextByCooldown = eligibleAgain;
        checkReasons.push(
          `The 120-day whole-blood interval from ${lastDonation} ends on ${eligibleAgain}.`
        );
      }
    }
  }

  const flagLabels: Record<FlagKey, string> = {
    fever: "Fever, flu, or active infection",
    pregnancy: "Pregnancy, recent childbirth, or breastfeeding",
    recentProcedure: "Recent surgery, tattoo, piercing, or transfusion",
    chronic: "Chronic condition or medicine needing clinician clearance",
  };
  (Object.keys(flags) as FlagKey[]).forEach((key) => {
    if (flags[key]) checkReasons.push(`${flagLabels[key]} — the donation centre will decide if it is safe today.`);
  });

  if (earlyReasons.length > 0) {
    return {
      tone: "defer",
      title: "Not eligible right now based on these basics",
      summary: "The common criteria are not met yet. A blood bank clinician can explain what to do next.",
      details: [...earlyReasons, ...checkReasons],
      nextDate: nextByCooldown,
    };
  }

  if (checkReasons.length > 0) {
    return {
      tone: "check",
      title: "Please check with the donation centre first",
      summary: "You may still be able to donate, but the screening clinician must confirm it.",
      details: checkReasons,
      nextDate: nextByCooldown,
    };
  }

  return {
    tone: "eligible",
    title: "You meet the common basic criteria",
    summary:
      "This is a good sign, not a guarantee. The blood bank screening and haemoglobin test make the final decision.",
    details: [
      "Age and weight are inside the common range.",
      "No cooldown period or health flag was declared.",
      "Eat a normal meal, drink water, and bring photo ID on the day.",
    ],
    nextDate: null,
  };
}

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition placeholder:font-normal placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-4 focus:ring-rose-500/10 [color-scheme:light]";

export function EligibilityCalculator() {
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [lastDonation, setLastDonation] = useState("");
  const [flags, setFlags] = useState<Record<FlagKey, boolean>>({
    fever: false,
    pregnancy: false,
    recentProcedure: false,
    chronic: false,
  });
  const [submitted, setSubmitted] = useState(false);

  const verdict = useMemo(
    () =>
      computeVerdict({
        age: Number(age),
        weight: Number(weight),
        lastDonation,
        flags,
      }),
    [age, weight, lastDonation, flags]
  );

  const today = todayDhaka();
  const reset = () => {
    setAge("");
    setWeight("");
    setLastDonation("");
    setFlags({ fever: false, pregnancy: false, recentProcedure: false, chronic: false });
    setSubmitted(false);
  };

  const tone = TONE_STYLE[verdict.tone];

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_28px_70px_-34px_rgba(23,43,77,0.35)]">
      {/* Brand accent line */}
      <div
        className="h-1.5 w-full bg-gradient-to-r from-[#D7193F] via-rose-500 to-[#172B4D]"
        aria-hidden="true"
      />
      {/* Soft corner glows */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-rose-100/70 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-24 h-64 w-64 rounded-full bg-sky-100/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative grid lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        {/* ---------------- Form ---------------- */}
        <form
          className="p-5 sm:p-6 lg:p-7"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
          noValidate
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700">
                <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                Eligibility calculator
              </p>
              <h3 className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Check the basics before you go
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Private · runs in your browser
            </span>
          </div>

          {/* Vitals: single row on sm+ */}
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="elig-age" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Age <span className="font-normal text-slate-400">(years)</span>
              </label>
              <div className="relative">
                <input
                  id="elig-age"
                  type="number"
                  inputMode="numeric"
                  min={10}
                  max={100}
                  placeholder="24"
                  value={age}
                  onChange={(event) => {
                    setAge(event.target.value);
                    setSubmitted(false);
                  }}
                  className={cn(fieldClass, "pr-10")}
                />
                <span
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400"
                  aria-hidden="true"
                >
                  yrs
                </span>
              </div>
            </div>
            <div>
              <label htmlFor="elig-weight" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Weight <span className="font-normal text-slate-400">(kg)</span>
              </label>
              <div className="relative">
                <input
                  id="elig-weight"
                  type="number"
                  inputMode="decimal"
                  min={25}
                  max={250}
                  step="0.5"
                  placeholder="62"
                  value={weight}
                  onChange={(event) => {
                    setWeight(event.target.value);
                    setSubmitted(false);
                  }}
                  className={cn(fieldClass, "pr-10")}
                />
                <span
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400"
                  aria-hidden="true"
                >
                  kg
                </span>
              </div>
            </div>
            <div>
              <label htmlFor="elig-last" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Last donation <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="elig-last"
                type="date"
                max={today}
                value={lastDonation}
                onChange={(event) => {
                  setLastDonation(event.target.value);
                  setSubmitted(false);
                }}
                className={fieldClass}
                title="Last whole-blood donation date"
              />
            </div>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Clock className="h-3 w-3 shrink-0 text-rose-600" aria-hidden="true" />
            A 120-day whole-blood interval is applied automatically when a last donation date is added.
          </p>

          {/* Health flags: compact 2-column toggles */}
          <fieldset className="mt-4">
            <legend className="text-xs font-semibold text-slate-700">
              Does any of these apply today?{" "}
              <span className="font-normal text-slate-400">Select all that apply</span>
            </legend>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {HEALTH_FLAGS.map((flag) => {
                const active = flags[flag.key];
                return (
                  <label
                    key={flag.key}
                    title={flag.full}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-medium leading-snug transition",
                      active
                        ? "border-rose-300 bg-rose-50 text-rose-900 shadow-sm"
                        : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-rose-200 hover:bg-white"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(event) => {
                        setFlags((prev) => ({ ...prev, [flag.key]: event.target.checked }));
                        setSubmitted(false);
                      }}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-rose-400 peer-focus-visible:ring-offset-2",
                        active
                          ? "border-rose-700 bg-rose-700 text-white"
                          : "border-slate-300 bg-white text-transparent"
                      )}
                      aria-hidden="true"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <span>{flag.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className="group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D7193F] to-rose-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-700/25 transition hover:brightness-110 active:scale-[0.99] sm:flex-none"
            >
              <HeartPulse
                className="h-4 w-4 transition-transform group-hover:scale-110"
                aria-hidden="true"
              />
              Check eligibility
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </form>

        {/* ---------------- Result panel ---------------- */}
        <div
          className={cn(
            "relative flex flex-col overflow-hidden border-t border-slate-200 p-5 transition-colors duration-300 sm:p-6 lg:border-l lg:border-t-0 lg:p-7",
            submitted ? tone.panel : "bg-gradient-to-br from-slate-50 via-white to-rose-50/50"
          )}
          aria-live="polite"
        >
          {/* Decorative heartbeat trace */}
          <svg
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-[0.16]",
              submitted ? tone.svg : "text-rose-700"
            )}
            viewBox="0 0 400 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 62 H112 L126 62 L136 28 L148 88 L158 62 H226 L238 62 L246 44 L256 74 L264 62 H400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {!submitted ? (
            <div className="relative flex h-full flex-col items-center justify-center py-3 text-center">
              <span className="relative flex h-16 w-16 items-center justify-center">
                <span
                  className="absolute inset-0 rounded-2xl bg-rose-400/25 motion-safe:animate-ping"
                  aria-hidden="true"
                />
                <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-rose-700 shadow-lg shadow-rose-900/10 ring-1 ring-rose-100">
                  <HeartPulse className="h-7 w-7" aria-hidden="true" />
                </span>
              </span>
              <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-rose-700">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Instant estimate
              </p>
              <h4 className="mt-1 text-base font-extrabold text-slate-900">Your result will appear here</h4>
              <p className="mt-1 max-w-[270px] text-xs leading-relaxed text-slate-600">
                Enter a few basics and press <span className="font-semibold text-slate-800">Check eligibility</span>.
                Nothing leaves your browser.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {["Age 18–65", "Weight ≥ 50 kg", "Gap 120 days"].map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm"
                  >
                    <Check className="h-3 w-3 text-emerald-600" strokeWidth={3} aria-hidden="true" />
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="relative flex h-full flex-col">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-lg",
                    tone.badge
                  )}
                >
                  {verdict.tone === "eligible" ? (
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  ) : verdict.tone === "check" ? (
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                    <Activity className="h-3 w-3" aria-hidden="true" />
                    Eligibility estimate
                  </p>
                  <h4 className="mt-0.5 text-base font-extrabold leading-snug tracking-tight text-slate-900 sm:text-lg">
                    {verdict.title}
                  </h4>
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{verdict.summary}</p>

              {verdict.nextDate && (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/80 bg-white/90 p-3 shadow-sm ring-1 ring-slate-200/70">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                    <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Estimated next eligible date
                    </p>
                    <p className="text-sm font-extrabold text-slate-900">{verdict.nextDate}</p>
                  </div>
                  <span className="ml-auto hidden rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 sm:inline">
                    120 days
                  </span>
                </div>
              )}

              <ul className="mt-3.5 space-y-1.5">
                {verdict.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                    <span className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", tone.dot)} aria-hidden="true" />
                    {detail}
                  </li>
                ))}
              </ul>

              <div className="mt-auto space-y-2 pt-4">
                <div
                  className={cn(
                    "flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] leading-relaxed",
                    tone.chip
                  )}
                >
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Educational estimate only. The donation centre&apos;s clinician and haemoglobin test
                    always make the final eligibility decision.
                  </span>
                </div>
                <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
                  <Clock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  Common criteria: age 18–65, weight ≥ 50 kg, 120-day gap between whole-blood donations.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
