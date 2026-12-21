import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarHeart, ShieldCheck } from "lucide-react";
import { BloodDrivesExplorer } from "@/components/drives/BloodDrivesExplorer";

export const metadata: Metadata = {
  title: "Blood Drives & Donation Camps — HEMORELAY",
  description:
    "Find verified blood donation drives and camps in Bangladesh, register to attend, and manage your registration from your HEMORELAY account.",
  alternates: { canonical: "/blood-drives" },
  openGraph: {
    title: "Blood Drives & Donation Camps | HEMORELAY",
    description:
      "Browse upcoming blood drives created by HEMORELAY administrators and reserve your spot.",
    url: "/blood-drives",
  },
};

export default function BloodDrivesPage() {
  return (
    <div className="bg-slate-50">
      <section className="relative overflow-hidden bg-[#172B4D] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(55rem 26rem at 85% -10%, rgba(215,25,63,0.4), transparent 60%), radial-gradient(35rem 20rem at -5% 110%, rgba(249,107,134,0.16), transparent 60%)",
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-rose-50">
              <CalendarHeart className="h-3.5 w-3.5" aria-hidden="true" />
              Blood drives &amp; camps
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Donate together. Multiply the impact.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Verified blood drives listed by HEMORELAY administrators. Register to reserve your seat,
              then simply arrive on the day with photo ID.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-950/40 transition hover:bg-rose-500"
              >
                Join as a Donor
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/donation-requests"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                View Pending Requests
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Real listings only.</strong> Blood drives appear here only after an administrator
            creates them. Registration is free — never pay anyone for a donation slot. The camp&apos;s
            medical team makes the final eligibility decision on the day.
          </p>
        </div>
        <BloodDrivesExplorer />
      </div>
    </div>
  );
}
