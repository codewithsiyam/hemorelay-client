"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, CheckCircle2, Droplet, History } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import type { DonationRequest, PaginationMeta } from "@/types";

interface PledgedDoneResponse {
  items: DonationRequest[];
  pagination?: PaginationMeta;
}

/**
 * Donor's completed-donation timeline. Data comes from the private `pledged`
 * scope filtered to `done` — only requests this donor actually completed.
 */
export function DonationHistoryCard() {
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiFetch<PledgedDoneResponse>(
          "/api/donation-requests?scope=pledged&status=done&page=1&limit=5",
          { requireAuth: true }
        );
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.pagination?.total ?? res.items.length);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load donation history.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <History className="h-4 w-4 text-rose-700" aria-hidden="true" />
            My Donation History
          </h2>
          <p className="text-xs text-slate-500">
            Completed donations assigned to you
            {!loading && !error ? ` · ${total} total` : ""}
          </p>
        </div>
        <Link
          href="/dashboard/my-donation-requests"
          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
        >
          View all my requests
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-14 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : error ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          {error}
        </p>
      ) : items.length === 0 ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <Droplet className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">No completed donations yet</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Claim a pending request and mark it done to start your donation history.
              </p>
            </div>
          </div>
          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-800"
          >
            Browse Pending Requests
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ol className="mt-5 space-y-3">
          {items.map((req) => (
            <li
              key={req.id}
              className={cn(
                "flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3"
              )}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {req.recipientName}
                  <span className="ml-2 inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                    {req.bloodGroup}
                  </span>
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-600">
                  {req.hospitalName} · {req.recipientUpazila}, {req.recipientDistrict}
                </p>
              </div>
              <p className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-700">
                <CalendarCheck2 className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
                {req.donationDate}
              </p>
              <Link
                href={`/donation-requests/${req.id}`}
                className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                View
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
