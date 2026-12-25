"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileDown,
  Flag,
  Loader2,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import { datedCsvFilename, downloadCsv, type CsvColumn } from "@/lib/export";
import { cn } from "@/lib/utils";
import type { PaginationMeta, ReportItem } from "@/types";
import { toast } from "sonner";

type Filter = "open" | "resolved" | "dismissed" | "all";

const FILTERS: Filter[] = ["open", "resolved", "dismissed", "all"];

const STATUS_STYLE: Record<ReportItem["status"], string> = {
  open: "bg-amber-50 text-amber-800 ring-amber-600/30",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  dismissed: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export default function ReportsAdminPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [filter, setFilter] = useState<Filter>("open");
  const [items, setItems] = useState<ReportItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [target, setTarget] = useState<ReportItem | null>(null);
  const [action, setAction] = useState<"resolved" | "dismissed">("resolved");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const query = filter === "all" ? "" : `?status=${filter}`;
        const res = await apiFetch<{
          items: ReportItem[];
          pagination: { total: number };
        }>(`/api/admin/reports${query}`, { requireAuth: true });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.pagination.total);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load reports.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAdmin, filter, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const handleExportCsv = () => {
    if (items.length === 0) {
      toast.info("There are no reports on this page to export.");
      return;
    }
    const columns: CsvColumn<ReportItem>[] = [
      { header: "Reporter Name", value: (r) => r.reporterName },
      { header: "Reporter Id", value: (r) => r.reporterId },
      { header: "Target Type", value: (r) => r.targetType },
      { header: "Target Id", value: (r) => r.targetId },
      { header: "Reason", value: (r) => r.reason },
      { header: "Details", value: (r) => r.details },
      { header: "Status", value: (r) => r.status },
      { header: "Resolution Note", value: (r) => r.resolutionNote ?? "" },
      { header: "Resolved By", value: (r) => r.resolvedBy ?? "" },
      { header: "Created At", value: (r) => r.createdAt },
    ];
    downloadCsv(datedCsvFilename("hemorelay-reports"), columns, items);
    toast.success(`Exported ${items.length} report${items.length === 1 ? "" : "s"} to CSV`);
  };

  const openResolve = (report: ReportItem, nextAction: "resolved" | "dismissed") => {
    setTarget(report);
    setAction(nextAction);
    setNote("");
  };

  const handleConfirm = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!target) return;
    setSubmitting(true);
    try {
      const updated = await apiFetch<ReportItem>(`/api/admin/reports/${target.id}`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ status: action, resolutionNote: note.trim() }),
      });
      toast.success(
        action === "resolved" ? "Report marked resolved." : "Report dismissed and closed."
      );
      setTarget(null);
      setItems((list) =>
        filter === "open" ? list.filter((item) => item.id !== target.id) : list.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update report");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <p className="flex items-center gap-2 font-bold">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          Administrator access required
        </p>
        <p className="mt-1 text-xs leading-relaxed">
          Only administrators can review spam and safety reports.{" "}
          <Link href="/dashboard" className="font-semibold underline">
            Return to dashboard
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">Trust &amp; safety</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Reports &amp; Moderation
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Community members can flag suspicious donation requests or accounts. Review each report,
          add an optional resolution note, and close it. Actions are recorded in the audit log.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
          role="tablist"
          aria-label="Filter reports by status"
        >
          {FILTERS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                filter === tab
                  ? "bg-[#172B4D] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} aria-hidden="true" />
          Refresh
        </button>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={loading || items.length === 0}
          title="Exports the reports shown on this page"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button type="button" onClick={reload} className="text-xs font-semibold underline">
            Try again
          </button>
        </div>
      )}

      {loading && items.length === 0 ? (
        <div className="space-y-3" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl bg-white shadow-sm" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            {filter === "open" ? "No open reports" : `No ${filter} reports`}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            {filter === "open"
              ? "The moderation queue is clear. New community reports will appear here."
              : "Try another filter to view other reports."}
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs text-slate-500">
            Showing {items.length} of {total} report{total === 1 ? "" : "s"}
          </p>
          <ul className="space-y-3">
            {items.map((report) => (
              <li
                key={report.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset",
                          STATUS_STYLE[report.status]
                        )}
                      >
                        <Flag className="h-3 w-3" aria-hidden="true" />
                        {report.status}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                        {report.targetType === "donationRequest" ? "Donation request" : "User account"}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-bold text-slate-900">{report.reason}</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Reported by <span className="font-semibold text-slate-700">{report.reporterName}</span>{" "}
                      · <Clock className="inline h-3 w-3" aria-hidden="true" />{" "}
                      {new Date(report.createdAt).toLocaleString("en-GB")}
                    </p>
                  </div>
                  {report.status === "open" && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openResolve(report, "resolved")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => openResolve(report, "dismissed")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>

                {report.details && (
                  <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    {report.details}
                  </p>
                )}

                <p className="mt-3 text-xs text-slate-500">
                  Target reference:{" "}
                  <span className="break-all font-mono text-[11px] text-slate-700">
                    {report.targetId}
                  </span>
                  {report.targetType === "donationRequest" && (
                    <>
                      {" · "}
                      <Link
                        href={`/donation-requests/${report.targetId}`}
                        target="_blank"
                        className="font-semibold text-rose-700 underline hover:text-rose-800"
                      >
                        Open request
                      </Link>
                    </>
                  )}
                </p>

                {report.status !== "open" && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">
                      {report.status === "resolved" ? "Resolved" : "Dismissed"}
                      {report.resolvedAt
                        ? ` on ${new Date(report.resolvedAt).toLocaleString("en-GB")}`
                        : ""}
                    </p>
                    <p className="mt-1">
                      {report.resolutionNote
                        ? report.resolutionNote
                        : "No resolution note was added."}
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {target && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resolve-report-heading"
          onClick={() => {
            if (!submitting) setTarget(null);
          }}
        >
          <form
            onSubmit={handleConfirm}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white",
                  action === "resolved" ? "bg-emerald-600" : "bg-slate-600"
                )}
              >
                {action === "resolved" ? (
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <div>
                <h2 id="resolve-report-heading" className="text-base font-extrabold text-slate-900">
                  {action === "resolved" ? "Resolve this report" : "Dismiss this report"}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {action === "resolved"
                    ? "Confirm that the concern was valid and action was taken. This closes the report."
                    : "Close the report if it is not a genuine safety or spam concern."}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="resolution-note" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Resolution note <span className="font-normal text-slate-400">(optional, max 500)</span>
              </label>
              <textarea
                id="resolution-note"
                rows={3}
                maxLength={500}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="What was done about this report?"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-100"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50",
                  action === "resolved"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-slate-800 hover:bg-slate-900"
                )}
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {submitting ? "Saving…" : action === "resolved" ? "Mark Resolved" : "Dismiss Report"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
