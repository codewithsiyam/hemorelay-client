"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Droplet, Eye, FileDown, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { EmptyState, ErrorState } from "@/components/ui/AsyncState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { apiFetch } from "@/lib/api/client";
import { datedCsvFilename, downloadCsv, type CsvColumn } from "@/lib/export";
import type { DonationRequest, PaginationMeta } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export default function AllBloodDonationRequestsPage() {
  const { user } = useAuth();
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

  const isAdmin = user?.role === "admin";
  const isVolunteer = user?.role === "volunteer";
  const canView = isAdmin || isVolunteer;

  useEffect(() => {
    if (!canView) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ scope: "all", page: String(page), limit: "10" });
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
  }, [canView, page, statusFilter, reloadKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  const handleExportCsv = () => {
    if (items.length === 0) {
      toast.info("There are no requests on this page to export.");
      return;
    }
    const columns: CsvColumn<DonationRequest>[] = [
      { header: "Recipient", value: (r) => r.recipientName },
      { header: "Hospital", value: (r) => r.hospitalName },
      { header: "Address", value: (r) => r.addressLine },
      { header: "District", value: (r) => r.recipientDistrict },
      { header: "Upazila", value: (r) => r.recipientUpazila },
      { header: "Blood Group", value: (r) => r.bloodGroup },
      { header: "Donation Date", value: (r) => r.donationDate },
      { header: "Donation Time", value: (r) => r.donationTime },
      { header: "Status", value: (r) => r.status },
      { header: "Requester", value: (r) => r.requesterName },
      { header: "Requester Email", value: (r) => r.requesterEmail ?? "" },
      { header: "Donor Name", value: (r) => r.donorName ?? "" },
      { header: "Donor Email", value: (r) => r.donorEmail ?? "" },
      { header: "Message", value: (r) => r.requestMessage },
      { header: "Created At", value: (r) => new Date(r.createdAt).toISOString() },
    ];
    downloadCsv(datedCsvFilename("hemorelay-donation-requests"), columns, items);
    toast.success(`Exported ${items.length} request${items.length === 1 ? "" : "s"} to CSV`);
  };

  if (!canView) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800"
      >
        Access denied: only administrators and volunteers can view all blood donation requests.
      </div>
    );
  }

  // Optimistic: update the row immediately, roll back and toast if the API rejects.
  const handleStatusChange = async () => {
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
          ? "Donation marked as done. Donor cooldown updated."
          : "Request marked as canceled."
      );
      refresh();
    } catch (err) {
      setItems(previous);
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setBusy(false);
    }
  };

  // Optimistic delete: remove the row right away; restore it if the delete fails.
  const handleDelete = async () => {
    if (!deleteTarget || !isAdmin) return;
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
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {isVolunteer ? "Volunteer view" : "Administrator view"}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            All Blood Donation Requests
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            {isVolunteer
              ? "Filter every request and update in-progress donations to Done or Canceled. Editing and deletion stay with administrators."
              : "Full management across every blood donation request, including edits and audited deletion."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={loading || items.length === 0}
            title="Exports the requests shown on this page"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
        <p aria-live="polite">
          {loading
            ? "Loading requests…"
            : `${pagination?.total ?? items.length} request${(pagination?.total ?? items.length) === 1 ? "" : "s"} found`}
        </p>
        {isAdmin && (
          <p className="hidden items-center gap-1.5 sm:inline-flex">
            <Droplet className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
            In-progress requests can be marked Done or Canceled
          </p>
        )}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto thin-scrollbar">
            <table className="data-table table-stack w-full text-left text-sm">
              <caption className="sr-only">All blood donation requests</caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Recipient</th>
                  <th scope="col" className="px-4 py-3">Location</th>
                  <th scope="col" className="px-4 py-3">Date &amp; Time</th>
                  <th scope="col" className="px-4 py-3">Blood</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Donor Info</th>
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
                        icon={<Droplet className="h-9 w-9" />}
                        title={
                          statusFilter
                            ? `No ${statusFilter} requests found`
                            : "No donation requests recorded yet"
                        }
                        description={
                          statusFilter
                            ? "Try selecting a different status filter."
                            : "Once donors create blood requests they will appear here for coordination."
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
                          ) : undefined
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
                      <td data-label="Donor Info" className="px-4 py-3.5 text-xs text-slate-600">
                        {req.status === "inprogress" && req.donorName ? (
                          <div>
                            <p className="font-semibold text-slate-800">{req.donorName}</p>
                            <p>{req.donorEmail}</p>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td data-label="Actions" className="px-4 py-3.5">
                        <div className="table-actions flex flex-wrap items-center justify-end gap-1.5">
                          {req.status === "inprogress" && (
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
                          <Link
                            href={`/donation-requests/${req.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            View
                          </Link>
                          {isAdmin && (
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
                                onClick={() => setDeleteTarget(req)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                                aria-label={`Delete request for ${req.recipientName}`}
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                Delete
                              </button>
                            </>
                          )}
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

      <Modal
        open={Boolean(statusAction)}
        onClose={() => {
          if (!busy) setStatusAction(null);
        }}
        title={
          statusAction?.status === "done"
            ? "Mark Donation as Done?"
            : "Cancel This In-Progress Donation?"
        }
        description={
          statusAction?.status === "done"
            ? "The requester will be notified and the assigned donor's last donation date will be recorded for the 120-day cooldown."
            : "The requester and assigned donor will be notified that this donation was canceled."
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
              onClick={handleStatusChange}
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

      {isAdmin && (
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => {
            if (!busy) setDeleteTarget(null);
          }}
          title="Delete Donation Request?"
          description={
            deleteTarget
              ? `This removes the request for ${deleteTarget.recipientName} from active listings. An audit log entry will be recorded.`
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
      )}
    </div>
  );
}
