"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Calendar, Clock, Droplet, MapPin } from "lucide-react";
import { BLOOD_GROUPS, DISTRICTS } from "@/data/bangladesh";
import { apiFetch } from "@/lib/api/client";
import { getUrgencyBadge } from "@/lib/utils";
import type { DonationRequest, PaginationMeta } from "@/types";

const BangladeshRequestsMap = dynamic(
  () => import("@/components/map/BangladeshRequestsMap"),
  { ssr: false, loading: () => <div className="h-72 animate-pulse rounded-2xl bg-white" /> }
);

export default function PublicDonationRequestsPage() {
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [bloodGroup, setBloodGroup] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [sortByUrgency, setSortByUrgency] = useState(true);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ scope: "public", page: String(page), limit: "9" });
    if (bloodGroup) params.set("bloodGroup", bloodGroup);
    apiFetch<{ items: DonationRequest[]; pagination: PaginationMeta }>(
      `/api/donation-requests?${params.toString()}`
    )
      .then((res) => {
        setItems(res.items);
        setPagination(res.pagination);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [bloodGroup, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Pending Blood Donation Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Only open requests with <span className="font-semibold">pending</span> status are listed
            here. Click View to inspect full hospital details and confirm donation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="bg-filter" className="text-xs font-semibold text-slate-600">
            Blood Group:
          </label>
          <select
            id="bg-filter"
            value={bloodGroup}
            onChange={(e) => {
              setBloodGroup(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
          >
            <option value="">All Groups</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by District"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
          >
            <option value="">All Districts</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSortByUrgency((v) => !v)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sort: {sortByUrgency ? "Most Urgent" : "Latest"}
          </button>
        </div>
      </div>

      {items.length > 0 && (
        <div className="mt-6">
          <BangladeshRequestsMap requests={items} />
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Droplet className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">No pending requests found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Try another blood group filter or check back soon.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...items]
              .filter((r) => !districtFilter || r.recipientDistrict === districtFilter)
              .sort((a, b) =>
                sortByUrgency ? a.donationDate.localeCompare(b.donationDate) : 0
              )
              .map((req) => {
              const urgency = getUrgencyBadge(req.donationDate);
              return (
                <div
                  key={req.id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                        <Droplet className="h-3.5 w-3.5 fill-current" />
                        {req.bloodGroup}
                      </span>
                      <span
                        className={
                          urgency.tone === "critical"
                            ? "rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700"
                            : urgency.tone === "soon"
                              ? "rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700"
                              : "rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600"
                        }
                      >
                        {urgency.label}
                      </span>
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-slate-900">{req.recipientName}</h2>
                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {req.recipientUpazila}, {req.recipientDistrict}
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {req.donationDate}
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {req.donationTime}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/donation-requests/${req.id}`}
                    className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    View Request Details
                  </Link>
                </div>
              );
            })}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-xs font-medium text-slate-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
