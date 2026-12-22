"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { m, useReducedMotion } from "framer-motion";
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
import { Logo } from "@/components/brand/Logo";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { TiltCard } from "@/components/motion/TiltCard";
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

const IMPACT_ITEMS = [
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
];

export default function HomePage() {
  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const frameRef = useRef(0);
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

  // Hero parallax: write normalised pointer position to CSS variables on rAF.
  // Only for fine pointers; touch devices and reduced-motion keep the hero still.
  const handleHeroPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (reduceMotion || event.pointerType === "touch") return;
      const node = heroRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        node.style.setProperty("--hero-px", Math.max(-0.5, Math.min(0.5, px)).toFixed(3));
        node.style.setProperty("--hero-py", Math.max(-0.5, Math.min(0.5, py)).toFixed(3));
      });
    },
    [reduceMotion]
  );

  const handleHeroPointerLeave = useCallback(() => {
    const node = heroRef.current;
    if (!node) return;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      node.style.setProperty("--hero-px", "0");
      node.style.setProperty("--hero-py", "0");
    });
  }, []);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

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
      };

  const hasPublishedContact = Boolean(contactInfo?.phone || contactInfo?.email);

  return (
    <div>
      {/* Hero */}
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative overflow-hidden bg-[#172B4D] text-white"
        aria-labelledby="hero-heading"
      >
        {/* Animated gradient orbs + subtle grid */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60rem 30rem at 85% -10%, rgba(215,25,63,0.4), transparent 60%), radial-gradient(42rem 26rem at -8% 110%, rgba(44,92,149,0.45), transparent 62%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(70% 60% at 50% 40%, #000 30%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(70% 60% at 50% 40%, #000 30%, transparent 100%)",
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:px-8 lg:py-20">
          <m.div
            {...heroMotion}
            transition={reduceMotion ? undefined : { duration: 0.45 }}
            className="space-y-7"
          >
            {/* Official full logo lockup */}
            <div className="brand-plate inline-flex items-center rounded-2xl px-4 py-3 shadow-xl shadow-slate-950/30 ring-1 ring-white/25">
              <Logo variant="full" priority className="h-auto w-[188px] sm:w-[218px]" />
            </div>

            <div className="space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-rose-200">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-rose-400" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-400" />
                </span>
                Live blood donation network · Bangladesh
              </p>
              <h1
                id="hero-heading"
                className="text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.4rem]"
              >
                Every drop counts.
                <span className="block text-rose-400">Every minute matters.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                HEMORELAY connects voluntary blood donors with patients across all 64 districts and
                495 upazilas of Bangladesh — fast, transparent, and human-centered.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/register"
                className="press inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/40 transition hover:bg-rose-500"
              >
                Join as a Donor
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/search-donors"
                className="press inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Search Donors
              </Link>
              <Link
                href="/donation-requests"
                className="press inline-flex items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-rose-200 transition hover:text-white"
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
          </m.div>

          {/* 3D Blood Droplet stage */}
          <m.div
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 18 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.5, delay: 0.1 },
                })}
            className="hero-stage relative mx-auto h-[390px] w-full max-w-[430px] sm:h-[460px]"
          >
            {/* Animated gradient orbs */}
            <div
              className="animate-orb pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-600/40 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="animate-orb pointer-events-none absolute right-0 top-2 h-44 w-44 rounded-full bg-[#2C5C95]/45 blur-2xl [animation-delay:-3.5s]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[17rem] w-[17rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:h-[20rem] sm:w-[20rem]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10 sm:h-[26rem] sm:w-[26rem]"
              aria-hidden="true"
            />

            {/* Floating brand emblem (parallax depth layer) */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                className="hero-layer animate-float-slow"
                style={{ ["--hero-depth" as string]: "28" }}
              >
                <Logo
                  variant="emblem"
                  decorative
                  priority
                  className="h-56 w-auto drop-shadow-[0_30px_45px_rgba(2,8,23,0.55)] sm:h-72"
                />
              </div>
            </div>

            {/* Floating glass stat cards */}
            <div
              className="hero-layer animate-float-reverse absolute left-0 top-3 sm:top-5"
              style={{ ["--hero-depth" as string]: "16" }}
            >
              <div className="hero-glass flex items-center gap-3 rounded-2xl px-3.5 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/25 text-rose-200">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300">
                    Registered donors
                  </p>
                  <p className="text-xl font-extrabold tabular-nums text-white">
                    {stats ? <CountUp value={stats.totalDonors} /> : "—"}
                  </p>
                </div>
              </div>
            </div>

            <div
              className="hero-layer animate-float-slow absolute right-0 top-24 sm:top-28"
              style={{ ["--hero-depth" as string]: "32" }}
            >
              <div className="hero-glass flex items-center gap-3 rounded-2xl px-3.5 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-200">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300">
                    Open requests
                  </p>
                  <p className="text-xl font-extrabold tabular-nums text-white">
                    {stats ? <CountUp value={stats.pendingRequests} /> : "—"}
                  </p>
                </div>
              </div>
            </div>

            <div
              className="hero-layer animate-float-slower absolute bottom-6 left-1 sm:left-2"
              style={{ ["--hero-depth" as string]: "24" }}
            >
              <div className="hero-glass flex items-center gap-3 rounded-2xl px-3.5 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200">
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300">
                    Completed donations
                  </p>
                  <p className="text-xl font-extrabold tabular-nums text-white">
                    {stats ? <CountUp value={stats.completedDonations} /> : "—"}
                  </p>
                </div>
              </div>
            </div>

            <div
              className="hero-layer animate-float-reverse absolute bottom-0 right-0 sm:bottom-2"
              style={{ ["--hero-depth" as string]: "12" }}
            >
              <div className="hero-glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold text-white">
                <HeartPulse className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                Live platform figures
              </div>
            </div>
          </m.div>
        </div>

        {/* Live-figure provenance note */}
        <div className="relative border-t border-white/10 bg-[#0E1F38]/70">
          <p className="mx-auto max-w-7xl px-4 py-3 text-[11px] leading-relaxed text-slate-400 sm:px-6 lg:px-8">
            {statsError
              ? "Live statistics are temporarily unavailable. Figures shown as — cannot be loaded right now."
              : "Donor, request and completion figures are read live from the platform database — nothing is estimated."}
          </p>
        </div>
      </section>

      {/* Impact strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          {IMPACT_ITEMS.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.08} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-700">
            Simple &amp; accountable
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            How HEMORELAY Works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            A clear, accountable workflow designed for patients, donors, and community volunteers.
          </p>
        </Reveal>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((item, index) => (
            <Reveal key={item.title} as="li" delay={index * 0.1} className="h-full">
              <TiltCard className="group relative flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="text-4xl font-black leading-none tracking-tight text-slate-300 tabular-nums"
                      aria-hidden="true"
                    >
                      0{index + 1}
                    </span>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-rose-800 text-white shadow-sm">
                      <item.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="rounded-full border border-rose-100 bg-rose-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-700">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </TiltCard>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Recent pending requests preview */}
      {pending.length > 0 && (
        <section className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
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
                className="press inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:underline"
              >
                View all pending requests
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {pending.map((req, index) => (
                <Reveal key={req.id} delay={index * 0.08} className="h-full">
                  <TiltCard maxTilt={5} className="h-full rounded-2xl">
                    <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5">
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
                        <h3 className="mt-3 text-base font-bold text-slate-900">
                          {req.recipientName}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {req.recipientUpazila}, {req.recipientDistrict}
                        </p>
                      </div>
                      <Link
                        href={`/donation-requests/${req.id}`}
                        className="press mt-5 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                      >
                        View Details
                      </Link>
                    </article>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Emergency CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-700 via-rose-800 to-[#43060f] px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
            <div
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-400/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-10 right-24 hidden opacity-20 lg:block"
              aria-hidden="true"
            >
              <Logo variant="emblem" decorative className="h-48 w-auto" />
            </div>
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
                  className="press inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-rose-800 shadow-sm transition hover:bg-rose-50"
                >
                  Request Blood
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/login"
                  className="press inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Sign In
                </Link>
                <Link
                  href="/donation-guide"
                  className="press inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Donation Guide
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-5 lg:p-12">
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
              className="press inline-flex items-center gap-2 rounded-xl bg-rose-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:opacity-50"
            >
              {submitting ? "Sending…" : "Send Message"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </Reveal>
      </section>
    </div>
  );
}
