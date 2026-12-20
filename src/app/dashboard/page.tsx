"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Droplet,
  HandCoins,
  HeartPulse,
  PlusCircle,
  Search,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/features/auth/AuthProvider";
import { EligibilityCooldownCard } from "@/components/dashboard/EligibilityCooldownCard";
import { DonationHistoryCard } from "@/components/dashboard/DonationHistoryCard";
import { ErrorState } from "@/components/ui/AsyncState";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { apiFetch } from "@/lib/api/client";
import { formatBdt } from "@/lib/utils";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

interface DashboardSummary {
  totalDonors: number;
  totalFundingBdt: number;
  totalRequests: number;
  bloodGroupDemand?: Array<{ bloodGroup: string; count: number }>;
}

interface TrendPoint {
  label: string;
  total: number;
  completed: number;
}

const CHART_GRID = "var(--chart-grid)";
const CHART_TEXT = "var(--chart-text)";
const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--foreground)",
  fontSize: 12,
};

export default function DashboardHomePage() {
  const { user } = useAuth();
  const [recentRequests, setRecentRequests] = useState<DonationRequest[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [trendsLoading, setTrendsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        if (user.role === "donor") {
          const res = await apiFetch<{ items: DonationRequest[] }>(
            "/api/donation-requests?scope=mine&limit=3",
            { requireAuth: true }
          );
          if (cancelled) return;
          setRecentRequests(res.items);
          setSummary(null);
        } else {
          const data = await apiFetch<DashboardSummary>("/api/dashboard/summary", {
            requireAuth: true,
          });
          if (cancelled) return;
          setSummary(data);
          setRecentRequests([]);
        }
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Unable to load your dashboard data."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [user, refreshKey]);

  useEffect(() => {
    if (!user || user.role === "donor") return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setTrendsLoading(true);
      try {
        const res = await apiFetch<{ series: TrendPoint[] }>(
          `/api/dashboard/donation-trends?period=${period}`,
          { requireAuth: true }
        );
        if (!cancelled) setTrends(res.series ?? []);
      } catch {
        if (!cancelled) setTrends([]);
      } finally {
        if (!cancelled) setTrendsLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [user, period, refreshKey]);

  const refresh = () => setRefreshKey((key) => key + 1);

  const handleStatusChange = async (id: string, status: "done" | "canceled") => {
    try {
      await apiFetch(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(status === "done" ? "Request marked as done" : "Request canceled");
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/api/donation-requests/${deleteId}`, {
        method: "DELETE",
        requireAuth: true,
      });
      toast.success("Donation request deleted");
      setDeleteId(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (!user) return null;

  const isAdmin = user.role === "admin";
  const isStaff = user.role === "admin" || user.role === "volunteer";

  return (
    <div className="space-y-7">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-rose-200/70 bg-gradient-to-br from-rose-700 via-rose-800 to-[#4c0519] p-6 text-white shadow-sm sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
              <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
              {user.role} dashboard
            </p>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back, {user.name}
            </h1>
            <p className="mt-2 text-sm text-rose-100">
              {user.role === "donor"
                ? "Every donation you make can save up to three lives. Keep your availability up to date."
                : "Monitor donations, coordinate requests, and keep your community responsive."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
                <Droplet className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                {user.bloodGroup}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
                {user.upazila}, {user.district}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 capitalize">
                {user.role}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(user.role === "donor" || isAdmin) && (
              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-rose-800 shadow-sm transition hover:bg-rose-50"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Create Request
              </Link>
            )}
            <Link
              href="/search-donors"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Find Donors
            </Link>
          </div>
        </div>
      </section>

      {error && <ErrorState message={error} onRetry={refresh} />}

      {/* Admin & Volunteer Overview */}
      {isStaff && (
        <>
          <section aria-label="Community overview" className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Donors
                </span>
                <span className="rounded-xl bg-rose-50 p-2 text-rose-700">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums text-slate-900">
                {loading ? (
                  <span className="inline-block h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
                ) : summary ? (
                  summary.totalDonors.toLocaleString()
                ) : (
                  "—"
                )}
              </p>
              <p className="mt-1 text-xs text-slate-500">Registered blood donors</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Verified Funding
                </span>
                <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
                  <HandCoins className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums text-slate-900">
                {loading ? (
                  <span className="inline-block h-8 w-28 animate-pulse rounded-lg bg-slate-100" />
                ) : summary ? (
                  formatBdt(summary.totalFundingBdt)
                ) : (
                  "—"
                )}
              </p>
              <p className="mt-1 text-xs text-slate-500">Stripe webhook-verified payments only</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Donation Requests
                </span>
                <span className="rounded-xl bg-sky-50 p-2 text-sky-700">
                  <Droplet className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums text-slate-900">
                {loading ? (
                  <span className="inline-block h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
                ) : summary ? (
                  summary.totalRequests.toLocaleString()
                ) : (
                  "—"
                )}
              </p>
              <p className="mt-1 text-xs text-slate-500">All blood requests recorded</p>
            </div>
          </section>

          {/* Daily / Weekly / Monthly Chart */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Donation Request Trends</h2>
                <p className="text-xs text-slate-500">
                  Total and completed requests for the selected cadence
                </p>
              </div>
              <div
                className="flex gap-1 rounded-xl bg-slate-100 p-1"
                role="group"
                aria-label="Trend period"
              >
                {(["daily", "weekly", "monthly"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={period === p}
                    onClick={() => setPeriod(p)}
                    className={
                      period === p
                        ? "rounded-lg bg-white px-3 py-1.5 text-xs font-semibold capitalize text-slate-900 shadow-sm"
                        : "rounded-lg px-3 py-1.5 text-xs font-medium capitalize text-slate-600 hover:text-slate-900"
                    }
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 h-72 w-full">
              {trendsLoading ? (
                <div className="h-full animate-pulse rounded-xl bg-slate-100" />
              ) : trends.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-500">
                  No donation request trend data recorded for this period yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trends} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: CHART_TEXT }}
                      tickLine={false}
                      axisLine={{ stroke: CHART_GRID }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: CHART_TEXT }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "var(--surface-muted)" }} />
                    <Bar dataKey="total" name="Total Requests" fill="#e11d48" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="completed" name="Completed" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>

          {/* Blood Group Demand Analytics */}
          {summary?.bloodGroupDemand && summary.bloodGroupDemand.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Blood Group Demand</h2>
              <p className="text-xs text-slate-500">
                Recorded donation requests grouped by required blood group
              </p>
              <div className="mt-5 h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={summary.bloodGroupDemand}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis
                      dataKey="bloodGroup"
                      tick={{ fontSize: 12, fill: CHART_TEXT }}
                      tickLine={false}
                      axisLine={{ stroke: CHART_GRID }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: CHART_TEXT }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "var(--surface-muted)" }} />
                    <Bar dataKey="count" name="Requests" fill="#64748b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}
        </>
      )}

      {/* Donor Eligibility Cooldown Tracker */}
      {user.role === "donor" && (
        <EligibilityCooldownCard
          lastDonationDate={user.lastDonationDate}
          nextEligibleDate={user.nextEligibleDate}
        />
      )}

      {/* Donor completed-donation history */}
      {user.role === "donor" && <DonationHistoryCard />}

      {/* Donor quick links */}
      {user.role === "donor" && (
        <section className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/search-donors"
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="inline-flex rounded-xl bg-rose-50 p-2.5 text-rose-700">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-bold text-slate-900">Search Donors</p>
            <p className="mt-1 text-xs text-slate-600">
              Find compatible donors by blood group, district and upazila.
            </p>
          </Link>
          <Link
            href="/dashboard/my-donation-requests"
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="inline-flex rounded-xl bg-sky-50 p-2.5 text-sky-700">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-bold text-slate-900">My Requests &amp; Pledges</p>
            <p className="mt-1 text-xs text-slate-600">
              Track requests you created and donations you have claimed.
            </p>
          </Link>
          <Link
            href="/dashboard/funding"
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="inline-flex rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <HandCoins className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-bold text-slate-900">Community Funding</p>
            <p className="mt-1 text-xs text-slate-600">
              Support the platform with a secure Stripe contribution.
            </p>
          </Link>
        </section>
      )}

      {/* Donor Recent 3 Requests (hidden entirely when none exist, per PDF Sec 4.1) */}
      {user.role === "donor" && !loading && recentRequests.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Your Recent Donation Requests</h2>
              <p className="text-xs text-slate-500">Your three most recent requests</p>
            </div>
            <Link
              href="/dashboard/my-donation-requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
            >
              View all requests
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto thin-scrollbar">
            <table className="data-table w-full text-left text-sm">
              <caption className="sr-only">Your three most recent donation requests</caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th scope="col" className="py-3 pr-4">Recipient</th>
                  <th scope="col" className="py-3 pr-4">Location</th>
                  <th scope="col" className="py-3 pr-4">Date &amp; Time</th>
                  <th scope="col" className="py-3 pr-4">Blood</th>
                  <th scope="col" className="py-3 pr-4">Status</th>
                  <th scope="col" className="py-3 pr-4">Donor Info</th>
                  <th scope="col" className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentRequests.map((req) => (
                  <tr key={req.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">{req.recipientName}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {req.recipientUpazila}, {req.recipientDistrict}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-slate-600">
                      {req.donationDate} · {req.donationTime}
                    </td>
                    <td className="py-3 pr-4 font-bold text-rose-700">{req.bloodGroup}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {req.status === "inprogress" && req.donorName ? (
                        <div>
                          <p className="font-semibold text-slate-800">{req.donorName}</p>
                          <p>{req.donorEmail}</p>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {req.status === "pending" && !isStaff && (
                          <>
                            <Link
                              href={`/dashboard/donation-requests/${req.id}/edit`}
                              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteId(req.id)}
                              className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {req.status === "inprogress" && isStaff && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(req.id, "done")}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
                            >
                              Done
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(req.id, "canceled")}
                              className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-amber-700"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        <Link
                          href={`/donation-requests/${req.id}`}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Only pending requests can be edited or deleted.
          </p>
        </section>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Delete Donation Request?"
        description="This removes the request from active listings and cannot be undone."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteId(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Keep Request
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-800"
            >
              Delete Request
            </button>
          </>
        }
      />
    </div>
  );
}
