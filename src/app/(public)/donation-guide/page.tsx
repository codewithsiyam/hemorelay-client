import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Droplet,
  HeartPulse,
  Info,
  ShieldCheck,
  Stethoscope,
  Utensils,
  UserCheck,
} from "lucide-react";
import { CompatibilityWidget } from "@/components/donations/CompatibilityWidget";
import { DonationPipeline } from "@/components/donations/DonationPipeline";
import { EligibilityCalculator } from "@/components/donations/EligibilityCalculator";
import { DonationCentreFinder } from "@/components/donations/DonationCentreFinder";

export const metadata: Metadata = {
  title: "Blood Donation Guide — Eligibility, Compatibility & Aftercare",
  description:
    "Learn who can donate blood, the 8 blood-group compatibility chart, how to prepare, what happens during donation, aftercare tips, and common questions answered.",
  alternates: { canonical: "/donation-guide" },
  openGraph: {
    title: "Blood Donation Guide | HEMORELAY",
    description:
      "Eligibility basics, blood-group compatibility, preparation, donation steps, aftercare and FAQs for blood donors in Bangladesh.",
    url: "/donation-guide",
  },
};

const COMPATIBILITY = [
  {
    donor: "O−",
    donateTo: "All blood groups (universal donor)",
    receiveFrom: "O−",
  },
  { donor: "O+", donateTo: "O+, A+, B+, AB+", receiveFrom: "O+, O−" },
  { donor: "A−", donateTo: "A+, A−, AB+, AB−", receiveFrom: "A−, O−" },
  { donor: "A+", donateTo: "A+, AB+", receiveFrom: "A+, A−, O+, O−" },
  { donor: "B−", donateTo: "B+, B−, AB+, AB−", receiveFrom: "B−, O−" },
  { donor: "B+", donateTo: "B+, AB+", receiveFrom: "B+, B−, O+, O−" },
  { donor: "AB−", donateTo: "AB+, AB−", receiveFrom: "AB−, A−, B−, O−" },
  {
    donor: "AB+",
    donateTo: "AB+ only",
    receiveFrom: "All blood groups (universal recipient)",
  },
] as const;

const ELIGIBILITY = [
  {
    icon: UserCheck,
    title: "Age",
    body: "Typically 18–65 years. Local blood bank rules and the screening clinician have the final say.",
  },
  {
    icon: HeartPulse,
    title: "Weight",
    body: "Generally at least 50 kg, so the donation volume is safe for your body size.",
  },
  {
    icon: Stethoscope,
    title: "Health & haemoglobin",
    body: "You should feel well, be free of fever/infection, and pass the haemoglobin check at the centre.",
  },
  {
    icon: CalendarCheck2,
    title: "120-day gap",
    body: "Whole-blood donors usually wait 120 days between donations. Your HEMORELAY tracker shows this window.",
  },
];

const PREPARE = [
  "Eat a normal, iron-rich meal within 3–4 hours of donating — avoid donating on an empty stomach.",
  "Drink plenty of water before and after; good hydration makes veins easier to access.",
  "Get a good night's sleep and avoid heavy exercise right before donating.",
  "Bring a photo ID and a list of any medicines you take.",
  "Avoid alcohol for at least 24 hours before donating.",
  "Tell the screening staff about recent illness, pregnancy, travel, tattoos, or surgery.",
];

const DURING = [
  "A staff member checks your ID, health history, blood pressure, pulse, and haemoglobin.",
  "A small finger-prick test confirms your haemoglobin level and blood group.",
  "The donation itself usually takes about 10–15 minutes for one standard unit.",
  "You may feel a brief pinch when the needle is inserted; most donors feel no pain afterwards.",
  "Staff monitor you throughout and stop if you feel dizzy or unwell.",
  "You rest for 10–15 minutes with a snack and drink before leaving.",
];

const AFTERCARE = [
  "Keep the dressing on for at least 4–6 hours and keep the area clean and dry.",
  "Drink extra fluids for the rest of the day and avoid alcohol.",
  "Avoid heavy lifting, intense exercise, and long driving for the rest of the day.",
  "Eat iron-rich foods such as leafy greens, lentils, beans, eggs, and lean meat.",
  "If bleeding restarts, apply firm pressure and raise your arm; contact the centre if it continues.",
  "Seek medical help if you feel faint, have chest pain, or develop a fever.",
];

const FAQS = [
  {
    q: "Does donating blood hurt?",
    a: "Most donors feel only a brief pinch when the needle goes in. The donation itself is usually painless, and trained staff watch you the whole time.",
  },
  {
    q: "How much blood is taken?",
    a: "A standard whole-blood donation is about 450 ml, roughly 8–10% of an adult's blood volume. Your body replaces the fluid within a day or two and the red cells over several weeks.",
  },
  {
    q: "How often can I donate?",
    a: "In Bangladesh the standard whole-blood interval is 120 days (about 4 months). Your HEMORELAY dashboard shows your next estimated eligible date after a donation is marked done.",
  },
  {
    q: "Can I donate if I take medicine?",
    a: "It depends on the medicine and your condition. Tell the screening clinician everything you take — they will decide whether you can donate that day.",
  },
  {
    q: "Will I know my blood group?",
    a: "Yes. The centre tests your blood group as part of screening and will tell you the result. Your HEMORELAY profile stores the group you selected, so keep it accurate.",
  },
  {
    q: "Is my personal information public?",
    a: "No. Public donor search shows only your name, blood group, district and upazila. Your email and phone are never shown publicly, and request details require sign-in.",
  },
  {
    q: "What should I do if I feel unwell after donating?",
    a: "Sit or lie down, drink water, and eat something. If you feel faint, have chest pain, or the bleeding does not stop, contact the donation centre or a healthcare professional immediately.",
  },
];

export default function DonationGuidePage() {
  return (
    <div className="bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#172B4D] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(55rem 26rem at 85% -10%, rgba(215,25,63,0.4), transparent 60%), radial-gradient(35rem 20rem at -5% 110%, rgba(249,107,134,0.16), transparent 60%)",
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-rose-50">
              <Droplet className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Donor education
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Blood Donation Guide
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Everything you need to know before your first donation: eligibility basics, blood-group
              compatibility, how to prepare, what happens at the centre, and how to recover well.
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
              <Link
                href="/search-donors"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-rose-200 transition hover:text-white"
              >
                Search Donors
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Medical disclaimer */}
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Educational information only.</strong> This guide does not replace a medical
            assessment. Eligibility is always decided by the blood bank&apos;s screening clinician
            based on your health history, medicines, travel, and test results on the day.
          </p>
        </div>

        {/* Interactive eligibility calculator */}
        <section className="mt-8" aria-label="Blood donation eligibility calculator">
          <EligibilityCalculator />
        </section>

        {/* Eligibility */}
        <section className="mt-10" aria-labelledby="eligibility-heading">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-700">
              Before you book
            </p>
            <h2
              id="eligibility-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              Basic eligibility
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              These are common starting points, not a guarantee. The final decision always belongs
              to the screening team at the donation centre.
            </p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ELIGIBILITY.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Compatibility */}
        <section className="mt-12" aria-labelledby="compatibility-heading">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-700">
              Know your match
            </p>
            <h2
              id="compatibility-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              Blood group compatibility
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Compatibility is about red blood cells. For plasma and platelets the rules differ, and
              the hospital blood bank always performs cross-matching before transfusion.
            </p>
          </div>

          <CompatibilityWidget />

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto thin-scrollbar">
              <table className="data-table table-stack w-full text-left text-sm">
                <caption className="sr-only">
                  Red blood cell compatibility by donor and recipient blood group
                </caption>
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3 sm:px-5">
                      Donor blood group
                    </th>
                    <th scope="col" className="px-4 py-3 sm:px-5">
                      Can donate red cells to
                    </th>
                    <th scope="col" className="px-4 py-3 sm:px-5">
                      Can receive red cells from
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPATIBILITY.map((row) => (
                    <tr key={row.donor} className="hover:bg-slate-50/70">
                      <th scope="row" className="px-4 py-3 font-bold text-rose-700 sm:px-5">
                        <span className="inline-flex items-center gap-1.5">
                          <Droplet className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          {row.donor}
                        </span>
                      </th>
                      <td data-label="Can donate to" className="px-4 py-3 text-slate-700 sm:px-5">{row.donateTo}</td>
                      <td data-label="Can receive from" className="px-4 py-3 text-slate-600 sm:px-5">{row.receiveFrom}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-slate-100 px-4 py-3 text-[11px] leading-relaxed text-slate-500 sm:px-5">
              O− is called the universal red-cell donor and AB+ the universal red-cell recipient.
              This table is a general guide for emergency coordination — hospitals confirm with
              proper cross-matching.
            </p>
          </div>
        </section>

        {/* Prepare / During / Aftercare */}
        <section className="mt-12 grid gap-6 lg:grid-cols-3" aria-label="Donation steps and aftercare">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Utensils className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">Before donating</h2>
            <ul className="mt-3 space-y-2.5">
              {PREPARE.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600"
                    aria-hidden="true"
                  />
                  {tip}
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">During donation</h2>
            <ol className="mt-3 space-y-2.5">
              {DURING.map((step, index) => (
                <li key={step} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-100 text-[10px] font-bold text-rose-700">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">After donating</h2>
            <ul className="mt-3 space-y-2.5">
              {AFTERCARE.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  {tip}
                </li>
              ))}
            </ul>
          </article>
        </section>

        {/* Animated donation pipeline */}
        <section className="mt-12" aria-label="Donation request pipeline">
          <DonationPipeline interactive />
        </section>

        {/* Blood bank / hospital / transfusion centre locator */}
        <div className="mt-12">
          <DonationCentreFinder />
        </div>

        {/* 120-day note */}
        <section className="mt-12 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-700 text-white">
                <Clock className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Why HEMORELAY tracks 120 days
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                  After a confirmed donation, your dashboard shows a 120-day recovery window. It is an
                  estimated minimum interval — not a medical clearance. Always let the blood bank
                  screening team confirm that you are ready to donate again.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-800"
            >
              View My Tracker
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-12" aria-labelledby="faq-heading">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-700">
              Common questions
            </p>
            <h2
              id="faq-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              Frequently asked questions
            </h2>
          </div>
          <div className="mt-6 space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm open:border-rose-200 sm:p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 marker:hidden">
                  {item.q}
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition group-open:rotate-45 group-open:bg-rose-50 group-open:text-rose-700"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-12 overflow-hidden rounded-3xl bg-[#172B4D] px-6 py-10 text-center text-white shadow-lg sm:px-10">
          <ShieldCheck className="mx-auto h-8 w-8 text-rose-400" aria-hidden="true" />
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Ready to become a donor?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            Register once, keep your availability updated, and respond when a patient near you needs
            your blood group.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              Register as a Donor
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/donation-requests"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              See Who Needs Blood
            </Link>
          </div>
          <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            HEMORELAY coordinates donors; it does not provide medical advice or replace hospital
            screening.
          </p>
        </section>
      </div>
    </div>
  );
}
