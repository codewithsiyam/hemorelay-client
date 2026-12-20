"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Calendar, Clock, Droplet, MapPin, SearchX } from "lucide-react";
import { BLOOD_GROUPS, DISTRICTS } from "@/data/bangladesh";
import { apiFetch } from "@/lib/api/client";
import { getUrgencyBadge } from "@/lib/utils";
import { EmptyState, ErrorState } from "@/components/ui/AsyncState";
import { Pagination } from "@/components/ui/Pagination";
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
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      scope: "public",
      page: String(page),
      limit: "9",
      sort: sortByUrgency ? "urgent" : "latest",
    });
    if (bloodGroup) params.set("bloodGroup", bloodGroup);
    if (districtFilter) params.set("district", districtFilter);

    apiFetch<{ items: DonationRequest[]; pagination: PaginationMeta }>(
      `/api/donation-requests?${params.toString()}`
    )
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setPagination(res.pagination);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Unable to load pending donation requests."
        );
        setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bloodGroup, districtFilter, sortByUrgency, page, reloadKey]);

  const retry = () => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-700">
            Live requests
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Pending Blood Donation Requests
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Only open requests with <span className="font-semibold">pending</span> status are
            listed. Select View to sign in and see hospital details before confirming a donation.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div>
            <label htmlFor="bg-filter" className="sr-only">
              Filter by blood group
            </label>
            <select
              id="bg-filter"
              value={bloodGroup}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setBloodGroup(e.target.value);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-rose-600 focus:outline-none sm:w-auto"
            >
              <option value="">All blood groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="district-filter" className="sr-only">
              Filter by district
            </label>
            <select
              id="district-filter"
              value={districtFilter}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setDistrictFilter(e.target.value);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-rose-600 focus:outline-none sm:w-auto"
            >
              <option value="">All 64 districts</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setPage(1);
              setSortByUrgency((value) => !value);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Sort: {sortByUrgency ? "Most Urgent" : "Latest"}
          </button>
        </div>
      </div>

      {!loading && !error && items.length > 0 && (
        <div className="mt-6">
          <BangladeshRequestsMap requests={items} />
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading requests">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState className="mt-8" message={error} onRetry={retry} />
      ) : items.length === 0 ? (
        <EmptyState
          className="mt-10"
          icon={<SearchX className="h-10 w-10" />}
          title="No pending requests match these filters"
          description="Try choosing a different blood group or district, or check back soon. You can also register as a donor to respond quickly when a request appears."
          action={
            <Link
              href="/register"
              className="rounded-xl bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-800"
            >
              Join as a Donor
            </Link>
          }
        />
      ) : (
        <>
          <p className="mt-6 text-xs font-medium text-slate-500" aria-live="polite">
            Showing {items.length} of {pagination?.total ?? items.length} open request
            {(pagination?.total ?? items.length) === 1 ? "" : "s"}
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((req) => {
              const urgency = getUrgencyBadge(req.donationDate, req.donationTime);
              return (
                <article
                  key={req.id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                        <Droplet className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        {req.bloodGroup}
                      </span>
                      <span
                        className={
                          urgency.tone === "critical" || urgency.tone === "expired"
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
                    <dl className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <dt className="sr-only">Location</dt>
                        <dd>
                          {req.recipientUpazila}, {req.recipientDistrict}
                        </dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <dt className="sr-only">Date</dt>
                        <dd>{req.donationDate}</dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <dt className="sr-only">Time</dt>
                        <dd>{req.donationTime}</dd>
                      </div>
                    </dl>
                  </div>

                  <Link
                    href={`/donation-requests/${req.id}`}
                    className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    View Request Details
                  </Link>
                </article>
              );
            })}
          </div>

          {pagination && (
            <div className="mt-8">
              <Pagination
                page={page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                onPageChange={(nextPage) => {
                  setLoading(true);
                  setPage(nextPage);
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
