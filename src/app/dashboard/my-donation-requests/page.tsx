"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Eye,
  HandHeart,
  ListChecks,
  Pencil,
  PlusCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { EmptyState, ErrorState } from "@/components/ui/AsyncState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { apiFetch } from "@/lib/api/client";
import type { DonationRequest, PaginationMeta } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type ScopeTab = "mine" | "pledged";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export default function MyDonationRequestsPage() {
  const [tab, setTab] = useState<ScopeTab>("mine");
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(null);
  const [statusAction, setStatusAction] = useState<{
    request: DonationRequest;
    status: "done" | "canceled";
  } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          scope: tab,
          page: String(page),
          limit: "10",
        });
        if (statusFilter) params.set("status", statusFilter);
        const res = await apiFetch<{ items: DonationRequest[]; pagination: PaginationMeta }>(
          `/api/donation-requests?${params.toString()}`,
          { requireAuth: true }
        );
        if (cancelled) return;
        setItems(res.items);
        setPagination(res.pagination);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setItems([]);
        setPagination(null);
        setError(err instanceof Error ? err.message : "Unable to load donation requests.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [tab, page, statusFilter, reloadKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  const changeTab = (next: ScopeTab) => {
    if (next === tab) return;
    setTab(next);
    setPage(1);
    setItems([]);
  };

  // Optimistic status update with rollback if the request fails.
  const handleStatusUpdate = async () => {
    if (!statusAction) return;
    const { request, status } = statusAction;
    const previous = items;
    setBusy(true);
    setStatusAction(null);
    setItems((prev) =>
      prev.map((item) => (item.id === request.id ? { ...item, status } : item))
    );
    try {
      await apiFetch(`/api/donation-requests/${request.id}/status`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "done"
          ? "Donation marked as done. Thank you for saving a life!"
          : "Donation canceled."
      );
      refresh();
    } catch (err) {
      setItems(previous);
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setBusy(false);
    }
  };

  // Optimistic delete: drop the row now, restore it if the API rejects.
  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const previous = items;
    setBusy(true);
    setDeleteTarget(null);
    setItems((prev) => prev.filter((item) => item.id !== target.id));
    try {
      await apiFetch(`/api/donation-requests/${target.id}`, {
        method: "DELETE",
        requireAuth: true,
      });
      toast.success("Donation request deleted");
      refresh();
    } catch (err) {
      setItems(previous);
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
            Donation requests
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            My Donation Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track requests you created and donations you have pledged to give.
          </p>
        </div>
        <Link
          href="/dashboard/create-donation-request"
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-800"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          New Request
        </Link>
      </div>

      {/* Scope tabs */}
      <div
        role="tablist"
        aria-label="Request ownership"
        className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "mine"}
          onClick={() => changeTab("mine")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition",
            tab === "mine"
              ? "bg-rose-700 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <ListChecks className="h-4 w-4" aria-hidden="true" />
          Requests I Created
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "pledged"}
          onClick={() => changeTab("pledged")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition",
            tab === "pledged"
              ? "bg-rose-700 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <HandHeart className="h-4 w-4" aria-hidden="true" />
          My Pledges
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="status-filter" className="text-xs font-semibold text-slate-600">
            Status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs text-slate-500" aria-live="polite">
          {loading
            ? "Loading…"
            : `${pagination?.total ?? items.length} ${
                tab === "mine" ? "created" : "pledged"
              } request${(pagination?.total ?? items.length) === 1 ? "" : "s"}`}
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto thin-scrollbar">
            <table className="data-table table-stack w-full text-left text-sm">
              <caption className="sr-only">
                {tab === "mine"
                  ? "Donation requests you created"
                  : "Donation requests you have pledged to donate for"}
              </caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Recipient</th>
                  <th scope="col" className="px-4 py-3">Location</th>
                  <th scope="col" className="px-4 py-3">Date &amp; Time</th>
                  <th scope="col" className="px-4 py-3">Blood</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">
                    {tab === "mine" ? "Donor Info" : "Requester"}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [1, 2, 3, 4].map((row) => (
                    <tr key={row}>
                      {[1, 2, 3, 4, 5, 6, 7].map((cell) => (
                        <td key={cell} className="px-4 py-4">
                          <Skeleton className="h-4 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : items.length === 0 ? (
                  <tr className="table-empty-row">
                    <td colSpan={7} className="px-4 py-10">
                      <EmptyState
                        className="border-0 bg-transparent py-4 shadow-none"
                        icon={
                          tab === "mine" ? (
                            <CalendarClock className="h-9 w-9" />
                          ) : (
                            <HandHeart className="h-9 w-9" />
                          )
                        }
                        title={
                          statusFilter
                            ? "No requests match this status"
                            : tab === "mine"
                              ? "You have not created any donation requests yet"
                              : "You have not pledged to any donation yet"
                        }
                        description={
                          statusFilter
                            ? "Try a different status filter to see more of your requests."
                            : tab === "mine"
                              ? "Create a request when a patient needs blood and nearby donors will be able to respond."
                              : "Open any pending public request and select Donate Now to pledge your donation."
                        }
                        action={
                          statusFilter ? (
                            <button
                              type="button"
                              onClick={() => {
                                setStatusFilter("");
                                setPage(1);
                              }}
                              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Clear filter
                            </button>
                          ) : tab === "mine" ? (
                            <Link
                              href="/dashboard/create-donation-request"
                              className="rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-800"
                            >
                              Create a Request
                            </Link>
                          ) : (
                            <Link
                              href="/donation-requests"
                              className="rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-800"
                            >
                              Browse Pending Requests
                            </Link>
                          )
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  items.map((req) => (
                    <tr key={req.id} className="align-top transition hover:bg-slate-50/70">
                      <td data-label="Recipient" className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{req.recipientName}</p>
                        <p className="text-[11px] text-slate-500">{req.hospitalName}</p>
                      </td>
                      <td data-label="Location" className="px-4 py-3.5 text-slate-600">
                        {req.recipientUpazila}, {req.recipientDistrict}
                      </td>
                      <td data-label="Date &amp; Time" className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {req.donationDate} · {req.donationTime}
                      </td>
                      <td data-label="Blood" className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                          {req.bloodGroup}
                        </span>
                      </td>
                      <td data-label="Status" className="px-4 py-3.5">
                        <StatusBadge status={req.status} />
                      </td>
                      <td
                        data-label={tab === "mine" ? "Donor Info" : "Requester"}
                        className="px-4 py-3.5 text-xs text-slate-600"
                      >
                        {tab === "mine" ? (
                          req.status === "inprogress" && req.donorName ? (
                            <div>
                              <p className="font-semibold text-slate-800">{req.donorName}</p>
                              <p>{req.donorEmail}</p>
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )
                        ) : (
                          <div>
                            <p className="font-semibold text-slate-800">{req.requesterName}</p>
                            {req.requesterEmail && <p>{req.requesterEmail}</p>}
                          </div>
                        )}
                      </td>
                      <td data-label="Actions" className="px-4 py-3.5">
                        <div className="table-actions flex flex-wrap items-center justify-end gap-1.5">
                          {tab === "pledged" && req.status === "inprogress" && (
                            <>
                              <button
                                type="button"
                                onClick={() => setStatusAction({ request: req, status: "done" })}
                                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                              >
                                Done
                              </button>
                              <button
                                type="button"
                                onClick={() => setStatusAction({ request: req, status: "canceled" })}
                                className="rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {tab === "mine" && req.status === "pending" && (
                            <>
                              <Link
                                href={`/dashboard/donation-requests/${req.id}/edit`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                Edit
                              </Link>
                              <button
                                type="button"
                                onClick={() => setStatusAction({ request: req, status: "canceled" })}
                                className="rounded-lg border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-50"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(req)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                                aria-label={`Delete request for ${req.recipientName}`}
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                Delete
                              </button>
                            </>
                          )}
                          <Link
                            href={`/donation-requests/${req.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            View
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={(next) => setPage(next)}
        />
      )}

      {!loading && !error && items.length > 0 && (
        <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <RefreshCw className="h-3 w-3" aria-hidden="true" />
          {tab === "mine"
            ? "Pending requests can be edited, canceled, or deleted. Once a donor pledges, only the assigned donor can mark it done or canceled."
            : "As the assigned donor, mark a pledge Done after donating or Cancel if you can no longer proceed."}
        </p>
      )}

      <Modal
        open={Boolean(statusAction)}
        onClose={() => {
          if (!busy) setStatusAction(null);
        }}
        title={
          statusAction?.status === "done"
            ? "Mark Donation as Done?"
            : tab === "mine"
              ? "Cancel This Request?"
              : "Cancel This Pledge?"
        }
        description={
          statusAction?.status === "done"
            ? "Confirm that the blood donation has been completed. The requester will be notified and your 120-day cooldown tracker will start."
            : tab === "mine"
              ? "The request will be marked canceled and removed from public pending listings."
              : "The request will be marked canceled. The requester will be notified to find another donor."
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => setStatusAction(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Go Back
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleStatusUpdate}
              className={cn(
                "rounded-lg px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50",
                statusAction?.status === "done"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-amber-600 hover:bg-amber-700"
              )}
            >
              {busy
                ? "Updating…"
                : statusAction?.status === "done"
                  ? "Confirm Done"
                  : "Confirm Cancel"}
            </button>
          </>
        }
      />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!busy) setDeleteTarget(null);
        }}
        title="Delete Donation Request?"
        description={
          deleteTarget
            ? `This hides the request for ${deleteTarget.recipientName} from active listings. This action cannot be undone.`
            : undefined
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => setDeleteTarget(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Keep Request
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-800 disabled:opacity-50"
            >
              {busy ? "Deleting…" : "Delete Request"}
            </button>
          </>
        }
      />
    </div>
  );
}
