"use client";

import React, { useEffect, useState } from "react";
import { FileDown, History, Search } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { EmptyState, ErrorState } from "@/components/ui/AsyncState";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api/client";
import { datedCsvFilename, downloadCsv, type CsvColumn } from "@/lib/export";
import type { AuditLogItem, PaginationMeta } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ACTION_FILTERS = [
  { value: "", label: "All audit events" },
  { value: "ROLE", label: "Role changes" },
  { value: "BLOCK", label: "Blocks & unblocks" },
  { value: "STATUS", label: "Request status changes" },
  { value: "DELETED", label: "Deletions" },
];

export default function AuditLogsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<AuditLogItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(page), limit: "15" });
        if (actionFilter) params.set("action", actionFilter);
        const res = await apiFetch<{ items: AuditLogItem[]; pagination: PaginationMeta }>(
          `/api/admin/audit-logs?${params.toString()}`,
          { requireAuth: true }
        );
        if (cancelled) return;
        setItems(res.items);
        setPagination(res.pagination);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setItems([]);
        setError(err instanceof Error ? err.message : "Unable to load audit logs.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAdmin, page, actionFilter, reloadKey]);

  if (!isAdmin) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800"
      >
        Access denied: Administrator privileges are required to view audit logs.
      </div>
    );
  }

  const refresh = () => setReloadKey((key) => key + 1);

  const handleExportCsv = () => {
    if (items.length === 0) {
      toast.info("There are no audit logs on this page to export.");
      return;
    }
    const columns: CsvColumn<AuditLogItem>[] = [
      { header: "Actor Id", value: (l) => l.actorId },
      { header: "Actor Role", value: (l) => l.actorRole },
      { header: "Action", value: (l) => l.action },
      { header: "Target Type", value: (l) => l.targetType },
      { header: "Target Id", value: (l) => l.targetId },
      { header: "Details", value: (l) => JSON.stringify(l.changes) },
      { header: "Timestamp", value: (l) => l.createdAt },
    ];
    downloadCsv(datedCsvFilename("hemorelay-audit-logs"), columns, items);
    toast.success(`Exported ${items.length} audit log${items.length === 1 ? "" : "s"} to CSV`);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
          <History className="h-3.5 w-3.5" aria-hidden="true" />
          Administrator
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Audit Activity Logs
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Trail of administrator role changes, block/unblock actions, request overrides, and
          deletions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="audit-action-filter" className="text-xs font-semibold text-slate-600">
            Event type
          </label>
          <select
            id="audit-action-filter"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm"
          >
            {ACTION_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <p className="ml-auto text-xs text-slate-500" aria-live="polite">
          {loading
            ? "Loading audit logs…"
            : `${pagination?.total ?? items.length} event${(pagination?.total ?? items.length) === 1 ? "" : "s"}`}
        </p>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={loading || items.length === 0}
          title="Exports the audit logs shown on this page"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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
              <caption className="sr-only">Administrator audit activity log</caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Action</th>
                  <th scope="col" className="px-4 py-3">Actor Role</th>
                  <th scope="col" className="px-4 py-3">Target</th>
                  <th scope="col" className="px-4 py-3">Details</th>
                  <th scope="col" className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [1, 2, 3, 4].map((row) => (
                    <tr key={row}>
                      {[1, 2, 3, 4, 5].map((cell) => (
                        <td key={cell} className="px-4 py-4">
                          <Skeleton className="h-4 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : items.length === 0 ? (
                  <tr className="table-empty-row">
                    <td colSpan={5} className="px-4 py-10">
                      <EmptyState
                        className="border-0 bg-transparent py-4 shadow-none"
                        icon={<Search className="h-9 w-9" />}
                        title={
                          actionFilter
                            ? "No audit events match this filter"
                            : "No administrative audit events recorded yet"
                        }
                        description={
                          actionFilter
                            ? "Try selecting a different event type."
                            : "Role changes, block actions, and request overrides will be recorded here automatically."
                        }
                        action={
                          actionFilter ? (
                            <button
                              type="button"
                              onClick={() => {
                                setActionFilter("");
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
                  items.map((log) => (
                    <tr key={log.id} className="align-top transition hover:bg-slate-50/70">
                      <td data-label="Action" className="px-4 py-3">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-semibold text-slate-800">
                          {log.action}
                        </span>
                      </td>
                      <td data-label="Actor Role" className="px-4 py-3 capitalize text-slate-600">{log.actorRole}</td>
                      <td data-label="Target" className="px-4 py-3 text-xs text-slate-600">
                        <span className="capitalize">{log.targetType}</span> ·{" "}
                        <span className="font-mono">{log.targetId}</span>
                      </td>
                      <td data-label="Details" className="max-w-xs px-4 py-3 font-mono text-[11px] text-slate-600">
                        <span className="line-clamp-2 break-all">{JSON.stringify(log.changes)}</span>
                      </td>
                      <td data-label="Timestamp" className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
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
    </div>
  );
}
