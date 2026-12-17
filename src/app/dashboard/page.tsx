"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Droplet, HandCoins, Users } from "lucide-react";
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
import { apiFetch } from "@/lib/api/client";
import { formatBdt } from "@/lib/utils";
import type { DonationRequest } from "@/types";
import { toast } from "sonner";

export default function DashboardHomePage() {
  const { user } = useAuth();
  const [recentRequests, setRecentRequests] = useState<DonationRequest[]>([]);
  const [summary, setSummary] = useState<{
    totalDonors: number;
    totalFundingBdt: number;
    totalRequests: number;
    bloodGroupDemand?: Array<{ bloodGroup: string; count: number }>;
  } | null>(null);
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");
  const [trends, setTrends] = useState<Array<{ label: string; total: number; completed: number }>>(
    []
  );
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadDonorRecent = useCallback(async () => {
    const res = await apiFetch<{ items: DonationRequest[] }>(
      "/api/donation-requests?scope=mine&limit=3",
      { requireAuth: true }
    );
    setRecentRequests(res.items);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.role === "donor") {
      loadDonorRecent().catch(() => setRecentRequests([]));
    } else {
      apiFetch<{
        totalDonors: number;
        totalFundingBdt: number;
        totalRequests: number;
        bloodGroupDemand?: Array<{ bloodGroup: string; count: number }>;
      }>("/api/dashboard/summary", { requireAuth: true })
        .then(setSummary)
        .catch(() => setSummary(null));
    }
  }, [user, loadDonorRecent]);

  useEffect(() => {
    if (!user || user.role === "donor") return;
    apiFetch<{ series: Array<{ label: string; total: number; completed: number }> }>(
      `/api/dashboard/donation-trends?period=${period}`,
      { requireAuth: true }
    )
      .then((res) => setTrends(res.series))
      .catch(() => setTrends([]));
  }, [user, period]);

  const handleStatusChange = async (id: string, status: "done" | "canceled") => {
    try {
      await apiFetch(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(`Request marked as ${status}`);
      loadDonorRecent();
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
      loadDonorRecent();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
          {user.role} Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Welcome back, {user.name}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Blood Group: <strong>{user.bloodGroup}</strong> · Location: {user.upazila},{" "}
          {user.district}
        </p>
      </div>

      {/* Admin & Volunteer Overview */}
      {(user.role === "admin" || user.role === "volunteer") && (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">Total Donors</span>
                <Users className="h-5 w-5 text-rose-700" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {summary ? summary.totalDonors : "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Total Verified Funding
                </span>
                <HandCoins className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {summary ? formatBdt(summary.totalFundingBdt) : "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Total Donation Requests
                </span>
                <Droplet className="h-5 w-5 text-rose-700" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {summary ? summary.totalRequests : "—"}
              </p>
            </div>
          </div>

          {/* Daily / Weekly / Monthly Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Donation Request Trends</h2>
                <p className="text-xs text-slate-500">
                  Database-backed total and completed donation requests
                </p>
              </div>
              <div className="flex gap-1.5 rounded-lg bg-slate-100 p-1">
                {(["daily", "weekly", "monthly"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={
                      period === p
                        ? "rounded-md bg-white px-3 py-1 text-xs font-semibold capitalize text-slate-900 shadow-sm"
                        : "px-3 py-1 text-xs font-medium capitalize text-slate-600"
                    }
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 h-72 w-full">
              {trends.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No donation request trend data recorded for this period yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="total" name="Total Requests" fill="#be123c" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="completed" name="Completed" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Blood Group Demand Analytics */}
          {summary?.bloodGroupDemand && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Blood Group Demand Distribution</h2>
              <p className="text-xs text-slate-500">
                Total donation requests grouped by blood group from MongoDB
              </p>
              <div className="mt-5 h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary.bloodGroupDemand}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="bloodGroup" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Requests" fill="#0f172a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}

      {/* Donor 90-Day Eligibility Cooldown Tracker */}
      {user.role === "donor" && (
        <EligibilityCooldownCard
          lastDonationDate={user.lastDonationDate}
          nextEligibleDate={user.nextEligibleDate}
        />
      )}

      {/* Donor Recent 3 Requests (Hidden entirely if none exist, per PDF Sec 4.1) */}
      {user.role === "donor" && recentRequests.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Your Recent Donation Requests</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Recipient</th>
                  <th className="py-3 pr-4">Location</th>
                  <th className="py-3 pr-4">Date & Time</th>
                  <th className="py-3 pr-4">Blood</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Donor Info</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentRequests.map((req) => (
                  <tr key={req.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">{req.recipientName}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {req.recipientUpazila}, {req.recipientDistrict}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {req.donationDate} · {req.donationTime}
                    </td>
                    <td className="py-3 pr-4 font-bold text-rose-700">{req.bloodGroup}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                        {req.status}
                      </span>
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
                        {req.status === "inprogress" && req.donorId === user.id && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(req.id, "done")}
                              className="rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white"
                            >
                              Done
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(req.id, "canceled")}
                              className="rounded bg-amber-600 px-2 py-1 text-xs font-semibold text-white"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        <Link
                          href={`/donation-requests/${req.id}`}
                          className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-700"
                        >
                          View
                        </Link>
                        <Link
                          href={`/dashboard/donation-requests/${req.id}/edit`}
                          className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-700"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteId(req.id)}
                          className="rounded border border-rose-200 px-2 py-1 text-xs font-semibold text-rose-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5">
            <Link
              href="/dashboard/my-donation-requests"
              className="inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              View My All Requests
            </Link>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Delete Donation Request?</h3>
            <p className="mt-1 text-xs text-slate-600">
              This action removes the donation request from active listings.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
