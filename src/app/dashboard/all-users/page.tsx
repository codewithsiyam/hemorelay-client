"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FileDown,
  MoreVertical,
  Search,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserCog,
  UserRound,
  Users,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { EmptyState, ErrorState } from "@/components/ui/AsyncState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api/client";
import { datedCsvFilename, downloadCsv, type CsvColumn } from "@/lib/export";
import type { PaginationMeta, UserProfile, UserRole, UserStatus } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type PendingAction =
  | { type: "status"; target: UserProfile; status: UserStatus }
  | { type: "role"; target: UserProfile; role: UserRole }
  | { type: "delete"; target: UserProfile };

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
];

function roleBadgeClass(role: UserRole): string {
  if (role === "admin") return "bg-violet-50 text-violet-700 ring-violet-600/20";
  if (role === "volunteer") return "bg-sky-50 text-sky-700 ring-sky-600/20";
  return "bg-slate-100 text-slate-700 ring-slate-500/20";
}

function UserActionsMenu({
  target,
  isSelf,
  onSelect,
}: {
  target: UserProfile;
  isSelf: boolean;
  onSelect: (action: PendingAction) => void;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = `user-actions-${target.id}`;

  const openMenu = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 192;
    const estimatedHeight = 180;
    const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow < estimatedHeight ? Math.max(8, rect.top - estimatedHeight - 4) : rect.bottom + 4;
    setPosition({ top, left });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const node = event.target as Node;
      if (buttonRef.current?.contains(node) || menuRef.current?.contains(node)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onScrollOrResize = () => setOpen(false);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [open]);

  const choose = (action: PendingAction) => {
    setOpen(false);
    onSelect(action);
  };

  const itemClass =
    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        disabled={isSelf}
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-label={isSelf ? "You cannot change your own role or status" : `Actions for ${target.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        title={isSelf ? "You cannot change your own role or status" : "User actions"}
        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>
      {open &&
        position &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={`Actions for ${target.name}`}
            style={{ top: position.top, left: position.left }}
            className="fixed z-[70] w-48 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl"
          >
            {target.status === "active" ? (
              <button
                type="button"
                role="menuitem"
                onClick={() => choose({ type: "status", target, status: "blocked" })}
                className={cn(itemClass, "text-rose-700 hover:bg-rose-50")}
              >
                <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" />
                Block User
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={() => choose({ type: "status", target, status: "active" })}
                className={cn(itemClass, "text-emerald-700 hover:bg-emerald-50")}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Unblock User
              </button>
            )}
            <div className="my-1 border-t border-slate-100" />
            {target.role !== "donor" && (
              <button
                type="button"
                role="menuitem"
                onClick={() => choose({ type: "role", target, role: "donor" })}
                className={cn(itemClass, "text-slate-700 hover:bg-slate-100")}
              >
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                Make Donor
              </button>
            )}
            {target.role !== "volunteer" && (
              <button
                type="button"
                role="menuitem"
                onClick={() => choose({ type: "role", target, role: "volunteer" })}
                className={cn(itemClass, "text-slate-700 hover:bg-slate-100")}
              >
                <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
                Make Volunteer
              </button>
            )}
            {target.role !== "admin" && (
              <button
                type="button"
                role="menuitem"
                onClick={() => choose({ type: "role", target, role: "admin" })}
                className={cn(itemClass, "text-violet-700 hover:bg-violet-50")}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Make Admin
              </button>
            )}
            {!isSelf && (
              <>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => choose({ type: "delete", target })}
                  className={cn(itemClass, "text-rose-700 hover:bg-rose-50")}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete User
                </button>
              </>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

export default function AllUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [busy, setBusy] = useState(false);

  const isAdmin = user?.role === "admin";

  // Debounce the search query so typing does not fire a request per keystroke
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(page), limit: "10" });
        if (statusFilter) params.set("status", statusFilter);
        if (searchQuery) params.set("q", searchQuery);
        const res = await apiFetch<{ items: UserProfile[]; pagination: PaginationMeta }>(
          `/api/admin/users?${params.toString()}`,
          { requireAuth: true }
        );
        if (cancelled) return;
        setUsers(res.items);
        setPagination(res.pagination);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setUsers([]);
        setPagination(null);
        setError(err instanceof Error ? err.message : "Unable to load users.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAdmin, page, statusFilter, searchQuery, reloadKey]);

  if (!isAdmin) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800"
      >
        Access denied: Administrator privileges are required to view this page.
      </div>
    );
  }

  const refresh = () => setReloadKey((key) => key + 1);

  const confirmPendingAction = async () => {
    if (!pendingAction) return;
    setBusy(true);
    try {
      if (pendingAction.type === "status") {
        await apiFetch(`/api/admin/users/${pendingAction.target.id}/status`, {
          method: "PATCH",
          requireAuth: true,
          body: JSON.stringify({ status: pendingAction.status }),
        });
        toast.success(
          pendingAction.status === "blocked"
            ? `${pendingAction.target.name} has been blocked`
            : `${pendingAction.target.name} has been unblocked`
        );
      } else if (pendingAction.type === "role") {
        await apiFetch(`/api/admin/users/${pendingAction.target.id}/role`, {
          method: "PATCH",
          requireAuth: true,
          body: JSON.stringify({ role: pendingAction.role }),
        });
        toast.success(`${pendingAction.target.name} is now ${pendingAction.role}`);
      } else {
        await apiFetch(`/api/admin/users/${pendingAction.target.id}`, {
          method: "DELETE",
          requireAuth: true,
        });
        toast.success(`${pendingAction.target.name} has been deleted`);
      }
      setPendingAction(null);
      if (pendingAction.type === "delete" && users.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        refresh();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const hasFilters = Boolean(statusFilter || searchQuery);

  const handleExportCsv = () => {
    if (users.length === 0) {
      toast.info("There are no users on this page to export.");
      return;
    }
    const columns: CsvColumn<UserProfile>[] = [
      { header: "Name", value: (u) => u.name },
      { header: "Email", value: (u) => u.email },
      { header: "Role", value: (u) => u.role },
      { header: "Status", value: (u) => u.status },
      { header: "Blood Group", value: (u) => u.bloodGroup },
      { header: "District", value: (u) => u.district },
      { header: "Upazila", value: (u) => u.upazila },
      { header: "Available", value: (u) => (u.isAvailable ? "Yes" : "No") },
      {
        header: "Joined",
        value: (u) => (u.createdAt ? new Date(u.createdAt).toISOString() : ""),
      },
    ];
    downloadCsv(datedCsvFilename("hemorelay-users"), columns, users);
    toast.success(`Exported ${users.length} user${users.length === 1 ? "" : "s"} to CSV`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Administrator
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            All Users Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search users, block or unblock accounts, promote roles, or permanently delete a user.
          </p>
        </div>
      </div>

      {/* Search & filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <label htmlFor="user-search" className="sr-only">
            Search users by name or email
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="user-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-rose-600 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="user-status-filter" className="text-xs font-semibold text-slate-600">
            Status
          </label>
          <select
            id="user-status-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <p className="ml-auto text-xs text-slate-500" aria-live="polite">
          {loading
            ? "Loading users…"
            : `${pagination?.total ?? users.length} user${(pagination?.total ?? users.length) === 1 ? "" : "s"}`}
        </p>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={loading || users.length === 0}
          title="Exports the users shown on this page"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto thin-scrollbar">
            <table className="data-table table-stack w-full text-left text-sm">
              <caption className="sr-only">All registered users</caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3">User</th>
                  <th scope="col" className="px-4 py-3">Email</th>
                  <th scope="col" className="px-4 py-3">Blood / Location</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [1, 2, 3, 4, 5].map((row) => (
                    <tr key={row}>
                      {[1, 2, 3, 4, 5, 6].map((cell) => (
                        <td key={cell} className="px-4 py-4">
                          <Skeleton className="h-4 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr className="table-empty-row">
                    <td colSpan={6} className="px-4 py-10">
                      <EmptyState
                        className="border-0 bg-transparent py-4 shadow-none"
                        icon={<Users className="h-9 w-9" />}
                        title={hasFilters ? "No users match these filters" : "No users found"}
                        description={
                          hasFilters
                            ? "Try a different search term or status filter."
                            : "Registered users will appear here."
                        }
                        action={
                          hasFilters ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSearchInput("");
                                setStatusFilter("");
                                setPage(1);
                              }}
                              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Clear filters
                            </button>
                          ) : undefined
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const isSelf = u.id === user?.id;
                    return (
                      <tr key={u.id} className="align-middle transition hover:bg-slate-50/70">
                        <td data-label="User" className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {u.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={u.avatar}
                                alt=""
                                className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200"
                              />
                            ) : (
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-rose-800">
                                {u.name.slice(0, 1).toUpperCase()}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                                <span className="truncate">{u.name}</span>
                                {isSelf && (
                                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Joined{" "}
                                {u.createdAt
                                  ? new Date(u.createdAt).toLocaleDateString()
                                  : "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td data-label="Email" className="px-4 py-3 text-slate-600">
                          <span className="break-all">{u.email}</span>
                        </td>
                        <td data-label="Blood / Location" className="px-4 py-3 text-xs text-slate-600">
                          <span className="font-bold text-rose-700">{u.bloodGroup}</span>
                          <span className="block text-slate-500">
                            {u.upazila}, {u.district}
                          </span>
                        </td>
                        <td data-label="Role" className="px-4 py-3">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset",
                              roleBadgeClass(u.role)
                            )}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td data-label="Status" className="px-4 py-3">
                          <span
                            className={
                              u.status === "active"
                                ? "inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                                : "inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20"
                            }
                          >
                            {u.status}
                          </span>
                        </td>
                        <td data-label="Actions" className="px-4 py-3 text-right">
                          <div className="table-actions flex justify-end">
                            <UserActionsMenu
                              target={u}
                              isSelf={isSelf}
                              onSelect={(action) => setPendingAction(action)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })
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
        open={Boolean(pendingAction)}
        onClose={() => {
          if (!busy) setPendingAction(null);
        }}
        title={
          pendingAction?.type === "status"
            ? pendingAction.status === "blocked"
              ? "Block This User?"
              : "Unblock This User?"
            : pendingAction?.type === "delete"
              ? "Delete This User Permanently?"
              : `Change Role to ${pendingAction?.role ?? ""}?`
        }
        description={
          pendingAction?.type === "status"
            ? pendingAction.status === "blocked"
              ? `${pendingAction.target.name} will be blocked from creating donation requests, claiming donations, registering for drives, and updating account data until unblocked.`
              : `${pendingAction.target.name} will regain access to private pages and actions.`
            : pendingAction?.type === "delete"
              ? `${pendingAction.target.name}'s account, sign-in sessions, notifications and blood-drive registrations will be permanently removed. This cannot be undone and is recorded in the audit log.`
              : pendingAction
                ? `${pendingAction.target.name}'s role will change from ${pendingAction.target.role} to ${pendingAction.role}. This change is recorded in the audit log.`
                : undefined
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => setPendingAction(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={confirmPendingAction}
              className={cn(
                "rounded-lg px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50",
                pendingAction?.type === "delete" ||
                (pendingAction?.type === "status" && pendingAction.status === "blocked")
                  ? "bg-rose-700 hover:bg-rose-800"
                  : "bg-slate-900 hover:bg-slate-800"
              )}
            >
              {busy
                ? "Saving…"
                : pendingAction?.type === "delete"
                  ? "Delete User"
                  : "Confirm"}
            </button>
          </>
        }
      />
    </div>
  );
}
