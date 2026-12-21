"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  HeartPulse,
  Info,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import { addDaysToDateString, cn, todayDhaka } from "@/lib/utils";

const COOLDOWN_DAYS = 120;

const HEALTH_FLAGS = [
  { key: "fever", label: "Fever, flu, or active infection right now" },
  { key: "pregnancy", label: "Pregnant, recently gave birth, or breastfeeding" },
  { key: "recentProcedure", label: "Surgery, tattoo, piercing, or transfusion in the last 6 months" },
  { key: "chronic", label: "Chronic condition or medicine that a clinician has not cleared" },
] as const;

type FlagKey = (typeof HEALTH_FLAGS)[number]["key"];

type Verdict = {
  tone: "eligible" | "check" | "defer";
  title: string;
  summary: string;
  details: string[];
  nextDate: string | null;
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

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-100";

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <form
          className="space-y-5 p-5 sm:p-7"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
          noValidate
        >
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
              <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
              Eligibility calculator
            </p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
              Check the basics before you go
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              A quick educational check using common criteria. No data leaves your browser.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="elig-age" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Age (years)
              </label>
              <input
                id="elig-age"
                type="number"
                inputMode="numeric"
                min={10}
                max={100}
                placeholder="e.g. 24"
                value={age}
                onChange={(event) => {
                  setAge(event.target.value);
                  setSubmitted(false);
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="elig-weight" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Weight (kg)
              </label>
              <input
                id="elig-weight"
                type="number"
                inputMode="decimal"
                min={25}
                max={250}
                step="0.5"
                placeholder="e.g. 62"
                value={weight}
                onChange={(event) => {
                  setWeight(event.target.value);
                  setSubmitted(false);
                }}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="elig-last" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Last whole-blood donation date <span className="font-normal text-slate-400">(optional)</span>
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
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              HEMORELAY uses a 120-day whole-blood interval for its tracker.
            </p>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-slate-700">
              Does any of these apply today?
            </legend>
            {HEALTH_FLAGS.map((flag) => (
              <label
                key={flag.key}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 transition hover:border-rose-200"
              >
                <input
                  type="checkbox"
                  checked={flags[flag.key]}
                  onChange={(event) => {
                    setFlags((prev) => ({ ...prev, [flag.key]: event.target.checked }));
                    setSubmitted(false);
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-rose-700"
                />
                {flag.label}
              </label>
            ))}
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
            >
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
              Check eligibility
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </form>

        <div
          className={cn(
            "flex flex-col justify-between gap-5 border-t border-slate-200 p-5 sm:p-7 lg:border-l lg:border-t-0",
            verdict.tone === "eligible" && submitted
              ? "bg-emerald-50/70"
              : verdict.tone === "check" && submitted
                ? "bg-amber-50/70"
                : verdict.tone === "defer" && submitted
                  ? "bg-rose-50/70"
                  : "bg-slate-50/70"
          )}
          aria-live="polite"
        >
          {!submitted ? (
            <div className="flex h-full flex-col items-center justify-center py-8 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-rose-700 shadow-sm ring-1 ring-slate-200">
                <HeartPulse className="h-6 w-6" aria-hidden="true" />
              </span>
              <h4 className="mt-4 text-base font-bold text-slate-900">Your result will appear here</h4>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-600">
                Enter your age, weight, and last donation date, then press Check eligibility.
              </p>
            </div>
          ) : (
            <>
              <div>
                <span
                  className={cn(
                    "inline-flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm",
                    verdict.tone === "eligible"
                      ? "bg-emerald-600 text-white"
                      : verdict.tone === "check"
                        ? "bg-amber-500 text-white"
                        : "bg-rose-700 text-white"
                  )}
                >
                  {verdict.tone === "eligible" ? (
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  ) : verdict.tone === "check" ? (
                    <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                  )}
                </span>
                <h4 className="mt-3 text-lg font-extrabold tracking-tight text-slate-900">
                  {verdict.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{verdict.summary}</p>

                {verdict.nextDate && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
                    <CalendarCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Estimated next eligible date
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900">{verdict.nextDate}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Based on 120 days after your last whole-blood donation.
                      </p>
                    </div>
                  </div>
                )}

                <ul className="mt-4 space-y-2">
                  {verdict.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                      <span
                        className={cn(
                          "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                          verdict.tone === "eligible"
                            ? "bg-emerald-600"
                            : verdict.tone === "check"
                              ? "bg-amber-500"
                              : "bg-rose-700"
                        )}
                        aria-hidden="true"
                      />
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-white/80 p-3 text-[11px] leading-relaxed text-amber-900">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>
                    Educational estimate only. The donation centre&apos;s clinician and haemoglobin test
                    always make the final eligibility decision.
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Common criteria: age 18–65, weight ≥ 50 kg, 120-day gap between whole-blood donations.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
