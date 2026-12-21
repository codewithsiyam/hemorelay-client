"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Clock,
  Droplet,
  Medal,
  RefreshCw,
  Star,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/utils";

interface AnalyticsData {
  totalRequests: number;
  statusCounts: { pending: number; inprogress: number; done: number; canceled: number };
  completionRate: number;
  cancellationRate: number;
  avgResponseHours: number | null;
  claimedRequests: number;
  topDistricts: Array<{ district: string; count: number }>;
  topDonors: Array<{
    donorId: string;
    name: string;
    avatar: string | null;
    bloodGroup: string;
    district: string;
    upazila: string;
    completed: number;
  }>;
  feedbackCount: number;
  averageRating: number | null;
}

const BAR_COLORS = ["#D7193F", "#e04463", "#e86b84", "#ec8a9e", "#f0a5b4", "#f4bcc7", "#f7d0d8", "#fae3e8"];

function formatHours(value: number | null): string {
  if (value == null) return "—";
  if (value < 1) return `${Math.round(value * 60)} min`;
  if (value < 48) return `${value} hr`;
  return `${Math.round((value / 24) * 10) / 10} days`;
}

export function ResponseAnalyticsPanel() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch<AnalyticsData>("/api/dashboard/analytics", {
          requireAuth: true,
        });
        if (cancelled) return;
        setData(res);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load response analytics.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reloadKey]);

  return (
    <section
      aria-labelledby="analytics-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="analytics-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Activity className="h-4 w-4 text-rose-700" aria-hidden="true" />
            Response Analytics
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Live operational metrics from real requests, claims, completed donations and requester feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={load}
            className="rounded-lg bg-white px-3 py-1.5 font-semibold text-rose-800 ring-1 ring-inset ring-rose-200"
          >
            Retry
          </button>
        </div>
      ) : loading && !data ? (
        <div className="mt-5 space-y-4" aria-hidden="true">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      ) : data ? (
        <div className="mt-5 space-y-6">
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <dt className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Completion rate
                <Target className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              </dt>
              <dd className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
                {data.completionRate}%
              </dd>
              <p className="text-[11px] text-slate-500">
                {data.statusCounts.done} done · {data.statusCounts.canceled} canceled ({data.cancellationRate}%)
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <dt className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Avg. time to claim
                <Clock className="h-4 w-4 text-sky-600" aria-hidden="true" />
              </dt>
              <dd className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
                {formatHours(data.avgResponseHours)}
              </dd>
              <p className="text-[11px] text-slate-500">
                {data.claimedRequests} request{data.claimedRequests === 1 ? "" : "s"} claimed so far
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <dt className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Requester rating
                <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
              </dt>
              <dd className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
                {data.averageRating != null ? `${data.averageRating}/5` : "—"}
              </dd>
              <p className="text-[11px] text-slate-500">
                {data.feedbackCount > 0
                  ? `From ${data.feedbackCount} verified thank-you${data.feedbackCount === 1 ? "" : "s"}`
                  : "No feedback received yet"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <dt className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Open pipeline
                <TrendingUp className="h-4 w-4 text-rose-700" aria-hidden="true" />
              </dt>
              <dd className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
                {data.statusCounts.pending + data.statusCounts.inprogress}
              </dd>
              <p className="text-[11px] text-slate-500">
                {data.statusCounts.pending} pending · {data.statusCounts.inprogress} in progress · {data.totalRequests} total
              </p>
            </div>
          </dl>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
            <div className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Demand by district</h3>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <Droplet className="h-3 w-3 text-rose-600" aria-hidden="true" />
                  All requests
                </span>
              </div>
              {data.topDistricts.length === 0 ? (
                <p className="mt-8 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-500">
                  District demand appears after requests are created.
                </p>
              ) : (
                <div className="mt-3 h-64 w-full" aria-label="Bar chart of requests by district">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.topDistricts}
                      layout="vertical"
                      margin={{ top: 4, right: 18, bottom: 4, left: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="district"
                        width={86}
                        tick={{ fontSize: 11, fill: "#334155", fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(215, 25, 63, 0.06)" }}
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #e2e8f0",
                          fontSize: 12,
                          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
                        }}
                        formatter={(value) => [`${value} request${Number(value) === 1 ? "" : "s"}`, "Demand"]}
                      />
                      <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={16}>
                        {data.topDistricts.map((entry, index) => (
                          <Cell key={entry.district} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Medal className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  Top donors
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <Users className="h-3 w-3" aria-hidden="true" />
                  Completed only
                </span>
              </div>
              {data.topDonors.length === 0 ? (
                <p className="mt-8 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-500">
                  Top donors appear after completed donations are recorded.
                </p>
              ) : (
                <ol className="mt-3 space-y-2">
                  {data.topDonors.map((donor, index) => (
                    <li
                      key={donor.donorId}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5"
                    >
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold",
                          index === 0
                            ? "bg-amber-100 text-amber-800"
                            : index === 1
                              ? "bg-slate-200 text-slate-700"
                              : "bg-rose-50 text-rose-700"
                        )}
                      >
                        {index + 1}
                      </span>
                      {donor.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={donor.avatar}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#172B4D] text-xs font-bold text-white">
                          {donor.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">{donor.name}</p>
                        <p className="truncate text-[11px] text-slate-500">
                          {donor.bloodGroup ? `${donor.bloodGroup} · ` : ""}
                          {donor.upazila ? `${donor.upazila}, ` : ""}
                          {donor.district || "Bangladesh"}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                        {donor.completed} done
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
