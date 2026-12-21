"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  CalendarCheck2,
  Droplet,
  HeartPulse,
  Printer,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import { escapeHtml, printHtmlDocument } from "@/lib/print";
import { cn } from "@/lib/utils";
import type { ImpactStats } from "@/types";

const MILESTONES = [
  {
    count: 1,
    title: "First Drop",
    description: "Your first completed donation — the start of saving lives.",
    icon: Droplet,
    tone: "bg-rose-50 text-rose-700 ring-rose-200",
  },
  {
    count: 3,
    title: "Life Saver",
    description: "Three completed donations — up to nine lives impacted.",
    icon: HeartPulse,
    tone: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  {
    count: 5,
    title: "Community Guardian",
    description: "Five completed donations — a dependable local hero.",
    icon: ShieldCheck,
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  {
    count: 10,
    title: "Blood Champion",
    description: "Ten completed donations — an extraordinary commitment.",
    icon: Trophy,
    tone: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  {
    count: 20,
    title: "HEMORELAY Legend",
    description: "Twenty completed donations — a lasting legacy of giving.",
    icon: Award,
    tone: "bg-violet-50 text-violet-700 ring-violet-200",
  },
] as const;

function buildCertificateHtml(input: {
  name: string;
  bloodGroup: string;
  donationDate: string | null;
  stats: ImpactStats;
  issuedOn: string;
}): string {
  const name = escapeHtml(input.name);
  const group = escapeHtml(input.bloodGroup);
  const lastDate = escapeHtml(input.donationDate ?? input.issuedOn);
  return `
  <div style="position:relative;border:10px solid #172B4D;padding:10px;min-height:180mm;background:#fff;">
    <div style="border:2px solid #D7193F;padding:36px 44px;min-height:calc(180mm - 40px);display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(135deg,#ffffff 0%,#fff7f9 55%,#f4f7fb 100%);">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;">
        <div>
          <div style="font-size:26px;font-weight:900;letter-spacing:1px;color:#172B4D;">HEMO<span style="color:#D7193F;">RELAY</span></div>
          <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#64748b;margin-top:2px;">Connecting Donors &middot; Delivering Hope</div>
        </div>
        <div style="width:64px;height:64px;border-radius:50%;background:#D7193F;color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:900;">&#10084;</div>
      </div>

      <div style="text-align:center;margin:26px 0 10px;">
        <div style="font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#D7193F;font-weight:700;">Certificate of Appreciation</div>
        <div style="font-size:13px;color:#475569;margin-top:10px;">This certifies that</div>
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:44px;font-weight:700;color:#172B4D;margin:10px 0 6px;line-height:1.1;">${name}</div>
        <div style="font-size:13px;color:#475569;max-width:560px;margin:0 auto;line-height:1.7;">
          blood group <strong style="color:#D7193F;">${group}</strong>, has generously completed
          <strong>${input.stats.completedDonations}</strong> voluntary blood donation${input.stats.completedDonations === 1 ? "" : "s"} through HEMORELAY,
          potentially saving up to <strong>${input.stats.livesImpacted}</strong> lives. We gratefully recognise this act of humanity and service to our community.
        </div>
      </div>

      <div style="display:flex;justify-content:center;gap:14px;margin:18px 0;">
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px 22px;text-align:center;background:#fff;min-width:130px;">
          <div style="font-size:22px;font-weight:900;color:#172B4D;">${input.stats.completedDonations}</div>
          <div style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#64748b;">Donations</div>
        </div>
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px 22px;text-align:center;background:#fff;min-width:130px;">
          <div style="font-size:22px;font-weight:900;color:#D7193F;">${input.stats.livesImpacted}</div>
          <div style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#64748b;">Lives Impacted</div>
        </div>
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px 22px;text-align:center;background:#fff;min-width:130px;">
          <div style="font-size:22px;font-weight:900;color:#172B4D;">${escapeHtml(input.stats.feedbackCount > 0 && input.stats.averageRating != null ? `${input.stats.averageRating}/5` : "—")}</div>
          <div style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#64748b;">Thanks Rating</div>
        </div>
      </div>

      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-top:18px;">
        <div style="font-size:11px;color:#475569;line-height:1.7;">
          Most recent completed donation: <strong>${lastDate}</strong><br/>
          Certificate issued: <strong>${escapeHtml(input.issuedOn)}</strong>
        </div>
        <div style="text-align:center;">
          <div style="font-family:Georgia,serif;font-style:italic;font-size:20px;color:#172B4D;border-bottom:1px solid #94a3b8;padding:0 26px 4px;">HEMORELAY</div>
          <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#64748b;margin-top:6px;">Community Team</div>
        </div>
      </div>
    </div>
  </div>`;
}

export function MilestoneCertificate() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ImpactStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const data = await apiFetch<ImpactStats>("/api/users/me/impact", { requireAuth: true });
        if (cancelled) return;
        setStats(data);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load your donor milestones.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  if (!user) return null;

  const completed = stats?.completedDonations ?? 0;
  const nextMilestone = MILESTONES.find((m) => completed < m.count);
  const progress = nextMilestone
    ? Math.min(100, Math.round((completed / nextMilestone.count) * 100))
    : 100;

  const handlePrintCertificate = () => {
    if (!stats || completed < 1) return;
    const issuedOn = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
    printHtmlDocument(
      `HEMORELAY Certificate — ${user.name}`,
      buildCertificateHtml({
        name: user.name,
        bloodGroup: user.bloodGroup,
        donationDate: stats.lastCompletedAt
          ? new Date(stats.lastCompletedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : null,
        stats,
        issuedOn,
      }),
      `@page { size: A4 landscape; margin: 8mm; } .sheet { page-break-inside: avoid; }`
    );
  };

  return (
    <section
      aria-labelledby="milestones-heading"
      className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-rose-50 via-white to-slate-50 p-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Donor milestones
          </p>
          <h2 id="milestones-heading" className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
            Badges &amp; Life Saver Certificate
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-600">
            Milestones unlock automatically from your completed donations. Each completed donation can
            help up to three people.
          </p>
        </div>
        <button
          type="button"
          onClick={handlePrintCertificate}
          disabled={!stats || completed < 1}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#172B4D] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print Certificate
        </button>
      </div>

      <div className="space-y-6 p-6">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : error ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            {error}
          </p>
        ) : stats ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Completed donations
                  </span>
                  <Droplet className="h-4 w-4 text-rose-700" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">{completed}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Lives potentially impacted
                  </span>
                  <HeartPulse className="h-4 w-4 text-rose-700" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
                  {stats.livesImpacted}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Requester thanks rating
                  </span>
                  <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
                  {stats.feedbackCount > 0 && stats.averageRating != null
                    ? `${stats.averageRating}/5`
                    : "—"}
                </p>
                <p className="text-[11px] text-slate-500">
                  {stats.feedbackCount > 0
                    ? `${stats.feedbackCount} rating${stats.feedbackCount === 1 ? "" : "s"} from requesters`
                    : "No feedback received yet"}
                </p>
              </div>
            </div>

            {nextMilestone ? (
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>
                    Next badge: {nextMilestone.title} at {nextMilestone.count} completed donation
                    {nextMilestone.count === 1 ? "" : "s"}
                  </span>
                  <span className="tabular-nums text-slate-500">
                    {completed}/{nextMilestone.count}
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-400 transition-[width] duration-700"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                Every HEMORELAY milestone unlocked — thank you for your extraordinary commitment.
              </p>
            )}

            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {MILESTONES.map((milestone) => {
                const achieved = completed >= milestone.count;
                const Icon = milestone.icon;
                return (
                  <li
                    key={milestone.count}
                    className={cn(
                      "rounded-2xl border p-4 transition",
                      achieved
                        ? "border-slate-200 bg-white shadow-sm"
                        : "border-dashed border-slate-200 bg-slate-50/50 opacity-70"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset",
                          achieved ? milestone.tone : "bg-slate-100 text-slate-400 ring-slate-200"
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                          achieved
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
                            : "bg-slate-100 text-slate-500"
                        )}
                      >
                        {achieved ? "Unlocked" : `${milestone.count} needed`}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-900">{milestone.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                      {milestone.description}
                    </p>
                  </li>
                );
              })}
            </ul>

            {completed < 1 && (
              <p className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                <CalendarCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-700" aria-hidden="true" />
                Complete your first donation through HEMORELAY to unlock the First Drop badge and your
                printable Life Saver Certificate.
              </p>
            )}
          </>
        ) : null}
      </div>
    </section>
  );
}
