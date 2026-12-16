"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import type { DonationRequest, PaginationMeta } from "@/types";
import { toast } from "sonner";

export default function AllBloodDonationRequestsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const isAdmin = user?.role === "admin";
  const isVolunteer = user?.role === "volunteer";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ scope: "all", page: String(page), limit: "10" });
      if (statusFilter) params.set("status", statusFilter);
      const res = await apiFetch<{ items: DonationRequest[]; pagination: PaginationMeta }>(
        `/api/donation-requests?${params.toString()}`,
        { requireAuth: true }
      );
      setItems(res.items);
      setPagination(res.pagination);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    if (isAdmin || isVolunteer) load();
  }, [isAdmin, isVolunteer, load]);

  if (!isAdmin && !isVolunteer) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800">
        Access denied: Only administrators and volunteers can view all blood donation requests.
      </div>
    );
  }

  const handleStatusChange = async (id: string, status: "done" | "canceled") => {
    try {
      await apiFetch(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(`Status updated to ${status}`);
      load();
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
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Blood Donation Requests</h1>
          <p className="text-xs text-slate-500">
            {isVolunteer
              ? "Volunteer view: filter all requests and update in-progress donation status only."
              : "Administrator view: full management across all blood donation requests."}
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
          <option value="canceled">Canceled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Recipient</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Date & Time</th>
              <th className="px-4 py-3">Blood</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Donor Info</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No requests found.
                </td>
              </tr>
            ) : (
              items.map((req) => (
                <tr key={req.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{req.recipientName}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {req.recipientUpazila}, {req.recipientDistrict}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {req.donationDate} · {req.donationTime}
                  </td>
                  <td className="px-4 py-3 font-bold text-rose-700">{req.bloodGroup}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                      {req.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {req.status === "inprogress" && req.donorName ? (
                      <div>
                        <p className="font-semibold text-slate-800">{req.donorName}</p>
                        <p>{req.donorEmail}</p>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {req.status === "inprogress" && (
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
                      {isAdmin && (
                        <>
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

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs text-slate-600">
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

      {deleteId && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Delete Donation Request?</h3>
            <p className="mt-1 text-xs text-slate-600">This action cannot be undone.</p>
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
