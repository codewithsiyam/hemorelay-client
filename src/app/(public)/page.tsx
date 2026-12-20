"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Droplet,
  HeartHandshake,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Siren,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

interface PublicStats {
  totalDonors: number;
  pendingRequests: number;
  completedDonations: number;
}

interface ContactInfo {
  phone: string | null;
  email: string | null;
}

const STEPS = [
  {
    icon: Users,
    step: "Step 1",
    title: "Register as a donor",
    desc: "Create your free account with your blood group, district, and upazila so nearby patients can find you when every minute counts.",
  },
  {
    icon: Droplet,
    step: "Step 2",
    title: "Post or claim a request",
    desc: "Families post verified hospital details. Eligible donors claim a pending request atomically, so two donors never double-book the same request.",
  },
  {
    icon: ShieldCheck,
    step: "Step 3",
    title: "Donate and confirm",
    desc: "Track each request from pending to in-progress to done, with trained volunteers and administrators keeping every step accountable.",
  },
];

export default function HomePage() {
  const reduceMotion = useReducedMotion();
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [statsError, setStatsError] = useState(false);
  const [pending, setPending] = useState<DonationRequest[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [contactForm, setContactForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [contactError, setContactError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<PublicStats>("/api/public/stats")
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        if (!cancelled) setStatsError(true);
      });

    apiFetch<{ items: DonationRequest[] }>("/api/donation-requests?scope=public&limit=3")
      .then((res) => {
        if (!cancelled) setPending(res.items ?? []);
      })
      .catch(() => {
        if (!cancelled) setPending([]);
      });

    apiFetch<ContactInfo>("/api/contact/info")
      .then((data) => {
        if (!cancelled) setContactInfo(data);
      })
      .catch(() => {
        if (!cancelled) setContactInfo(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.message.trim().length < 10) {
      setContactError("Please write at least 10 characters so we can help properly.");
      return;
    }
    setContactError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/contact", {
        method: "POST",
        body: JSON.stringify(contactForm),
      });
      toast.success(res.message);
      setContactForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSubmitting(false);
    }
  };

  const heroMotion = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45 },
      };

  const hasPublishedContact = Boolean(contactInfo?.phone || contactInfo?.email);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0f1c2e] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(60rem 30rem at 85% -10%, rgba(225,29,72,0.35), transparent 60%), radial-gradient(40rem 24rem at -5% 110%, rgba(251,113,133,0.18), transparent 60%)",
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
          <motion.div {...heroMotion} className="space-y-7">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-rose-50 backdrop-blur">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/hemorelay-3d-drop.svg" alt="" className="h-5 w-5" />
              HEMORELAY · Blood Donation &amp; Donor Coordination
            </span>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Connecting Donors.
              <span className="block bg-gradient-to-r from-rose-300 via-rose-400 to-rose-200 bg-clip-text text-transparent">
                Delivering Hope.
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              HEMORELAY connects voluntary blood donors with patients across all 64 districts and
              495 upazilas of Bangladesh — fast, transparent, and human-centered.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/40 transition hover:bg-rose-500"
              >
                Join as a Donor
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/search-donors"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Search Donors
              </Link>
              <Link
                href="/donation-requests"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-rose-200 transition hover:text-white"
              >
                <Siren className="h-4 w-4" aria-hidden="true" />
                View Emergency Requests
              </Link>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Free donor registration
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Verified hospital requests
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Role-based coordination
              </li>
            </ul>
          </motion.div>

          {/* Live platform snapshot */}
          <motion.div
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 18 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.5, delay: 0.1 },
                })}
            className="rounded-3xl border border-white/10 bg-white/[0.06] p-3 shadow-2xl backdrop-blur"
          >
            <div className="rounded-2xl bg-[#0b1526]/80 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-300">
                  Platform snapshot
                </p>
                <HeartPulse className="h-5 w-5 text-rose-400" aria-hidden="true" />
              </div>
              <dl className="mt-5 grid gap-3">
                {[
                  {
                    label: "Registered donors",
                    value: stats ? stats.totalDonors.toLocaleString() : "—",
                    icon: Users,
                    tone: "text-rose-300",
                  },
                  {
                    label: "Open pending requests",
                    value: stats ? stats.pendingRequests.toLocaleString() : "—",
                    icon: Clock,
                    tone: "text-amber-300",
                  },
                  {
                    label: "Completed donations",
                    value: stats ? stats.completedDonations.toLocaleString() : "—",
                    icon: HeartHandshake,
                    tone: "text-emerald-300",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5"
                  >
                    <dt className="flex items-center gap-2.5 text-sm text-slate-300">
                      <item.icon className={`h-4 w-4 ${item.tone}`} aria-hidden="true" />
                      {item.label}
                    </dt>
                    <dd className="text-2xl font-extrabold tabular-nums text-white">{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
                {statsError
                  ? "Live statistics are temporarily unavailable. Numbers shown as — cannot be loaded right now."
                  : "Figures are read live from the platform database — nothing is estimated."}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Impact strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            {
              icon: MapPin,
              title: "64 districts · 495 upazilas",
              desc: "Every district and upazila of Bangladesh is selectable for donors and requests.",
            },
            {
              icon: CalendarClock,
              title: "120-day recovery tracker",
              desc: "Donors see a clear waiting-period indicator after each confirmed donation.",
            },
            {
              icon: ShieldCheck,
              title: "Atomic request claiming",
              desc: "One pending request can only be claimed by one donor at a time — no double-booking.",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-700">Simple &amp; accountable</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            How HEMORELAY Works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            A clear, accountable workflow designed for patients, donors, and community volunteers.
          </p>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((item, index) => (
            <li
              key={item.title}
              className="relative flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span
                className="absolute right-6 top-6 text-5xl font-black tabular-nums text-slate-100"
                aria-hidden="true"
              >
                0{index + 1}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-rose-800 text-white shadow-sm">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700">
                {item.step}
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Recent pending requests preview */}
      {pending.length > 0 && (
        <section className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-700">
                  Open right now
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Recent Pending Blood Requests
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Requests awaiting an eligible donor match. Sign in to view private hospital details.
                </p>
              </div>
              <Link
                href="/donation-requests"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:underline"
              >
                View all pending requests
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {pending.map((req) => (
                <article
                  key={req.id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                        <Droplet className="h-3 w-3 fill-current" aria-hidden="true" />
                        {req.bloodGroup}
                      </span>
                      <span className="whitespace-nowrap text-xs font-medium text-slate-500">
                        {req.donationDate} · {req.donationTime}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900">{req.recipientName}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {req.recipientUpazila}, {req.recipientDistrict}
                    </p>
                  </div>
                  <Link
                    href={`/donation-requests/${req.id}`}
                    className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    View Details
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Emergency CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-700 via-rose-800 to-[#4c0519] px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-400/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-200">
                Need blood urgently?
              </p>
              <h2 className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">
                Post a request and reach willing donors near the hospital.
              </h2>
              <p className="mt-2 text-sm text-rose-100">
                Sign in to create a request with the patient name, hospital, location, date and time.
                Public requests always start as pending.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-rose-800 shadow-sm transition hover:bg-rose-50"
              >
                Request Blood
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Sign In
              </Link>
              <Link
                href="/donation-guide"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Donation Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-5 lg:p-12">
          <div className="space-y-5 lg:col-span-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-700">Get in touch</p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
                Contact Us
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              Have questions about organizing a blood drive, volunteering, or partnering with
              HEMORELAY? Reach out to our coordination team.
            </p>
            <ul className="space-y-4 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs text-slate-500">Coverage</p>
                  <p className="font-semibold">All 64 districts of Bangladesh</p>
                </div>
              </li>
              {contactInfo?.phone && (
                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">Helpline</p>
                    <a href={`tel:${contactInfo.phone}`} className="font-semibold hover:text-rose-700">
                      {contactInfo.phone}
                    </a>
                  </div>
                </li>
              )}
              {contactInfo?.email && (
                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <a
                      href={`mailto:${contactInfo.email}`}
                      className="break-all font-semibold hover:text-rose-700"
                    >
                      {contactInfo.email}
                    </a>
                  </div>
                </li>
              )}
            </ul>
            {!hasPublishedContact && contactInfo !== null && (
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                A public phone number has not been published yet. Send us a message using this form
                and we will get back to you by email.
              </p>
            )}
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-4 lg:col-span-3" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-rose-600 focus:outline-none"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-rose-600 focus:outline-none"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Phone <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="contact-phone"
                type="tel"
                autoComplete="tel"
                value={contactForm.phone}
                onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-rose-600 focus:outline-none"
                placeholder="+880 1XXXXXXXXX"
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                minLength={10}
                value={contactForm.message}
                onChange={(e) => {
                  setContactForm((f) => ({ ...f, message: e.target.value }));
                  if (contactError) setContactError("");
                }}
                aria-invalid={Boolean(contactError)}
                aria-describedby={contactError ? "contact-message-error" : undefined}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-rose-600 focus:outline-none"
                placeholder="How can we help?"
              />
              {contactError && (
                <p id="contact-message-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {contactError}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:opacity-50"
            >
              {submitting ? "Sending…" : "Send Message"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
