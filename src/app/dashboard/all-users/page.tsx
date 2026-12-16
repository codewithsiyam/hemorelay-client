"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MoreVertical } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import type { PaginationMeta, UserProfile, UserRole, UserStatus } from "@/types";
import { toast } from "sonner";

export default function AllUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (statusFilter) params.set("status", statusFilter);
      const res = await apiFetch<{ items: UserProfile[]; pagination: PaginationMeta }>(
        `/api/admin/users?${params.toString()}`,
        { requireAuth: true }
      );
      setUsers(res.items);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user, load]);

  if (user?.role !== "admin") {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800">
        Access denied: Administrator privileges are required to view this page.
      </div>
    );
  }

  const updateStatus = async (id: string, status: UserStatus) => {
    try {
      await apiFetch(`/api/admin/users/${id}/status`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(`User status updated to ${status}`);
      setOpenMenuId(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const updateRole = async (id: string, role: UserRole) => {
    try {
      await apiFetch(`/api/admin/users/${id}/role`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ role }),
      });
      toast.success(`User role updated to ${role}`);
      setOpenMenuId(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update role");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Users Management</h1>
          <p className="text-xs text-slate-500">Manage user roles and active/blocked status</p>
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
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  Loading users...
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-rose-800">
                          {u.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <span className="font-semibold text-slate-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 capitalize font-medium text-slate-800">{u.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        u.status === "active"
                          ? "rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                          : "rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700"
                      }
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="relative px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setOpenMenuId(openMenuId === u.id ? null : u.id)}
                      aria-label="User actions"
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {openMenuId === u.id && (
                      <div className="absolute right-4 z-20 mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-lg">
                        {u.status === "active" ? (
                          <button
                            type="button"
                            onClick={() => updateStatus(u.id, "blocked")}
                            className="block w-full rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            Block User
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateStatus(u.id, "active")}
                            className="block w-full rounded-lg px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                          >
                            Unblock User
                          </button>
                        )}
                        {u.role === "donor" && (
                          <button
                            type="button"
                            onClick={() => updateRole(u.id, "volunteer")}
                            className="block w-full rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            Make Volunteer
                          </button>
                        )}
                        {u.role !== "admin" && (
                          <button
                            type="button"
                            onClick={() => updateRole(u.id, "admin")}
                            className="block w-full rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            Make Admin
                          </button>
                        )}
                      </div>
                    )}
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
    </div>
  );
}
