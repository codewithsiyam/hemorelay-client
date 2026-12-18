"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Droplet,
  HeartHandshake,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

export default function HomePage() {
  const [stats, setStats] = useState<{
    totalDonors: number;
    pendingRequests: number;
    completedDonations: number;
  } | null>(null);
  const [pending, setPending] = useState<DonationRequest[]>([]);
  const [contactInfo, setContactInfo] = useState<{ phone: string; email: string } | null>(null);
  const [contactForm, setContactForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ totalDonors: number; pendingRequests: number; completedDonations: number }>(
      "/api/public/stats"
    )
      .then(setStats)
      .catch(() => setStats(null));

    apiFetch<{ items: DonationRequest[] }>("/api/donation-requests?scope=public&limit=3")
      .then((res) => setPending(res.items))
      .catch(() => setPending([]));

    apiFetch<{ phone: string; email: string }>("/api/contact/info")
      .then(setContactInfo)
      .catch(() => setContactInfo(null));
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#14243A] text-white">
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/hemorelay-3d-drop.svg" alt="" className="h-5 w-5" />
              HEMORELAY · Blood Donation &amp; Donor Management System
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Connecting Donors.{" "}
              <span className="text-[#D71920]">Delivering Hope.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              HEMORELAY connects verified voluntary blood donors with patients across all 64
              districts and 495 upazilas of Bangladesh—fast, transparent, and human-centered.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D71920] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#b5141a]"
              >
                Join as a Donor
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/search-donors"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Search className="h-4 w-4" />
                Search Donors
              </Link>
              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Request Blood
              </Link>
            </div>
          </motion.div>

          {/* Live Database Stats Panel */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1"
          >
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Active Registered Donors
                </span>
                <Users className="h-5 w-5 text-rose-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {stats ? stats.totalDonors : "—"}
              </p>
              <p className="mt-1 text-xs text-slate-400">Live count from platform database</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Open Pending Requests
                </span>
                <Clock className="h-5 w-5 text-amber-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {stats ? stats.pendingRequests : "—"}
              </p>
              <p className="mt-1 text-xs text-slate-400">Patients currently awaiting a match</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Completed Donations
                </span>
                <HeartHandshake className="h-5 w-5 text-emerald-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {stats ? stats.completedDonations : "—"}
              </p>
              <p className="mt-1 text-xs text-slate-400">Confirmed completed blood donations</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Section: How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#14243A] sm:text-3xl">
            How HEMORELAY Works
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            A clear, accountable workflow designed for patients, donors, and community volunteers.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Users,
              title: "1. Register as a Donor",
              desc: "Sign up with your blood group, district, and upazila so nearby patients can find you when it matters most.",
            },
            {
              icon: Droplet,
              title: "2. Post or Claim Requests",
              desc: "Patients post verified hospital details. Eligible donors claim a pending request atomically to prevent double-booking.",
            },
            {
              icon: ShieldCheck,
              title: "3. Safe & Verified Completion",
              desc: "Track status from pending to in-progress to done, supported by role-based volunteer and admin oversight.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <item.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Pending Requests Preview */}
      {pending.length > 0 && (
        <section className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Recent Pending Blood Requests
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Urgent requests awaiting an eligible donor match.
                </p>
              </div>
              <Link
                href="/donation-requests"
                className="text-sm font-semibold text-rose-700 hover:underline"
              >
                View all pending requests →
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {pending.map((req) => (
                <div
                  key={req.id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                        {req.bloodGroup}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {req.donationDate} · {req.donationTime}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900">{req.recipientName}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {req.recipientUpazila}, {req.recipientDistrict}
                    </p>
                  </div>
                  <Link
                    href={`/donation-requests/${req.id}`}
                    className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Us Section */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-5 lg:p-12">
          <div className="space-y-4 lg:col-span-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Contact Us</h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Have questions about organizing a blood drive, volunteering, or partnering with
              HEMORELAY? Reach out to our coordination team.
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs text-slate-500">Helpline</p>
                  <p className="font-semibold">{contactInfo?.phone || "Configured via server env"}</p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-4 lg:col-span-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Message</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={contactForm.message}
                onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
                placeholder="How can we help?"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
            >
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
